import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import TopBar from "@/components/TopBar";
import { useInvestments } from "@/context/InvestmentContext";
import { calculateCompoundInterest, getIRRate } from "@/services/selic";
import InvestmentComparator from "@/components/InvestmentComparator";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from "recharts";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Calculator, Save, Info, Settings2, ChevronDown, ChevronUp, Scale } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const SimulatorPage = () => {
  const { selicData, addSimulation } = useInvestments();
  const rate = selicData?.rate ?? 11.25;

  const [initialCapital, setInitialCapital] = useState(10000);
  const [monthlyContribution, setMonthlyContribution] = useState(500);
  const [years, setYears] = useState(5);
  const [customRate, setCustomRate] = useState(rate);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [simName, setSimName] = useState("");

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [includeInflation, setIncludeInflation] = useState(false);
  const [inflationRate, setInflationRate] = useState(4.5);
  const [includeTax, setIncludeTax] = useState(false);
  const [compareRates, setCompareRates] = useState(false);
  const [secondRate, setSecondRate] = useState(rate * 0.7);

  const months = years * 12;
  const irRate = getIRRate(months);

  const data = useMemo(() => {
    return calculateCompoundInterest(initialCapital, monthlyContribution, customRate, months, {
      inflation: includeInflation ? inflationRate : 0,
      taxRate: includeTax ? irRate : 0,
    });
  }, [initialCapital, monthlyContribution, customRate, months, includeInflation, inflationRate, includeTax, irRate]);

  const compareData = useMemo(() => {
    if (!compareRates) return null;
    return calculateCompoundInterest(initialCapital, monthlyContribution, secondRate, months);
  }, [compareRates, initialCapital, monthlyContribution, secondRate, months]);

  const finalValue = data[data.length - 1]?.withInvestment ?? 0;
  const mattressValue = data[data.length - 1]?.withoutInvestment ?? 0;
  const totalContributed = initialCapital + monthlyContribution * months;
  const interestEarned = finalValue - totalContributed;
  const afterInflation = data[data.length - 1]?.afterInflation;
  const afterTax = data[data.length - 1]?.afterTax;

  const handleSave = () => {
    if (!simName.trim()) return;
    addSimulation({ name: simName, initialCapital, monthlyContribution, months, annualRate: customRate, finalValue });
    toast.success("Simulação salva como meta!");
    setSaveDialogOpen(false);
    setSimName("");
  };

  const chartData = useMemo(() => {
    const merged = data.map((d, i) => ({ ...d, compare: compareData?.[i]?.withInvestment }));
    if (merged.length <= 24) return merged;
    const step = Math.max(1, Math.floor(merged.length / 24));
    return merged.filter((_, i) => i % step === 0 || i === merged.length - 1);
  }, [data, compareData]);

  return (
    <div className="min-h-screen bg-background pb-6">
      <TopBar />

      <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
        <DialogContent className="glass-card border-border/30">
          <DialogHeader><DialogTitle className="text-foreground">Salvar Simulação como Meta</DialogTitle></DialogHeader>
          <Input placeholder="Nome da meta (ex: Aposentadoria aos 50)" value={simName} onChange={(e) => setSimName(e.target.value)} className="bg-secondary/50 border-border/50" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setSaveDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave} className="gradient-bg text-primary-foreground">Salvar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center">
              <Calculator className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Simulador de Investimentos</h1>
              <p className="text-sm text-muted-foreground">Simule, compare e descubra o melhor investimento</p>
            </div>
          </div>
        </motion.div>

        <Tabs defaultValue="simulator" className="w-full">
          <TabsList className="glass-card border-border/30 p-1 w-full sm:w-auto">
            <TabsTrigger value="simulator" className="gap-2 data-[state=active]:gradient-bg data-[state=active]:text-primary-foreground">
              <Calculator className="w-4 h-4" /> Simulador
            </TabsTrigger>
            <TabsTrigger value="comparator" className="gap-2 data-[state=active]:gradient-bg data-[state=active]:text-primary-foreground">
              <Scale className="w-4 h-4" /> Comparador
            </TabsTrigger>
          </TabsList>

          <TabsContent value="simulator" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Controls */}
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-6 space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <label className="text-sm text-muted-foreground">Capital Inicial</label>
                    <Tooltip><TooltipTrigger><Info className="w-3 h-3 text-muted-foreground" /></TooltipTrigger>
                      <TooltipContent><p>Quanto dinheiro você já tem disponível para investir agora.</p></TooltipContent>
                    </Tooltip>
                  </div>
                  <Input type="number" value={initialCapital} onChange={(e) => setInitialCapital(Number(e.target.value))} className="bg-secondary/50 border-border/50 font-mono" />
                  <Slider value={[initialCapital]} onValueChange={([v]) => setInitialCapital(v)} min={0} max={500000} step={1000} className="mt-2" />
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <label className="text-sm text-muted-foreground">Aporte Mensal</label>
                    <Tooltip><TooltipTrigger><Info className="w-3 h-3 text-muted-foreground" /></TooltipTrigger>
                      <TooltipContent><p>Quanto você pretende investir todo mês.</p></TooltipContent>
                    </Tooltip>
                  </div>
                  <Input type="number" value={monthlyContribution} onChange={(e) => setMonthlyContribution(Number(e.target.value))} className="bg-secondary/50 border-border/50 font-mono" />
                  <Slider value={[monthlyContribution]} onValueChange={([v]) => setMonthlyContribution(v)} min={0} max={10000} step={100} className="mt-2" />
                </div>

                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">Prazo: {years} {years === 1 ? "ano" : "anos"} ({months} meses)</label>
                  <Slider value={[years]} onValueChange={([v]) => setYears(v)} min={1} max={40} step={1} />
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <label className="text-sm text-muted-foreground">Taxa Anual (%)</label>
                    <Tooltip><TooltipTrigger><Info className="w-3 h-3 text-muted-foreground" /></TooltipTrigger>
                      <TooltipContent><p>Taxa de juros compostos anual. Pré-preenchida com a SELIC atual.</p></TooltipContent>
                    </Tooltip>
                  </div>
                  <Input type="number" step="0.01" value={customRate} onChange={(e) => setCustomRate(Number(e.target.value))} className="bg-secondary/50 border-border/50 font-mono" />
                  <p className="text-xs text-muted-foreground mt-1">SELIC atual: {rate}%</p>
                </div>

                <button onClick={() => setShowAdvanced(!showAdvanced)} className="w-full flex items-center justify-between p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Settings2 className="w-4 h-4" /><span>Configurações Avançadas</span>
                  </div>
                  {showAdvanced ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                </button>

                {showAdvanced && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-4 border-t border-border/30 pt-4">
                    <div className="flex items-center justify-between">
                      <div><p className="text-sm text-foreground">Considerar inflação</p><p className="text-xs text-muted-foreground">Valor real descontando IPCA</p></div>
                      <Switch checked={includeInflation} onCheckedChange={setIncludeInflation} />
                    </div>
                    {includeInflation && (
                      <div>
                        <label className="text-xs text-muted-foreground mb-1 block">IPCA anual (%)</label>
                        <Input type="number" step="0.1" value={inflationRate} onChange={(e) => setInflationRate(Number(e.target.value))} className="bg-secondary/50 border-border/50 font-mono text-sm h-9" />
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <div><p className="text-sm text-foreground">Descontar IR</p><p className="text-xs text-muted-foreground">Alíquota: {irRate}%</p></div>
                      <Switch checked={includeTax} onCheckedChange={setIncludeTax} />
                    </div>
                    <div className="flex items-center justify-between">
                      <div><p className="text-sm text-foreground">Comparar taxas</p><p className="text-xs text-muted-foreground">2 cenários no gráfico</p></div>
                      <Switch checked={compareRates} onCheckedChange={setCompareRates} />
                    </div>
                    {compareRates && (
                      <div>
                        <label className="text-xs text-muted-foreground mb-1 block">Segunda taxa (%)</label>
                        <Input type="number" step="0.01" value={secondRate} onChange={(e) => setSecondRate(Number(e.target.value))} className="bg-secondary/50 border-border/50 font-mono text-sm h-9" />
                      </div>
                    )}
                  </motion.div>
                )}

                <Button onClick={() => setSaveDialogOpen(true)} className="w-full gap-2" variant="outline">
                  <Save className="w-4 h-4" /> Salvar como Meta
                </Button>
              </motion.div>

              {/* Chart + Results */}
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-2 space-y-6">
                <div className={`grid gap-3 ${afterInflation || afterTax ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" : "grid-cols-2 sm:grid-cols-4"}`}>
                  <div className="glass-card p-4">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Total Investido</p>
                    <p className="text-sm font-bold font-mono text-foreground">R$ {totalContributed.toLocaleString("pt-BR")}</p>
                  </div>
                  <div className="glass-card p-4">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Valor Final</p>
                    <p className="text-sm font-bold font-mono text-accent">R$ {finalValue.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}</p>
                  </div>
                  <div className="glass-card p-4">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Juros Ganhos</p>
                    <p className="text-sm font-bold font-mono text-success">R$ {interestEarned.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}</p>
                  </div>
                  <div className="glass-card p-4">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">No Colchão</p>
                    <p className="text-sm font-bold font-mono text-destructive">R$ {mattressValue.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}</p>
                  </div>
                  {afterInflation != null && (
                    <div className="glass-card p-4">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Valor Real</p>
                      <p className="text-sm font-bold font-mono text-warning">R$ {afterInflation.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}</p>
                    </div>
                  )}
                  {afterTax != null && (
                    <div className="glass-card p-4">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Após IR ({irRate}%)</p>
                      <p className="text-sm font-bold font-mono text-primary">R$ {afterTax.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}</p>
                    </div>
                  )}
                </div>

                <div className="glass-card p-5">
                  <h3 className="text-sm font-semibold text-foreground mb-4">Projeção de Crescimento</h3>
                  <ResponsiveContainer width="100%" height={350}>
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="gradInvest" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(185, 85%, 55%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(185, 85%, 55%)" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="gradMattress" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(0, 72%, 51%)" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="hsl(0, 72%, 51%)" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="gradCompare" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(38, 92%, 50%)" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="hsl(38, 92%, 50%)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(240, 5%, 14%)" />
                      <XAxis dataKey="month" tick={{ fill: "hsl(240, 5%, 55%)", fontSize: 11 }} tickFormatter={(v) => `${Math.floor(v / 12)}a`} />
                      <YAxis tick={{ fill: "hsl(240, 5%, 55%)", fontSize: 11 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                      <RechartsTooltip
                        contentStyle={{ background: "hsl(240, 6%, 8%)", border: "1px solid hsl(240, 5%, 18%)", borderRadius: "8px", color: "hsl(0, 0%, 95%)" }}
                        formatter={(value: number, name: string) => [
                          `R$ ${value.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
                          name === "withInvestment" ? `Investindo (${customRate}%)` : name === "withoutInvestment" ? "Colchão" : name === "compare" ? `Comparação (${secondRate}%)` : name === "afterInflation" ? "Valor Real" : name,
                        ]}
                        labelFormatter={(v) => `Mês ${v}`}
                      />
                      <Area type="monotone" dataKey="withInvestment" stroke="hsl(185, 85%, 55%)" fill="url(#gradInvest)" strokeWidth={2} name="withInvestment" />
                      <Area type="monotone" dataKey="withoutInvestment" stroke="hsl(0, 72%, 51%)" fill="url(#gradMattress)" strokeWidth={2} strokeDasharray="5 5" name="withoutInvestment" />
                      {compareRates && <Area type="monotone" dataKey="compare" stroke="hsl(38, 92%, 50%)" fill="url(#gradCompare)" strokeWidth={2} strokeDasharray="3 3" name="compare" />}
                      {includeInflation && <Area type="monotone" dataKey="afterInflation" stroke="hsl(38, 92%, 50%)" fill="none" strokeWidth={1.5} strokeDasharray="8 4" name="afterInflation" />}
                      <Legend formatter={(value) => (
                        <span className="text-xs text-muted-foreground">
                          {value === "withInvestment" ? `💰 Investindo (${customRate}%)` : value === "withoutInvestment" ? "🛏️ Colchão" : value === "compare" ? `📊 ${secondRate}%` : value === "afterInflation" ? "📉 Valor Real" : value}
                        </span>
                      )} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>
          </TabsContent>

          <TabsContent value="comparator" className="mt-6">
            <InvestmentComparator />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default SimulatorPage;
