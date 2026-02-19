import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { TrendingUp, BarChart3, Calculator, Shield, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";

const Index = () => {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Animated grid background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(hsl(var(--border) / 0.15) 1px, transparent 1px),
              linear-gradient(90deg, hsl(var(--border) / 0.15) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
          }}
          animate={{ y: [0, 60] }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        />
        {/* Radial fade so grid fades at edges */}
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(ellipse 80% 60% at 50% 40%, transparent 30%, hsl(var(--background)) 80%)'
        }} />
        {/* Glows */}
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full bg-primary/8 blur-[150px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] rounded-full bg-accent/8 blur-[150px]" />
      </div>

      {/* Nav */}
      <nav className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg gradient-bg flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg gradient-text">InvestPro</span>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link to="/login">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">Entrar</Button>
          </Link>
          <Link to="/register">
            <Button size="sm" className="gradient-bg text-primary-foreground hover:opacity-90">Criar Conta</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-card text-xs text-muted-foreground mb-8">
            <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
            SELIC em tempo real integrada
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-foreground leading-tight mb-6">
            Seus investimentos,{" "}
            <span className="gradient-text">sob controle total</span>
          </h1>

          <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-10">
            Acompanhe, simule e faça seu dinheiro render. Sem complicação, sem termos difíceis. Feito para quem está começando a investir.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full px-4 sm:px-0">
            <Link to="/register" className="w-full sm:w-auto">
              <Button size="lg" className="gradient-bg text-primary-foreground hover:opacity-90 gap-2 text-base px-8 w-full sm:w-auto">
                Começar Grátis <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/login" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="text-base px-8 w-full sm:w-auto">
                Já tenho conta
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Feature Cards */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-24 max-w-4xl mx-auto"
        >
          {[
            { icon: BarChart3, title: "Dashboard Inteligente", desc: "Veja todo seu patrimônio, rendimentos e alocação em tempo real." },
            { icon: Calculator, title: "Simulador Interativo", desc: "Compare cenários e descubra o poder dos juros compostos." },
            { icon: Shield, title: "Benchmark SELIC", desc: "Todos os cálculos baseados na taxa de juros oficial do Brasil." },
          ].map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.15 }}
              className="glass-card-hover p-6 text-center"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <f.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </main>
    </div>
  );
};

export default Index;
