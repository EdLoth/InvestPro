import { useState, useEffect } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useInvestments } from "@/context/InvestmentContext";
import { INVESTMENT_TYPES, DEFAULT_GOALS, Investment, InvestmentType, RateType, getTypeConfig } from "@/types/investment";
import { Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface InvestmentSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingInvestment?: Investment | null;
}

const InvestmentSheet = ({ open, onOpenChange, editingInvestment }: InvestmentSheetProps) => {
  const { addInvestment, updateInvestment } = useInvestments();
  const [investmentType, setInvestmentType] = useState<InvestmentType>(editingInvestment?.type ?? "cdb");
  const [name, setName] = useState(editingInvestment?.name ?? "");
  const [investedAmount, setInvestedAmount] = useState(editingInvestment?.investedAmount?.toString() ?? "");
  const [amount, setAmount] = useState(editingInvestment?.amount?.toString() ?? "");
  const [unitPrice, setUnitPrice] = useState(editingInvestment?.unitPrice?.toString() ?? "");
  const [purchaseDate, setPurchaseDate] = useState(editingInvestment?.purchaseDate ?? new Date().toISOString().split("T")[0]);
  const [linkedGoal, setLinkedGoal] = useState(editingInvestment?.linkedGoal ?? "");
  const [annualRate, setAnnualRate] = useState(editingInvestment?.annualRate?.toString() ?? "");
  const [rateType, setRateType] = useState<RateType>(editingInvestment?.rateType ?? "cdi-percent");
  const [maturityDate, setMaturityDate] = useState(editingInvestment?.maturityDate ?? "");
  const [bank, setBank] = useState(editingInvestment?.bank ?? "");
  const [treasuryType, setTreasuryType] = useState<string>(editingInvestment?.treasuryType ?? "selic");

  const config = getTypeConfig(investmentType);

  // Update rateType default when type changes
  useEffect(() => {
    if (!editingInvestment) {
      setRateType(config.defaultRateType);
    }
  }, [investmentType, config.defaultRateType, editingInvestment]);

  useEffect(() => {
    if (editingInvestment) {
      setInvestmentType(editingInvestment.type ?? "other");
      setName(editingInvestment.name);
      setInvestedAmount(editingInvestment.investedAmount?.toString() ?? "");
      setAmount(editingInvestment.amount?.toString() ?? "");
      setUnitPrice(editingInvestment.unitPrice?.toString() ?? "");
      setPurchaseDate(editingInvestment.purchaseDate);
      setLinkedGoal(editingInvestment.linkedGoal);
      setAnnualRate(editingInvestment.annualRate?.toString() ?? "");
      setRateType(editingInvestment.rateType ?? config.defaultRateType);
      setMaturityDate(editingInvestment.maturityDate ?? "");
      setBank(editingInvestment.bank ?? "");
      setTreasuryType(editingInvestment.treasuryType ?? "selic");
    }
  }, [editingInvestment]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: Omit<Investment, "id"> = {
      name,
      type: investmentType,
      category: config.category,
      investedAmount: !config.hasQuantity ? parseFloat(investedAmount) || 0 : undefined,
      amount: config.hasQuantity ? parseFloat(amount) || 0 : undefined,
      unitPrice: config.hasQuantity ? parseFloat(unitPrice) || 0 : undefined,
      purchaseDate,
      linkedGoal,
      annualRate: config.hasRate ? parseFloat(annualRate) || undefined : undefined,
      rateType: config.hasRateType ? rateType : undefined,
      maturityDate: config.hasMaturity ? maturityDate || undefined : undefined,
      bank: config.hasBank ? bank || undefined : undefined,
      treasuryType: config.hasTreasuryType ? (treasuryType as "selic" | "ipca" | "prefixado") : undefined,
    };

    if (editingInvestment) {
      updateInvestment({ ...data, id: editingInvestment.id });
    } else {
      addInvestment(data);
    }
    onOpenChange(false);
  };

  const getRatePlaceholder = (): string => {
    switch (rateType) {
      case "cdi-percent": return "Ex: 100 (100% do CDI)";
      case "cdi-plus": return "Ex: 2.5 (CDI + 2.5%)";
      case "fixed": return "Ex: 12.5 (% a.a.)";
      case "ipca-plus": return "Ex: 6.0 (IPCA + 6%)";
      default: return "Taxa anual";
    }
  };

  const getRateTooltip = (): string => {
    switch (investmentType) {
      case "caixinha": return "Caixinhas geralmente rendem 100% do CDI. Confira no seu banco.";
      case "cdb": return "CDBs podem ser % do CDI (ex: 110%), CDI+ (ex: CDI+2%) ou prefixados.";
      case "lci": case "lca": return "LCI/LCA são isentas de IR. Taxas menores podem render mais líquido.";
      case "tesouro-direto": return "Tesouro Selic rende a taxa Selic. IPCA+ e Prefixado têm taxa definida na compra.";
      default: return "Taxa de rendimento anual do investimento.";
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="glass-card border-l-border/30 w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="text-foreground">
            {editingInvestment ? "Editar Investimento" : "Novo Investimento"}
          </SheetTitle>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Investment Type */}
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">Tipo de Investimento</label>
            <Select value={investmentType} onValueChange={(v) => setInvestmentType(v as InvestmentType)}>
              <SelectTrigger className="bg-secondary/50 border-border/50"><SelectValue /></SelectTrigger>
              <SelectContent>
                {INVESTMENT_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    <span className="flex items-center gap-2">
                      <span>{t.icon}</span> {t.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">
              {config.description}
              {config.isTaxFree && <span className="text-success ml-1 font-medium">• Isento de IR</span>}
            </p>
          </div>

          {/* Name */}
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">Nome do ativo</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={investmentType === "caixinha" ? "Ex: Caixinha Nubank" : investmentType === "tesouro-direto" ? "Ex: Tesouro Selic 2029" : investmentType === "cdb" ? "Ex: CDB Inter 110%" : "Nome do investimento"}
              className="bg-secondary/50 border-border/50"
              required
            />
          </div>

          {/* Amount fields - conditional */}
          {config.hasQuantity ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">Quantidade</label>
                <Input type="number" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="10" className="bg-secondary/50 border-border/50" required />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">Preço unitário (R$)</label>
                <Input type="number" step="any" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} placeholder="100.00" className="bg-secondary/50 border-border/50" required />
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <label className="text-sm text-muted-foreground">Valor investido (R$)</label>
                <Tooltip>
                  <TooltipTrigger><Info className="w-3 h-3 text-muted-foreground" /></TooltipTrigger>
                  <TooltipContent><p>Quanto você aplicou nesse investimento no total.</p></TooltipContent>
                </Tooltip>
              </div>
              <Input type="number" step="any" value={investedAmount} onChange={(e) => setInvestedAmount(e.target.value)} placeholder="5000.00" className="bg-secondary/50 border-border/50" required />
            </div>
          )}

          {/* Bank */}
          {config.hasBank && (
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Banco / Instituição</label>
              <Input value={bank} onChange={(e) => setBank(e.target.value)} placeholder="Ex: Nubank, Inter, XP" className="bg-secondary/50 border-border/50" />
            </div>
          )}

          {/* Treasury Type */}
          {config.hasTreasuryType && (
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Tipo do Título</label>
              <Select value={treasuryType} onValueChange={setTreasuryType}>
                <SelectTrigger className="bg-secondary/50 border-border/50"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="selic">🏛️ Tesouro Selic</SelectItem>
                  <SelectItem value="ipca">📊 Tesouro IPCA+</SelectItem>
                  <SelectItem value="prefixado">🔒 Tesouro Prefixado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Rate Type + Rate */}
          {config.hasRate && (
            <div className="space-y-3">
              {config.hasRateType && (
                <div>
                  <label className="text-sm text-muted-foreground mb-1.5 block">Tipo de taxa</label>
                  <Select value={rateType} onValueChange={(v) => setRateType(v as RateType)}>
                    <SelectTrigger className="bg-secondary/50 border-border/50"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cdi-percent">% do CDI</SelectItem>
                      <SelectItem value="cdi-plus">CDI + spread</SelectItem>
                      <SelectItem value="fixed">Prefixado (% a.a.)</SelectItem>
                      {investmentType === "tesouro-direto" && <SelectItem value="ipca-plus">IPCA + spread</SelectItem>}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <label className="text-sm text-muted-foreground">
                    {rateType === "cdi-percent" ? "% do CDI" : rateType === "cdi-plus" ? "Spread acima do CDI (%)" : rateType === "ipca-plus" ? "Spread acima do IPCA (%)" : "Taxa anual (%)"}
                  </label>
                  <Tooltip>
                    <TooltipTrigger><Info className="w-3 h-3 text-muted-foreground" /></TooltipTrigger>
                    <TooltipContent><p>{getRateTooltip()}</p></TooltipContent>
                  </Tooltip>
                </div>
                <Input type="number" step="0.01" value={annualRate} onChange={(e) => setAnnualRate(e.target.value)} placeholder={getRatePlaceholder()} className="bg-secondary/50 border-border/50" />
              </div>
            </div>
          )}

          {/* Poupança info */}
          {investmentType === "poupanca" && (
            <div className="p-3 rounded-lg bg-success/5 border border-success/20">
              <p className="text-xs text-success">
                🐷 Poupança rende automaticamente conforme regra do BC. Isenta de IR.
              </p>
            </div>
          )}

          {/* Maturity */}
          {config.hasMaturity && (
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Data de vencimento</label>
              <Input type="date" value={maturityDate} onChange={(e) => setMaturityDate(e.target.value)} className="bg-secondary/50 border-border/50" />
            </div>
          )}

          {/* Purchase Date */}
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">Data de aplicação</label>
            <Input type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} className="bg-secondary/50 border-border/50" />
          </div>

          {/* Goal */}
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">Meta vinculada</label>
            <Select value={linkedGoal} onValueChange={setLinkedGoal}>
              <SelectTrigger className="bg-secondary/50 border-border/50"><SelectValue placeholder="Selecione (opcional)" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Nenhuma</SelectItem>
                {DEFAULT_GOALS.map((g) => (<SelectItem key={g.id} value={g.id}>{g.icon} {g.name}</SelectItem>))}
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" className="w-full gradient-bg text-primary-foreground hover:opacity-90">
            {editingInvestment ? "Salvar Alterações" : "Adicionar Investimento"}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
};

export default InvestmentSheet;
