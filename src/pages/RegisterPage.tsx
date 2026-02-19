import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useInvestments } from "@/context/InvestmentContext";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, TrendingUp, User, Mail, Lock, ChevronRight, ChevronLeft, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const STEPS = [
  { title: "Como podemos te chamar?", subtitle: "Vamos personalizar sua experiência" },
  { title: "Seu e-mail", subtitle: "Usaremos para login e notificações" },
  { title: "Crie uma senha segura", subtitle: "Mínimo de 6 caracteres" },
  { title: "Qual seu perfil?", subtitle: "Isso nos ajuda a sugerir investimentos" },
];

const PROFILES = [
  { id: "conservador", label: "Conservador", emoji: "🛡️", desc: "Prefiro segurança, mesmo rendendo menos" },
  { id: "moderado", label: "Moderado", emoji: "⚖️", desc: "Aceito um pouco de risco para mais retorno" },
  { id: "arrojado", label: "Arrojado", emoji: "🚀", desc: "Busco máximo retorno, sei dos riscos" },
];

const RegisterPage = () => {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [profile, setProfile] = useState("");
  const [error, setError] = useState("");
  const { register } = useInvestments();
  const navigate = useNavigate();

  const canAdvance = () => {
    if (step === 0) return name.trim().length >= 2;
    if (step === 1) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (step === 2) return password.length >= 6;
    if (step === 3) return profile !== "";
    return false;
  };

  const handleNext = () => {
    setError("");
    if (!canAdvance()) {
      if (step === 0) setError("Digite pelo menos 2 caracteres");
      if (step === 1) setError("Digite um e-mail válido");
      if (step === 2) setError("Senha deve ter pelo menos 6 caracteres");
      if (step === 3) setError("Selecione um perfil");
      return;
    }
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      const ok = register(name, email, password);
      if (ok) navigate("/dashboard");
      else setError("Erro ao criar conta");
    }
  };

  const handleBack = () => {
    setError("");
    if (step > 0) setStep(step - 1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") { e.preventDefault(); handleNext(); }
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 right-1/3 w-[800px] h-[800px] rounded-full bg-accent/5 blur-[200px]" />
        <div className="absolute bottom-0 left-1/4 w-[600px] h-[600px] rounded-full bg-primary/5 blur-[200px]" />
      </div>

      {/* Left branding (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative z-10 items-center justify-center p-12">
        <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }} className="max-w-md">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-14 h-14 rounded-2xl gradient-bg flex items-center justify-center glow-violet">
              <TrendingUp className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-4xl font-extrabold gradient-text">InvestPro</h1>
          </div>
          <h2 className="text-3xl font-bold text-foreground leading-tight mb-4">
            Comece sua jornada <span className="gradient-text">financeira</span>
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Cadastro rápido e simples. Em poucos passos você já estará acompanhando seus investimentos.
          </p>

          {/* Step indicators */}
          <div className="mt-12 space-y-3">
            {STEPS.map((s, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  i < step ? "gradient-bg text-primary-foreground" : i === step ? "border-2 border-primary text-primary" : "border border-border/50 text-muted-foreground"
                }`}>
                  {i < step ? <Check className="w-4 h-4" /> : i + 1}
                </div>
                <span className={`text-sm ${i <= step ? "text-foreground" : "text-muted-foreground"}`}>{s.title}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right side - form */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 relative z-10">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-md">
          <div className="glass-card p-8 sm:p-10 gradient-border">
            {/* Mobile logo */}
            <div className="flex items-center gap-3 mb-6 justify-center lg:hidden">
              <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-primary-foreground" />
              </div>
              <h1 className="text-2xl font-bold gradient-text">InvestPro</h1>
            </div>

            {/* Progress bar */}
            <div className="flex gap-1.5 mb-8">
              {STEPS.map((_, i) => (
                <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-500 ${i <= step ? "gradient-bg" : "bg-border/50"}`} />
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-2xl font-bold text-foreground mb-1">{STEPS[step].title}</h2>
                <p className="text-muted-foreground text-sm mb-6">{STEPS[step].subtitle}</p>

                {error && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                    {error}
                  </motion.div>
                )}

                {step === 0 && (
                  <div>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        autoFocus
                        placeholder="Seu nome"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="bg-secondary/50 border-border/50 focus:border-primary h-12 pl-11"
                      />
                    </div>
                  </div>
                )}

                {step === 1 && (
                  <div>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        autoFocus
                        type="email"
                        placeholder="seu@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="bg-secondary/50 border-border/50 focus:border-primary h-12 pl-11"
                      />
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        autoFocus
                        type={showPass ? "text" : "password"}
                        placeholder="Mínimo 6 caracteres"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="bg-secondary/50 border-border/50 focus:border-primary h-12 pl-11 pr-10"
                      />
                      <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {password.length > 0 && (
                      <div className="flex gap-1.5 mt-3">
                        {[1, 2, 3, 4].map((level) => (
                          <div key={level} className={`h-1 flex-1 rounded-full transition-all ${
                            password.length >= level * 3 ? (level <= 2 ? "bg-warning" : "bg-success") : "bg-border/50"
                          }`} />
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-3">
                    {PROFILES.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setProfile(p.id)}
                        className={`w-full p-4 rounded-xl text-left flex items-center gap-4 transition-all border ${
                          profile === p.id
                            ? "border-primary/50 bg-primary/5 shadow-lg shadow-primary/5"
                            : "border-border/30 bg-secondary/20 hover:border-border/60"
                        }`}
                      >
                        <span className="text-3xl">{p.emoji}</span>
                        <div>
                          <p className="font-semibold text-foreground text-sm">{p.label}</p>
                          <p className="text-xs text-muted-foreground">{p.desc}</p>
                        </div>
                        {profile === p.id && (
                          <Check className="w-5 h-5 text-primary ml-auto" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="flex gap-3 mt-8">
              {step > 0 && (
                <Button variant="outline" onClick={handleBack} className="gap-1.5 h-12">
                  <ChevronLeft className="w-4 h-4" /> Voltar
                </Button>
              )}
              <Button
                onClick={handleNext}
                disabled={!canAdvance()}
                className="flex-1 gradient-bg text-primary-foreground hover:opacity-90 h-12 text-base font-semibold gap-1.5 disabled:opacity-40"
              >
                {step === STEPS.length - 1 ? "Criar Conta" : "Continuar"}
                {step < STEPS.length - 1 && <ChevronRight className="w-4 h-4" />}
              </Button>
            </div>

            <p className="text-center text-sm text-muted-foreground mt-8">
              Já tem conta?{" "}
              <Link to="/login" className="text-primary hover:underline font-medium">Entrar</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default RegisterPage;
