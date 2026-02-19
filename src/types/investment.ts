export type InvestmentCategory = "fixed-income" | "stocks" | "crypto" | "funds" | "other";

export type InvestmentType =
  | "caixinha"
  | "poupanca"
  | "cdb"
  | "tesouro-direto"
  | "lci"
  | "lca"
  | "stocks"
  | "crypto"
  | "funds"
  | "other";

export type RateType = "cdi-percent" | "cdi-plus" | "fixed" | "ipca-plus" | "selic";

export interface InvestmentTypeConfig {
  value: InvestmentType;
  label: string;
  category: InvestmentCategory;
  hasQuantity: boolean;
  hasRate: boolean;
  hasMaturity: boolean;
  hasBank: boolean;
  hasTreasuryType: boolean;
  hasRateType: boolean;
  isTaxFree: boolean;
  defaultRateType: RateType;
  description: string;
  icon: string;
}

export const INVESTMENT_TYPES: InvestmentTypeConfig[] = [
  { value: "caixinha", label: "Caixinha", category: "fixed-income", hasQuantity: false, hasRate: true, hasMaturity: false, hasBank: true, hasTreasuryType: false, hasRateType: true, isTaxFree: false, defaultRateType: "cdi-percent", description: "Reserva em caixinhas de bancos digitais (rende % do CDI)", icon: "🏦" },
  { value: "poupanca", label: "Poupança", category: "fixed-income", hasQuantity: false, hasRate: false, hasMaturity: false, hasBank: true, hasTreasuryType: false, hasRateType: false, isTaxFree: true, defaultRateType: "fixed", description: "Caderneta de poupança — isenta de IR, rendimento fixo", icon: "🐷" },
  { value: "cdb", label: "CDB", category: "fixed-income", hasQuantity: false, hasRate: true, hasMaturity: true, hasBank: true, hasTreasuryType: false, hasRateType: true, isTaxFree: false, defaultRateType: "cdi-percent", description: "Certificado de Depósito Bancário — sujeito a IR regressivo", icon: "📜" },
  { value: "tesouro-direto", label: "Tesouro Direto", category: "fixed-income", hasQuantity: false, hasRate: true, hasMaturity: true, hasBank: false, hasTreasuryType: true, hasRateType: false, isTaxFree: false, defaultRateType: "selic", description: "Títulos públicos — taxa de custódia 0,20% a.a.", icon: "🏛️" },
  { value: "lci", label: "LCI", category: "fixed-income", hasQuantity: false, hasRate: true, hasMaturity: true, hasBank: true, hasTreasuryType: false, hasRateType: true, isTaxFree: true, defaultRateType: "cdi-percent", description: "Letra de Crédito Imobiliário — isenta de IR", icon: "🏠" },
  { value: "lca", label: "LCA", category: "fixed-income", hasQuantity: false, hasRate: true, hasMaturity: true, hasBank: true, hasTreasuryType: false, hasRateType: true, isTaxFree: true, defaultRateType: "cdi-percent", description: "Letra de Crédito do Agronegócio — isenta de IR", icon: "🌾" },
  { value: "stocks", label: "Ações", category: "stocks", hasQuantity: true, hasRate: false, hasMaturity: false, hasBank: false, hasTreasuryType: false, hasRateType: false, isTaxFree: false, defaultRateType: "fixed", description: "Ações da bolsa de valores", icon: "📈" },
  { value: "crypto", label: "Crypto", category: "crypto", hasQuantity: true, hasRate: false, hasMaturity: false, hasBank: false, hasTreasuryType: false, hasRateType: false, isTaxFree: false, defaultRateType: "fixed", description: "Criptomoedas e tokens digitais", icon: "₿" },
  { value: "funds", label: "Fundos", category: "funds", hasQuantity: true, hasRate: false, hasMaturity: false, hasBank: false, hasTreasuryType: false, hasRateType: false, isTaxFree: false, defaultRateType: "fixed", description: "Fundos de investimento", icon: "📊" },
  { value: "other", label: "Outros", category: "other", hasQuantity: true, hasRate: false, hasMaturity: false, hasBank: false, hasTreasuryType: false, hasRateType: false, isTaxFree: false, defaultRateType: "fixed", description: "Outros tipos de investimento", icon: "💼" },
];

export interface Investment {
  id: string;
  name: string;
  type: InvestmentType;
  category: InvestmentCategory;
  amount?: number;
  unitPrice?: number;
  investedAmount?: number;
  purchaseDate: string;
  linkedGoal: string;
  annualRate?: number;
  rateType?: RateType;
  maturityDate?: string;
  bank?: string;
  treasuryType?: "selic" | "ipca" | "prefixado";
  currentValue?: number;
}

export function getInvestedAmount(inv: Investment): number {
  if (inv.investedAmount != null && inv.investedAmount > 0) return inv.investedAmount;
  return (inv.amount ?? 0) * (inv.unitPrice ?? 0);
}

export function getTypeConfig(type: InvestmentType): InvestmentTypeConfig {
  return INVESTMENT_TYPES.find((t) => t.value === type) ?? INVESTMENT_TYPES[INVESTMENT_TYPES.length - 1];
}

export const RATE_TYPE_LABELS: Record<RateType, string> = {
  "cdi-percent": "% do CDI",
  "cdi-plus": "CDI +",
  "fixed": "Prefixado",
  "ipca-plus": "IPCA +",
  "selic": "Selic",
};

export const CATEGORIES: { value: InvestmentCategory; label: string; color: string }[] = [
  { value: "fixed-income", label: "Renda Fixa", color: "hsl(265, 85%, 60%)" },
  { value: "stocks", label: "Ações", color: "hsl(185, 85%, 55%)" },
  { value: "crypto", label: "Crypto", color: "hsl(38, 92%, 50%)" },
  { value: "funds", label: "Fundos", color: "hsl(152, 69%, 50%)" },
  { value: "other", label: "Outros", color: "hsl(0, 0%, 55%)" },
];

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  icon: string;
}

export interface SimulationResult {
  id: string;
  name: string;
  initialCapital: number;
  monthlyContribution: number;
  months: number;
  annualRate: number;
  finalValue: number;
  createdAt: string;
}

export const DEFAULT_GOALS: Goal[] = [
  { id: "house", name: "Casa Própria", targetAmount: 500000, icon: "🏠" },
  { id: "retirement", name: "Aposentadoria", targetAmount: 2000000, icon: "🏖️" },
  { id: "emergency", name: "Reserva de Emergência", targetAmount: 50000, icon: "🛡️" },
  { id: "travel", name: "Viagem", targetAmount: 30000, icon: "✈️" },
  { id: "education", name: "Educação", targetAmount: 100000, icon: "🎓" },
];

// Comparator types
export interface ComparatorInvestment {
  id: string;
  type: InvestmentType;
  label: string;
  rate: number;
  rateType: RateType;
  isTaxFree: boolean;
  custodyFee: number; // % a.a. (tesouro = 0.20)
  treasuryType?: "selic" | "ipca" | "prefixado";
}
