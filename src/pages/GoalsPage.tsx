import { useMemo } from "react";
import { motion } from "framer-motion";
import TopBar from "@/components/TopBar";
import { useInvestments } from "@/context/InvestmentContext";
import { DEFAULT_GOALS, getInvestedAmount } from "@/types/investment";
import { Progress } from "@/components/ui/progress";
import { Target, TrendingUp, Clock } from "lucide-react";

const GoalsPage = () => {
  const { investments, getInvestmentCurrentValue } = useInvestments();

  const goalsProgress = useMemo(() => {
    return DEFAULT_GOALS.map((goal) => {
      const linked = investments.filter((inv) => inv.linkedGoal === goal.id);
      const totalInvested = linked.reduce((s, inv) => s + getInvestedAmount(inv), 0);
      const totalCurrent = linked.reduce((s, inv) => s + getInvestmentCurrentValue(inv), 0);
      const progress = Math.min((totalCurrent / goal.targetAmount) * 100, 100);
      const remaining = Math.max(goal.targetAmount - totalCurrent, 0);

      return {
        ...goal,
        invested: totalInvested,
        currentValue: totalCurrent,
        progress,
        remaining,
        investmentCount: linked.length,
      };
    });
  }, [investments, getInvestmentCurrentValue]);

  const totalGoalTarget = goalsProgress.reduce((s, g) => s + g.targetAmount, 0);
  const totalGoalCurrent = goalsProgress.reduce((s, g) => s + g.currentValue, 0);
  const overallProgress = totalGoalTarget > 0 ? (totalGoalCurrent / totalGoalTarget) * 100 : 0;

  const container = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center">
              <Target className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Minhas Metas</h1>
              <p className="text-sm text-muted-foreground">Acompanhe o progresso de cada objetivo</p>
            </div>
          </div>
        </motion.div>

        {/* Overall summary */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Progresso Geral</p>
              <p className="text-2xl font-bold font-mono text-foreground">{overallProgress.toFixed(1)}%</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Acumulado</p>
              <p className="text-lg font-bold font-mono text-accent">
                R$ {totalGoalCurrent.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-muted-foreground">
                de R$ {totalGoalTarget.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
          <Progress value={overallProgress} className="h-3 bg-secondary/50" />
        </motion.div>

        {/* Individual goals */}
        <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goalsProgress.map((goal) => (
            <motion.div key={goal.id} variants={item} className="glass-card-hover p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{goal.icon}</span>
                  <div>
                    <h3 className="font-semibold text-foreground">{goal.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      {goal.investmentCount} {goal.investmentCount === 1 ? "investimento" : "investimentos"} vinculados
                    </p>
                  </div>
                </div>
                <span className={`text-sm font-bold font-mono ${goal.progress >= 100 ? "text-success" : "text-primary"}`}>
                  {goal.progress.toFixed(1)}%
                </span>
              </div>

              <Progress value={goal.progress} className="h-2 bg-secondary/50 mb-4" />

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Investido</p>
                  <p className="text-xs font-mono font-semibold text-foreground">
                    R$ {goal.invested.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <TrendingUp className="w-2.5 h-2.5 text-success" />
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Valor Atual</p>
                  </div>
                  <p className="text-xs font-mono font-semibold text-accent">
                    R$ {goal.currentValue.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5 text-warning" />
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Falta</p>
                  </div>
                  <p className="text-xs font-mono font-semibold text-warning">
                    R$ {goal.remaining.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}
                  </p>
                </div>
              </div>

              {goal.progress >= 100 && (
                <div className="mt-4 p-2 rounded-lg bg-success/10 border border-success/20 text-center">
                  <p className="text-xs font-medium text-success">🎉 Meta alcançada!</p>
                </div>
              )}
            </motion.div>
          ))}
        </motion.div>
      </main>
    </div>
  );
};

export default GoalsPage;
