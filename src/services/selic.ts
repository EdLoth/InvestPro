const SELIC_API_URL = "https://api.bcb.gov.br/dados/serie/bcdata.sgs.432/dados/ultimos/1?formato=json";
const FALLBACK_SELIC = 11.25;
const CUSTODY_FEE_TESOURO = 0.20; // % a.a.

export interface SelicData {
  rate: number;
  date: string;
  isLive: boolean;
}

export async function fetchSelicRate(): Promise<SelicData> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(SELIC_API_URL, { signal: controller.signal });
    clearTimeout(timeout);
    if (!response.ok) throw new Error("API error");
    const data = await response.json();
    if (data && data.length > 0) {
      return { rate: parseFloat(data[0].valor), date: data[0].data, isLive: true };
    }
    throw new Error("Empty response");
  } catch {
    return { rate: FALLBACK_SELIC, date: new Date().toLocaleDateString("pt-BR"), isLive: false };
  }
}

// CDI ≈ SELIC - 0.10
export function getCDIRate(selicRate: number): number {
  return Math.max(selicRate - 0.10, 0);
}

export function getPoupancaRate(selicRate: number): number {
  // Regra: se SELIC > 8.5%, poupança = 0.5%/mês + TR ≈ 6.17% a.a.
  // Se SELIC <= 8.5%, poupança = 70% da SELIC
  return selicRate > 8.5 ? 6.17 : selicRate * 0.7;
}

export function getIRRate(months: number): number {
  if (months <= 6) return 22.5;
  if (months <= 12) return 20;
  if (months <= 24) return 17.5;
  return 15;
}

// Resolve effective annual rate given type-specific config
export function resolveEffectiveRate(
  rateType: string,
  rateValue: number,
  selicRate: number,
  ipca?: number
): number {
  const cdi = getCDIRate(selicRate);
  switch (rateType) {
    case "cdi-percent":
      return (rateValue / 100) * cdi; // e.g. 100% CDI = CDI rate
    case "cdi-plus":
      return cdi + rateValue; // CDI + X%
    case "ipca-plus":
      return (ipca ?? 4.5) + rateValue; // IPCA + X%
    case "selic":
      return selicRate;
    case "fixed":
    default:
      return rateValue;
  }
}

// Calculate net return for comparator: considers IR, custody fees, and inflation
export function calculateComparatorResult(
  principal: number,
  monthlyContribution: number,
  months: number,
  grossAnnualRate: number,
  options: {
    isTaxFree: boolean;
    custodyFee: number; // % a.a.
    inflationRate?: number; // % a.a.
  }
): {
  grossFinal: number;
  netFinal: number;
  totalContributed: number;
  grossGain: number;
  netGain: number;
  irPaid: number;
  custodyPaid: number;
  realReturn: number; // after inflation
  effectiveMonthlyRate: number;
} {
  const effectiveAnnualRate = grossAnnualRate - options.custodyFee;
  const monthlyRate = effectiveAnnualRate / 100 / 12;
  const monthlyInflation = (options.inflationRate ?? 0) / 100 / 12;

  let total = principal;
  for (let m = 0; m < months; m++) {
    total = total * (1 + monthlyRate) + monthlyContribution;
  }

  const totalContributed = principal + monthlyContribution * months;
  const grossGain = total - totalContributed;
  const irRate = options.isTaxFree ? 0 : getIRRate(months);
  const irPaid = grossGain * (irRate / 100);
  const netFinal = total - irPaid;
  const netGain = netFinal - totalContributed;
  const custodyPaid = totalContributed * (options.custodyFee / 100) * (months / 12); // simplified
  const realReturn = monthlyInflation > 0 ? netFinal / Math.pow(1 + monthlyInflation, months) : netFinal;

  return {
    grossFinal: Math.round(total * 100) / 100,
    netFinal: Math.round(netFinal * 100) / 100,
    totalContributed,
    grossGain: Math.round(grossGain * 100) / 100,
    netGain: Math.round(netGain * 100) / 100,
    irPaid: Math.round(irPaid * 100) / 100,
    custodyPaid: Math.round(custodyPaid * 100) / 100,
    realReturn: Math.round(realReturn * 100) / 100,
    effectiveMonthlyRate: monthlyRate,
  };
}

// Generate month-by-month data for comparator chart
export function calculateComparatorTimeSeries(
  principal: number,
  monthlyContribution: number,
  months: number,
  investments: { label: string; grossAnnualRate: number; isTaxFree: boolean; custodyFee: number; color: string }[]
): { month: number; [key: string]: number }[] {
  const results: { month: number; [key: string]: number }[] = [];

  for (let m = 0; m <= months; m++) {
    const point: { month: number; [key: string]: number } = { month: m };
    for (const inv of investments) {
      const effectiveRate = inv.grossAnnualRate - inv.custodyFee;
      const monthlyRate = effectiveRate / 100 / 12;
      let total = principal;
      for (let j = 0; j < m; j++) {
        total = total * (1 + monthlyRate) + monthlyContribution;
      }
      // Apply IR at current point
      const contributed = principal + monthlyContribution * m;
      const gains = total - contributed;
      const irRate = inv.isTaxFree ? 0 : getIRRate(m);
      point[inv.label] = Math.round((total - gains * (irRate / 100)) * 100) / 100;
    }
    results.push(point);
  }
  return results;
}

export function calculateCompoundInterest(
  principal: number,
  monthlyContribution: number,
  annualRate: number,
  months: number,
  options?: { inflation?: number; taxRate?: number }
): { month: number; withInvestment: number; withoutInvestment: number; afterInflation?: number; afterTax?: number }[] {
  const monthlyRate = annualRate / 100 / 12;
  const monthlyInflation = (options?.inflation ?? 0) / 100 / 12;
  const results = [];
  let total = principal;

  for (let m = 0; m <= months; m++) {
    const withoutInvestment = principal + monthlyContribution * m;
    const gains = total - (principal + monthlyContribution * m);
    const afterTax = options?.taxRate ? total - gains * (options.taxRate / 100) : undefined;
    const afterInflation = monthlyInflation > 0 ? total / Math.pow(1 + monthlyInflation, m) : undefined;

    results.push({
      month: m,
      withInvestment: Math.round(total * 100) / 100,
      withoutInvestment,
      afterInflation: afterInflation ? Math.round(afterInflation * 100) / 100 : undefined,
      afterTax: afterTax ? Math.round(afterTax * 100) / 100 : undefined,
    });
    total = total * (1 + monthlyRate) + monthlyContribution;
  }
  return results;
}

export function calculateCurrentValue(
  amount: number,
  unitPrice: number,
  purchaseDate: string,
  annualRate: number
): number {
  const totalInvested = amount * unitPrice;
  return calculateCurrentValueFromAmount(totalInvested, purchaseDate, annualRate);
}

export function calculateCurrentValueFromAmount(
  investedAmount: number,
  purchaseDate: string,
  annualRate: number
): number {
  const purchase = new Date(purchaseDate);
  const now = new Date();
  const monthsDiff = (now.getFullYear() - purchase.getFullYear()) * 12 + (now.getMonth() - purchase.getMonth());
  const monthlyRate = annualRate / 100 / 12;
  return investedAmount * Math.pow(1 + monthlyRate, Math.max(monthsDiff, 0));
}
