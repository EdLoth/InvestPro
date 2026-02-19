import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useInvestments } from "@/context/InvestmentContext";
import { useNavigate } from "react-router-dom";
import TopBar from "@/components/TopBar";
import OnboardingSheet from "@/components/OnboardingSheet";
import InvestmentSheet from "@/components/InvestmentSheet";
import { CATEGORIES, DEFAULT_GOALS, Investment, INVESTMENT_TYPES, getInvestedAmount } from "@/types/investment";
import { PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from "recharts";
import { Plus, Pencil, Trash2, Filter, TrendingUp, Wallet, Target, Info, Calculator, Scale } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const FILTER_RANGES = [
  { label: "1M", months: 1 },
  { label: "6M", months: 6 },
  { label: "1A", months: 12 },
  { label: "YTD", months: 0 },
  { label: "Tudo", months: -1 },
];

const DashboardPage = () => {
  const { investments, totalEquity, deleteInvestment, showOnboarding, setShowOnboarding, getInvestmentCurrentValue } = useInvestments();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingInv, setEditingInv] = useState<Investment | null>(null);
  const [dateFilter, setDateFilter] = useState("Tudo");
  const [goalFilter, setGoalFilter] = useState("all");
  const navigate = useNavigate();

  const filteredInvestments = useMemo(() => {
    let filtered = investments;
    if (goalFilter !== "all") filtered = filtered.filter((i) => i.linkedGoal === goalFilter);
    if (dateFilter !== "Tudo") {
      const range = FILTER_RANGES.find((f) => f.label === dateFilter);
      if (range && range.months > 0) {
        const cutoff = new Date();
        cutoff.setMonth(cutoff.getMonth() - range.months);
        filtered = filtered.filter((i) => new Date(i.purchaseDate) >= cutoff);
      } else if (range?.months === 0) {
        const yearStart = new Date(new Date().getFullYear(), 0, 1);
        filtered = filtered.filter((i) => new Date(i.purchaseDate) >= yearStart);
      }
    }
    return filtered;
  }, [investments, dateFilter, goalFilter]);

  const pieData = useMemo(() => {
    const byCategory: Record<string, number> = {};
    filteredInvestments.forEach((inv) => {
      const cv = getInvestmentCurrentValue(inv);
      byCategory[inv.category] = (byCategory[inv.category] ?? 0) + cv;
    });
    return Object.entries(byCategory).map(([cat, value]) => ({
      name: CATEGORIES.find((c) => c.value === cat)?.label ?? cat,
      value: Math.round(value * 100) / 100,
      color: CATEGORIES.find((c) => c.value === cat)?.color ?? "#888",
    }));
  }, [filteredInvestments, getInvestmentCurrentValue]);

  const areaData = useMemo(() => {
    const sorted = [...filteredInvestments].sort((a, b) => new Date(a.purchaseDate).getTime() - new Date(b.purchaseDate).getTime());
    let cumulative = 0;
    return sorted.map((inv) => {
      cumulative += getInvestmentCurrentValue(inv);
      return {
        date: new Date(inv.purchaseDate).toLocaleDateString("pt-BR", { month: "short", year: "2-digit" }),
        valor: Math.round(cumulative * 100) / 100,
      };
    });
  }, [filteredInvestments, getInvestmentCurrentValue]);

  const totalInvested = filteredInvestments.reduce((s, i) => s + getInvestedAmount(i), 0);
  const totalCurrent = filteredInvestments.reduce((s, i) => s + getInvestmentCurrentValue(i), 0);
  const profit = totalCurrent - totalInvested;
  const profitPct = totalInvested > 0 ? (profit / totalInvested) * 100 : 0;

  const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  return (
    <div className="min-h-screen bg-background pb-24">
      <TopBar />
      <OnboardingSheet open={showOnboarding} onOpenChange={setShowOnboarding} />
      <InvestmentSheet open={sheetOpen} onOpenChange={(o) => { setSheetOpen(o); if (!o) setEditingInv(null); }} editingInvestment={editingInv} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Filter Bar */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-3 flex flex-wrap items-center gap-3">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <div className="flex gap-1">
            {FILTER_RANGES.map((f) => (
              <button key={f.label} onClick={() => setDateFilter(f.label)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${dateFilter === f.label ? "gradient-bg text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                {f.label}
              </button>
            ))}
          </div>
          <div className="h-4 w-px bg-border" />
          <select value={goalFilter} onChange={(e) => setGoalFilter(e.target.value)} className="bg-secondary/50 border border-border/50 rounded-md px-2 py-1 text-xs text-foreground">
            <option value="all">Todas as Metas</option>
            {DEFAULT_GOALS.map((g) => (<option key={g.id} value={g.id}>{g.icon} {g.name}</option>))}
          </select>
        </motion.div>

        {/* Stats Cards */}
        <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <motion.div variants={item} className="glass-card-hover p-5">
            <div className="flex items-center gap-2 mb-2">
              <Wallet className="w-4 h-4 text-primary" />
              <span className="text-xs text-muted-foreground uppercase tracking-wider">Total Investido</span>
            </div>
            <p className="text-2xl font-bold font-mono text-foreground">R$ {totalInvested.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</p>
          </motion.div>
          <motion.div variants={item} className="glass-card-hover p-5">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-accent" />
              <span className="text-xs text-muted-foreground uppercase tracking-wider">Valor Atual</span>
            </div>
            <p className="text-2xl font-bold font-mono text-foreground">R$ {totalCurrent.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</p>
          </motion.div>
          <motion.div variants={item} className="glass-card-hover p-5">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-success" />
              <span className="text-xs text-muted-foreground uppercase tracking-wider">Rendimento</span>
              <Tooltip><TooltipTrigger><Info className="w-3 h-3 text-muted-foreground" /></TooltipTrigger>
                <TooltipContent><p>Calculado com base na taxa SELIC e juros compostos.</p></TooltipContent>
              </Tooltip>
            </div>
            <p className={`text-2xl font-bold font-mono ${profit >= 0 ? "text-success" : "text-destructive"}`}>
              {profit >= 0 ? "+" : ""}R$ {profit.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              <span className="text-sm ml-2">({profitPct.toFixed(2)}%)</span>
            </p>
          </motion.div>
        </motion.div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div variants={item} initial="hidden" animate="show" className="glass-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Alocação por Categoria</h3>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" stroke="none">
                    {pieData.map((entry, idx) => (<Cell key={idx} fill={entry.color} />))}
                  </Pie>
                  <Legend formatter={(value) => <span className="text-xs text-muted-foreground">{value}</span>} />
                  <RechartsTooltip contentStyle={{ background: "hsl(240, 6%, 8%)", border: "1px solid hsl(240, 5%, 18%)", borderRadius: "8px", color: "hsl(0, 0%, 95%)" }}
                    formatter={(value: number) => [`R$ ${value.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`, ""]} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[280px] flex items-center justify-center text-muted-foreground text-sm">Nenhum investimento cadastrado</div>
            )}
          </motion.div>

          <motion.div variants={item} initial="hidden" animate="show" className="glass-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Evolução do Patrimônio</h3>
            {areaData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={areaData}>
                  <defs>
                    <linearGradient id="colorValor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(265, 85%, 60%)" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="hsl(265, 85%, 60%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(240, 5%, 14%)" />
                  <XAxis dataKey="date" tick={{ fill: "hsl(240, 5%, 55%)", fontSize: 11 }} />
                  <YAxis tick={{ fill: "hsl(240, 5%, 55%)", fontSize: 11 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                  <RechartsTooltip contentStyle={{ background: "hsl(240, 6%, 8%)", border: "1px solid hsl(240, 5%, 18%)", borderRadius: "8px", color: "hsl(0, 0%, 95%)" }}
                    formatter={(value: number) => [`R$ ${value.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`, "Valor"]} />
                  <Area type="monotone" dataKey="valor" stroke="hsl(265, 85%, 60%)" fill="url(#colorValor)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[280px] flex items-center justify-center text-muted-foreground text-sm">Nenhum investimento cadastrado</div>
            )}
          </motion.div>
        </div>

        {/* Investments Table */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden">
          <div className="p-4 flex items-center justify-between border-b border-border/50">
            <h3 className="text-sm font-semibold text-foreground">Meus Investimentos</h3>
            <Button onClick={() => { setEditingInv(null); setSheetOpen(true); }} size="sm" className="gradient-bg text-primary-foreground hover:opacity-90 gap-1.5">
              <Plus className="w-4 h-4" /> Adicionar
            </Button>
          </div>
          {filteredInvestments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/30">
                    <th className="text-left p-3 text-xs text-muted-foreground font-medium">Ativo</th>
                    <th className="text-left p-3 text-xs text-muted-foreground font-medium">Tipo</th>
                    <th className="text-right p-3 text-xs text-muted-foreground font-medium">Investido</th>
                    <th className="text-right p-3 text-xs text-muted-foreground font-medium">Valor Atual</th>
                    <th className="text-right p-3 text-xs text-muted-foreground font-medium">Rendimento</th>
                    <th className="text-right p-3 text-xs text-muted-foreground font-medium">Meta</th>
                    <th className="text-right p-3 text-xs text-muted-foreground font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvestments.map((inv) => {
                    const invested = getInvestedAmount(inv);
                    const cv = getInvestmentCurrentValue(inv);
                    const gain = cv - invested;
                    const cat = CATEGORIES.find((c) => c.value === inv.category);
                    const typeLabel = INVESTMENT_TYPES.find((t) => t.value === inv.type)?.label ?? inv.type;
                    const goalObj = DEFAULT_GOALS.find((g) => g.id === inv.linkedGoal);
                    return (
                      <tr key={inv.id} className="border-b border-border/20 hover:bg-secondary/20 transition-colors">
                        <td className="p-3 font-medium text-foreground">{inv.name}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full text-xs" style={{ background: `${cat?.color}20`, color: cat?.color }}>
                            {typeLabel}
                          </span>
                        </td>
                        <td className="p-3 text-right font-mono text-muted-foreground">R$ {invested.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</td>
                        <td className="p-3 text-right font-mono text-foreground">R$ {cv.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</td>
                        <td className={`p-3 text-right font-mono ${gain >= 0 ? "text-success" : "text-destructive"}`}>
                          {gain >= 0 ? "+" : ""}R$ {gain.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                        </td>
                        <td className="p-3 text-right text-xs text-muted-foreground">{goalObj ? `${goalObj.icon} ${goalObj.name}` : "—"}</td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button onClick={() => { setEditingInv(inv); setSheetOpen(true); }} className="p-1.5 rounded-md hover:bg-secondary/50 text-muted-foreground hover:text-foreground transition-colors">
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => deleteInvestment(inv.id)} className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center">
              <p className="text-muted-foreground mb-3">Nenhum investimento encontrado</p>
              <Button onClick={() => setSheetOpen(true)} variant="outline" size="sm" className="gap-1.5">
                <Plus className="w-4 h-4" /> Adicionar primeiro investimento
              </Button>
            </div>
          )}
        </motion.div>
      </main>

      {/* Floating Footer Actions */}
      <div className="fixed bottom-0 left-0 right-0 z-40">
        <div className="glass-card rounded-none border-x-0 border-b-0 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-center gap-3">
            <Button
              onClick={() => { setEditingInv(null); setSheetOpen(true); }}
              className="gradient-bg text-primary-foreground hover:opacity-90 gap-2 shadow-lg shadow-primary/20"
            >
              <Plus className="w-4 h-4" /> Novo Investimento
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/simulator")}
              className="gap-2"
            >
              <Calculator className="w-4 h-4" /> Simular
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/simulator?tab=comparator")}
              className="gap-2"
            >
              <Scale className="w-4 h-4" /> Comparar
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/goals")}
              className="gap-2"
            >
              <Target className="w-4 h-4" /> Metas
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
