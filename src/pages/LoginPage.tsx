import { useState } from "react";
import { motion } from "framer-motion";
import { useInvestments } from "@/context/InvestmentContext";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, TrendingUp, Sparkles, Shield, BarChart3 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const { login } = useInvestments();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { setError("Preencha todos os campos"); return; }
    const ok = login(email, password);
    if (ok) navigate("/dashboard");
    else setError("Credenciais inválidas");
  };

  const features = [
    { icon: BarChart3, text: "Dashboard em tempo real" },
    { icon: Sparkles, text: "Simulador inteligente" },
    { icon: Shield, text: "Benchmark SELIC integrado" },
  ];

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-1/3 w-[800px] h-[800px] rounded-full bg-primary/5 blur-[200px]" />
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] rounded-full bg-accent/5 blur-[200px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-primary/3 blur-[150px]" />
      </div>

      {/* Left side - branding (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative z-10 items-center justify-center p-12">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-md"
        >
          <div className="flex items-center gap-3 mb-10">
            <div className="w-14 h-14 rounded-2xl gradient-bg flex items-center justify-center glow-violet">
              <TrendingUp className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-4xl font-extrabold gradient-text">InvestPro</h1>
          </div>

          <h2 className="text-3xl font-bold text-foreground leading-tight mb-4">
            Controle total dos seus{" "}
            <span className="gradient-text">investimentos</span>
          </h2>
          <p className="text-muted-foreground text-lg mb-10 leading-relaxed">
            Acompanhe rendimentos, simule cenários e alcance suas metas financeiras com inteligência.
          </p>

          <div className="space-y-4">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.15 }}
                className="flex items-center gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <span className="text-foreground/80 text-sm">{f.text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right side - form */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          <div className="glass-card p-8 sm:p-10 gradient-border">
            {/* Mobile logo */}
            <div className="flex items-center gap-3 mb-8 justify-center lg:hidden">
              <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-primary-foreground" />
              </div>
              <h1 className="text-2xl font-bold gradient-text">InvestPro</h1>
            </div>

            <h2 className="text-2xl font-bold text-foreground mb-1 text-center lg:text-left">Bem-vindo de volta</h2>
            <p className="text-muted-foreground text-sm text-center lg:text-left mb-8">Entre para acompanhar seus investimentos</p>

            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm"
              >
                {error}
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="text-sm text-muted-foreground mb-2 block font-medium">E-mail</label>
                <Input
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-secondary/50 border-border/50 focus:border-primary h-12"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-2 block font-medium">Senha</label>
                <div className="relative">
                  <Input
                    type={showPass ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-secondary/50 border-border/50 focus:border-primary pr-10 h-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <Button type="submit" className="w-full gradient-bg text-primary-foreground hover:opacity-90 transition-opacity h-12 text-base font-semibold">
                Entrar
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground mt-8">
              Não tem conta?{" "}
              <Link to="/register" className="text-primary hover:underline font-medium">Criar conta</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
