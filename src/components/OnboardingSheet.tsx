import { useState } from "react";
import { motion } from "framer-motion";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useInvestments } from "@/context/InvestmentContext";
import { INVESTMENT_TYPES, DEFAULT_GOALS, InvestmentType, getTypeConfig } from "@/types/investment";
import { Sparkles } from "lucide-react";

interface OnboardingSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const OnboardingSheet = ({ open, onOpenChange }: OnboardingSheetProps) => {
  const { addInvestment } = useInvestments();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [investmentType, setInvestmentType] = useState<InvestmentType>("caixinha");
  const [investedAmount, setInvestedAmount] = useState("");
  const [amount, setAmount] = useState("");
  const [unitPrice, setUnitPrice] = useState("");
  const [goal, setGoal] = useState("");

  const config = getTypeConfig(investmentType);

  const handleFinish = () => {
    if (name && (investedAmount || (amount && unitPrice))) {
      addInvestment({
        name,
        type: investmentType,
        category: config.category,
        investedAmount: !config.hasQuantity ? parseFloat(investedAmount) || 0 : undefined,
        amount: config.hasQuantity ? parseFloat(amount) || 0 : undefined,
        unitPrice: config.hasQuantity ? parseFloat(unitPrice) || 0 : undefined,
        purchaseDate: new Date().toISOString().split("T")[0],
        linkedGoal: goal,
      });
    }
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="glass-card border-l-border/30 w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center gap-2 text-foreground">
            <Sparkles className="w-5 h-5 text-accent" />
            Início Rápido
          </SheetTitle>
        </SheetHeader>

        <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
          {step === 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">Quanto você tem investido hoje?</h3>
              <p className="text-sm text-muted-foreground">Não se preocupe com valores exatos. Uma estimativa já ajuda!</p>
              <Input placeholder="Nome do investimento (ex: Caixinha Nubank)" value={name} onChange={(e) => setName(e.target.value)} className="bg-secondary/50 border-border/50" />
              <Select value={investmentType} onValueChange={(v) => setInvestmentType(v as InvestmentType)}>
                <SelectTrigger className="bg-secondary/50 border-border/50"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {INVESTMENT_TYPES.map((t) => (<SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>))}
                </SelectContent>
              </Select>
              {config.hasQuantity ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Quantidade</label>
                    <Input type="number" placeholder="10" value={amount} onChange={(e) => setAmount(e.target.value)} className="bg-secondary/50 border-border/50" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Preço unitário (R$)</label>
                    <Input type="number" placeholder="100.00" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} className="bg-secondary/50 border-border/50" />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Valor investido (R$)</label>
                  <Input type="number" placeholder="5000.00" value={investedAmount} onChange={(e) => setInvestedAmount(e.target.value)} className="bg-secondary/50 border-border/50" />
                </div>
              )}
              <Button onClick={() => setStep(1)} className="w-full gradient-bg text-primary-foreground">Próximo</Button>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">Qual é o seu objetivo?</h3>
              <p className="text-sm text-muted-foreground">Vincule esse investimento a um sonho.</p>
              <div className="grid grid-cols-1 gap-2">
                {DEFAULT_GOALS.map((g) => (
                  <button key={g.id} onClick={() => setGoal(g.id)}
                    className={`p-3 rounded-lg text-left flex items-center gap-3 transition-all ${
                      goal === g.id ? "glass-card border-primary/40 bg-primary/5" : "glass-card hover:border-border"
                    }`}>
                    <span className="text-2xl">{g.icon}</span>
                    <div>
                      <p className="font-medium text-foreground text-sm">{g.name}</p>
                      <p className="text-xs text-muted-foreground">Meta: R$ {g.targetAmount.toLocaleString("pt-BR")}</p>
                    </div>
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(0)} className="flex-1">Voltar</Button>
                <Button onClick={handleFinish} className="flex-1 gradient-bg text-primary-foreground">Concluir</Button>
              </div>
            </div>
          )}
        </motion.div>
      </SheetContent>
    </Sheet>
  );
};

export default OnboardingSheet;
