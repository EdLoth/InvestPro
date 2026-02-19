import { useInvestments } from "@/context/InvestmentContext";
import { TrendingUp, Activity, LogOut, BarChart3, Calculator, Target } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ThemeToggle } from "@/components/ThemeToggle";

const TopBar = () => {
  const { selicData, totalEquity, user, logout } = useInvestments();
  const location = useLocation();

  const navItems = [
    { path: "/dashboard", label: "Dashboard", icon: BarChart3 },
    { path: "/goals", label: "Metas", icon: Target },
    { path: "/simulator", label: "Simulador", icon: Calculator },
  ];

  return (
    <header className="sticky top-0 z-50 glass-card rounded-none border-x-0 border-t-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg gradient-text hidden sm:inline">InvestPro</span>
          </Link>

          <nav className="flex items-center gap-1">
            {navItems.map((item) => (
              <Link key={item.path} to={item.path}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  location.pathname === item.path ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"
                }`}>
                <item.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary/50">
                <Activity className="w-3.5 h-3.5 text-accent animate-pulse-glow" />
                <span className="text-xs font-mono text-accent">SELIC {selicData?.rate.toFixed(2) ?? "—"}%</span>
                {selicData && !selicData.isLive && <span className="text-[10px] text-muted-foreground">(fallback)</span>}
              </div>
            </TooltipTrigger>
            <TooltipContent><p>Taxa SELIC: a taxa básica de juros da economia brasileira.</p></TooltipContent>
          </Tooltip>

          <div className="hidden sm:flex flex-col items-end">
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Patrimônio</span>
            <span className="text-sm font-bold font-mono text-foreground">
              R$ {totalEquity.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-xs font-bold text-primary-foreground">
              {user?.name?.charAt(0).toUpperCase() ?? "U"}
            </div>
            <button onClick={logout} className="text-muted-foreground hover:text-foreground transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
