import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useInvestments } from "@/context/InvestmentContext";
import { INVESTMENT_TYPES, InvestmentType, RateType, RATE_TYPE_LABELS, ComparatorInvestment, getTypeConfig } from "@/types/investment";
import { resolveEffectiveRate, calculateComparatorResult, calculateComparatorTimeSeries, getPoupancaRate, getCDIRate, getIRRate } from "@/services/selic";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from "recharts";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, Info, Scale, Trophy } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const CHART_COLORS = [
  "hsl(265, 85%, 60%)",
  "hsl(185, 85%, 55%)",
  "hsl(38, 92%, 50%)",
  "hsl(152, 69%, 50%)",
  "hsl(340, 82%, 55%)",
  "hsl(200, 80%, 60%)",
];

const COMPARATOR_TYPES: InvestmentType[] = ["caixinha", "poupanca", "cdb", "tesouro-direto", "lci", "lca"];

function createDefaultInvestment(type: InvestmentType, selicRate: number): ComparatorInvestment {
  const config = getTypeConfig(type);
  const cdi = getCDIRate(selicRate);
  let rate = 100;
  let rateType: RateType = config.defaultRateType;
  let custodyFee = 0;

  switch (type) {
    case "poupanca":
      rate = getPoupancaRate(selicRate);
      rateType = "fixed";
      break;
    case "caixinha":
      rate = 100; // 100% CDI
      rateType = "cdi-percent";
      break;
    case "cdb":
      rate = 110; // 110% CDI
      rateType = "cdi-percent";
      break;
    case "tesouro-direto":
      rate = selicRate;
      rateType = "selic";
      custodyFee = 0.20;
      break;
    case "lci":
    case "lca":
      rate = 93; // 93% CDI (compensates for tax-free)
      rateType = "cdi-percent";
      break;
    default:
      rate = cdi;
      rateType = "fixed";
  }

  return {
    id: crypto.randomUUID(),
    type,
    label: config.label,
    rate,
    rateType,
    isTaxFree: config.isTaxFree,
    custodyFee,
    treasuryType: type === "tesouro-direto" ? "selic" : undefined,
  };
}

const InvestmentComparator = () => {
  const { selicData } = useInvestments();
  const selicRate = selicData?.rate ?? 11.25;
  const cdi = getCDIRate(selicRate);

  const [investments, setInvestments] = useState<ComparatorInvestment[]>([
    createDefaultInvestment("poupanca", selicRate),
    createDefaultInvestment("cdb", selicRate),
    createDefaultInvestment("tesouro-direto", selicRate),
  ]);

  const [capital, setCapital] = useState(10000);
  const [monthly, setMonthly] = useState(500);
  const [years, setYears] = useState(3);
  const [includeInflation, setIncludeInflation] = useState(false);
  const [inflationRate, setInflationRate] = useState(4.5);

  const months = years * 12;

  const addInvestment = (type: InvestmentType) => {
    if (investments.length >= 6) return;
    setInvestments((prev) => [...prev, createDefaultInvestment(type, selicRate)]);
  };

  const removeInvestment = (id: string) => {
    setInvestments((prev) => prev.filter((i) => i.id !== id));
  };

  const updateInvestment = (id: string, updates: Partial<ComparatorInvestment>) => {
    setInvestments((prev) => prev.map((i) => (i.id === id ? { ...i, ...updates } : i)));
  };

  // Calculate results for each investment
  const results = useMemo(() => {
    return investments.map((inv, idx) => {
      let effectiveRate: number;
      if (inv.type === "poupanca") {
        effectiveRate = getPoupancaRate(selicRate);
      } else if (inv.type === "tesouro-direto") {
        if (inv.treasuryType === "selic") effectiveRate = selicRate;
        else if (inv.treasuryType === "ipca") effectiveRate = (inflationRate || 4.5) + inv.rate;
        else effectiveRate = inv.rate; // prefixado
      } else {
        effectiveRate = resolveEffectiveRate(inv.rateType, inv.rate, selicRate, inflationRate);
      }

      const result = calculateComparatorResult(capital, monthly, months, effectiveRate, {
        isTaxFree: inv.isTaxFree,
        custodyFee: inv.custodyFee,
        inflationRate: includeInflation ? inflationRate : 0,
      });

      return {
        ...inv,
        ...result,
        effectiveRate,
        color: CHART_COLORS[idx % CHART_COLORS.length],
      };
    });
  }, [investments, capital, monthly, months, selicRate, includeInflation, inflationRate]);

  // Chart data
  const chartData = useMemo(() => {
    const items = results.map((r) => ({
      label: r.label,
      grossAnnualRate: r.effectiveRate,
      isTaxFree: r.isTaxFree,
      custodyFee: r.custodyFee,
      color: r.color,
    }));
    const data = calculateComparatorTimeSeries(capital, monthly, months, items);
    if (data.length <= 36) return data;
    const step = Math.max(1, Math.floor(data.length / 36));
    return data.filter((_, i) => i % step === 0 || i === data.length - 1);
  }, [results, capital, monthly, months]);

  // Winner
  const winner = results.length > 0 ? results.reduce((best, r) => (r.netFinal > best.netFinal ? r : best)) : null;

  const getRateLabel = (inv: ComparatorInvestment): string => {
    if (inv.type === "poupanca") return `${getPoupancaRate(selicRate).toFixed(2)}% a.a. (fixo)`;
    if (inv.type === "tesouro-direto") {
      if (inv.treasuryType === "selic") return `Selic (${selicRate}%) - custódia 0,20%`;
      if (inv.treasuryType === "ipca") return `IPCA + ${inv.rate}%`;
      return `${inv.rate}% prefixado`;
    }
    return `${inv.rate}${inv.rateType === "cdi-percent" ? "% do CDI" : inv.rateType === "cdi-plus" ? "% CDI +" : "% a.a."}`;
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
          <Scale className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-foreground">Comparador de Investimentos</h2>
          <p className="text-xs text-muted-foreground">Compare rendimentos líquidos entre tipos de renda fixa</p>
        </div>
      </div>

      {/* Global inputs */}
      <div className="glass-card p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Capital Inicial (R$)</label>
          <Input type="number" value={capital} onChange={(e) => setCapital(Number(e.target.value))} className="bg-secondary/50 border-border/50 font-mono h-9" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Aporte Mensal (R$)</label>
          <Input type="number" value={monthly} onChange={(e) => setMonthly(Number(e.target.value))} className="bg-secondary/50 border-border/50 font-mono h-9" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Prazo: {years} {years === 1 ? "ano" : "anos"}</label>
          <Slider value={[years]} onValueChange={([v]) => setYears(v)} min={1} max={30} step={1} className="mt-3" />
        </div>
      </div>

      {/* Inflation toggle */}
      <div className="glass-card p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Info className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-foreground">Considerar inflação (IPCA)</p>
            <p className="text-xs text-muted-foreground">CDI atual: {cdi.toFixed(2)}% | SELIC: {selicRate}%</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {includeInflation && (
            <Input type="number" step="0.1" value={inflationRate} onChange={(e) => setInflationRate(Number(e.target.value))} className="bg-secondary/50 border-border/50 font-mono h-8 w-20 text-xs" />
          )}
          <Switch checked={includeInflation} onCheckedChange={setIncludeInflation} />
        </div>
      </div>

      {/* Investment cards */}
      <div className="space-y-3">
        <AnimatePresence>
          {investments.map((inv, idx) => {
            const config = getTypeConfig(inv.type);
            const result = results[idx];
            return (
              <motion.div
                key={inv.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="glass-card p-4"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ background: CHART_COLORS[idx % CHART_COLORS.length] }} />
                    <span className="text-lg">{config.icon}</span>
                    <span className="font-semibold text-foreground text-sm">{inv.label}</span>
                    {inv.isTaxFree && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-success/10 text-success font-medium">Isento IR</span>
                    )}
                    {winner?.id === inv.id && results.length > 1 && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-warning/10 text-warning font-medium flex items-center gap-1">
                        <Trophy className="w-3 h-3" /> Melhor
                      </span>
                    )}
                  </div>
                  <button onClick={() => removeInvestment(inv.id)} className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Config fields based on type */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                  {inv.type === "poupanca" ? (
                    <div className="col-span-2">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Rendimento</p>
                      <p className="text-xs font-mono text-foreground">{getPoupancaRate(selicRate).toFixed(2)}% a.a. (automático)</p>
                    </div>
                  ) : inv.type === "tesouro-direto" ? (
                    <>
                      <div>
                        <label className="text-[10px] text-muted-foreground mb-0.5 block">Tipo Título</label>
                        <Select value={inv.treasuryType ?? "selic"} onValueChange={(v) => updateInvestment(inv.id, { treasuryType: v as any, rate: v === "selic" ? selicRate : v === "ipca" ? 6 : 12 })}>
                          <SelectTrigger className="bg-secondary/50 border-border/50 h-8 text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="selic">Tesouro Selic</SelectItem>
                            <SelectItem value="ipca">Tesouro IPCA+</SelectItem>
                            <SelectItem value="prefixado">Prefixado</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      {inv.treasuryType !== "selic" && (
                        <div>
                          <label className="text-[10px] text-muted-foreground mb-0.5 block">
                            {inv.treasuryType === "ipca" ? "Spread (%)" : "Taxa (% a.a.)"}
                          </label>
                          <Input type="number" step="0.01" value={inv.rate} onChange={(e) => updateInvestment(inv.id, { rate: Number(e.target.value) })} className="bg-secondary/50 border-border/50 font-mono h-8 text-xs" />
                        </div>
                      )}
                      <div>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Custódia</p>
                        <p className="text-xs font-mono text-warning">0,20% a.a.</p>
                      </div>
                    </>
                  ) : (
                    <>
                      {config.hasRateType && (
                        <div>
                          <label className="text-[10px] text-muted-foreground mb-0.5 block">Tipo Taxa</label>
                          <Select value={inv.rateType} onValueChange={(v) => updateInvestment(inv.id, { rateType: v as RateType })}>
                            <SelectTrigger className="bg-secondary/50 border-border/50 h-8 text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="cdi-percent">% do CDI</SelectItem>
                              <SelectItem value="cdi-plus">CDI +</SelectItem>
                              <SelectItem value="fixed">Prefixado</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                      <div>
                        <label className="text-[10px] text-muted-foreground mb-0.5 block">
                          {inv.rateType === "cdi-percent" ? "% do CDI" : inv.rateType === "cdi-plus" ? "CDI + (%)" : "Taxa (% a.a.)"}
                        </label>
                        <Input type="number" step="0.01" value={inv.rate} onChange={(e) => updateInvestment(inv.id, { rate: Number(e.target.value) })} className="bg-secondary/50 border-border/50 font-mono h-8 text-xs" />
                      </div>
                    </>
                  )}
                </div>

                {/* Result row */}
                {result && (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-2 rounded-lg bg-secondary/20">
                    <div>
                      <p className="text-[9px] text-muted-foreground uppercase">Taxa efetiva</p>
                      <p className="text-xs font-mono font-semibold text-foreground">{result.effectiveRate.toFixed(2)}% a.a.</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-muted-foreground uppercase">Bruto</p>
                      <p className="text-xs font-mono font-semibold text-foreground">R$ {result.grossFinal.toLocaleString("pt-BR")}</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-muted-foreground uppercase">IR pago</p>
                      <p className="text-xs font-mono font-semibold text-destructive">
                        {inv.isTaxFree ? "Isento" : `R$ ${result.irPaid.toLocaleString("pt-BR")}`}
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] text-muted-foreground uppercase">Líquido</p>
                      <p className="text-xs font-mono font-bold text-success">R$ {result.netFinal.toLocaleString("pt-BR")}</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-muted-foreground uppercase">Ganho líq.</p>
                      <p className="text-xs font-mono font-bold text-accent">+R$ {result.netGain.toLocaleString("pt-BR")}</p>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Add investment button */}
      {investments.length < 6 && (
        <div className="glass-card p-4">
          <p className="text-xs text-muted-foreground mb-2">Adicionar para comparar:</p>
          <div className="flex flex-wrap gap-2">
            {COMPARATOR_TYPES.map((type) => {
              const config = getTypeConfig(type);
              return (
                <Button key={type} variant="outline" size="sm" onClick={() => addInvestment(type)} className="gap-1.5 text-xs h-8">
                  <Plus className="w-3 h-3" /> {config.icon} {config.label}
                </Button>
              );
            })}
          </div>
        </div>
      )}

      {/* Comparison Chart */}
      {results.length >= 2 && (
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Evolução Comparativa (Líquido)</h3>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={chartData}>
              <defs>
                {results.map((r, i) => (
                  <linearGradient key={r.id} id={`gradComp${i}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={r.color} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={r.color} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(240, 5%, 14%)" />
              <XAxis dataKey="month" tick={{ fill: "hsl(240, 5%, 55%)", fontSize: 11 }} tickFormatter={(v) => `${Math.floor(v / 12)}a`} />
              <YAxis tick={{ fill: "hsl(240, 5%, 55%)", fontSize: 11 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
              <RechartsTooltip
                contentStyle={{ background: "hsl(240, 6%, 8%)", border: "1px solid hsl(240, 5%, 18%)", borderRadius: "8px", color: "hsl(0, 0%, 95%)" }}
                formatter={(value: number, name: string) => [`R$ ${value.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`, name]}
                labelFormatter={(v) => `Mês ${v}`}
              />
              {results.map((r, i) => (
                <Area key={r.id} type="monotone" dataKey={r.label} stroke={r.color} fill={`url(#gradComp${i})`} strokeWidth={2} name={r.label} />
              ))}
              <Legend formatter={(value) => <span className="text-xs text-muted-foreground">{value}</span>} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Winner summary */}
      {winner && results.length >= 2 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-5 gradient-border">
          <div className="flex items-center gap-3 mb-3">
            <Trophy className="w-5 h-5 text-warning" />
            <h3 className="font-semibold text-foreground">Resultado da Comparação</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            Em <span className="text-foreground font-semibold">{years} {years === 1 ? "ano" : "anos"}</span>, investindo{" "}
            <span className="text-foreground font-mono font-semibold">R$ {capital.toLocaleString("pt-BR")}</span> + aportes de{" "}
            <span className="text-foreground font-mono font-semibold">R$ {monthly.toLocaleString("pt-BR")}/mês</span>:
          </p>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {results
              .sort((a, b) => b.netFinal - a.netFinal)
              .map((r, i) => (
                <div key={r.id} className={`flex items-center gap-3 p-3 rounded-lg ${i === 0 ? "bg-success/5 border border-success/20" : "bg-secondary/20"}`}>
                  <span className="text-sm font-bold text-muted-foreground w-5">{i + 1}º</span>
                  <div className="w-3 h-3 rounded-full" style={{ background: r.color }} />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{r.label}</p>
                    <p className="text-xs text-muted-foreground">{r.effectiveRate.toFixed(2)}% a.a. {r.isTaxFree ? "(isento IR)" : `(IR ${getIRRate(months)}%)`}</p>
                  </div>
                  <p className="text-sm font-bold font-mono text-success">R$ {r.netFinal.toLocaleString("pt-BR")}</p>
                </div>
              ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default InvestmentComparator;
