import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { Investment, Goal, SimulationResult, DEFAULT_GOALS, getInvestedAmount } from "@/types/investment";
import { fetchSelicRate, SelicData, calculateCurrentValueFromAmount, getPoupancaRate } from "@/services/selic";

interface InvestmentContextType {
  investments: Investment[];
  goals: Goal[];
  simulations: SimulationResult[];
  selicData: SelicData | null;
  isLoading: boolean;
  totalEquity: number;
  addInvestment: (inv: Omit<Investment, "id">) => void;
  updateInvestment: (inv: Investment) => void;
  deleteInvestment: (id: string) => void;
  addGoal: (goal: Omit<Goal, "id">) => void;
  addSimulation: (sim: Omit<SimulationResult, "id" | "createdAt">) => void;
  getInvestmentCurrentValue: (inv: Investment) => number;
  isAuthenticated: boolean;
  user: { name: string; email: string } | null;
  login: (email: string, password: string) => boolean;
  register: (name: string, email: string, password: string) => boolean;
  logout: () => void;
  showOnboarding: boolean;
  setShowOnboarding: (v: boolean) => void;
}

const InvestmentContext = createContext<InvestmentContextType | null>(null);

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

export function InvestmentProvider({ children }: { children: React.ReactNode }) {
  const [investments, setInvestments] = useState<Investment[]>(() => loadFromStorage("investments", []));
  const [goals, setGoals] = useState<Goal[]>(() => loadFromStorage("goals", DEFAULT_GOALS));
  const [simulations, setSimulations] = useState<SimulationResult[]>(() => loadFromStorage("simulations", []));
  const [selicData, setSelicData] = useState<SelicData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(() => loadFromStorage("isAuthenticated", false));
  const [user, setUser] = useState<{ name: string; email: string } | null>(() => loadFromStorage("user", null));
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    fetchSelicRate().then((data) => { setSelicData(data); setIsLoading(false); });
  }, []);

  useEffect(() => { localStorage.setItem("investments", JSON.stringify(investments)); }, [investments]);
  useEffect(() => { localStorage.setItem("goals", JSON.stringify(goals)); }, [goals]);
  useEffect(() => { localStorage.setItem("simulations", JSON.stringify(simulations)); }, [simulations]);
  useEffect(() => { localStorage.setItem("isAuthenticated", JSON.stringify(isAuthenticated)); }, [isAuthenticated]);
  useEffect(() => { localStorage.setItem("user", JSON.stringify(user)); }, [user]);

  const getInvestmentCurrentValue = useCallback((inv: Investment): number => {
    const invested = getInvestedAmount(inv);
    if (!selicData) return invested;

    // Use specific rate if available, otherwise use benchmark
    let rate = selicData.rate;
    if (inv.annualRate) rate = inv.annualRate;
    else if (inv.type === "poupanca") rate = getPoupancaRate(selicData.rate);

    return calculateCurrentValueFromAmount(invested, inv.purchaseDate, rate);
  }, [selicData]);

  const totalEquity = investments.reduce((sum, inv) => sum + getInvestmentCurrentValue(inv), 0);

  const addInvestment = useCallback((inv: Omit<Investment, "id">) => {
    setInvestments((prev) => [...prev, { ...inv, id: crypto.randomUUID() }]);
  }, []);

  const updateInvestment = useCallback((inv: Investment) => {
    setInvestments((prev) => prev.map((i) => (i.id === inv.id ? inv : i)));
  }, []);

  const deleteInvestment = useCallback((id: string) => {
    setInvestments((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const addGoal = useCallback((goal: Omit<Goal, "id">) => {
    setGoals((prev) => [...prev, { ...goal, id: crypto.randomUUID() }]);
  }, []);

  const addSimulation = useCallback((sim: Omit<SimulationResult, "id" | "createdAt">) => {
    setSimulations((prev) => [...prev, { ...sim, id: crypto.randomUUID(), createdAt: new Date().toISOString() }]);
  }, []);

  const login = useCallback((email: string, _password: string) => {
    const storedUser = loadFromStorage<{ name: string; email: string; password: string } | null>("registeredUser", null);
    if (storedUser && storedUser.email === email) {
      setIsAuthenticated(true);
      setUser({ name: storedUser.name, email: storedUser.email });
      return true;
    }
    setIsAuthenticated(true);
    setUser({ name: "Investidor", email });
    return true;
  }, []);

  const register = useCallback((name: string, email: string, password: string) => {
    localStorage.setItem("registeredUser", JSON.stringify({ name, email, password }));
    setIsAuthenticated(true);
    setUser({ name, email });
    setShowOnboarding(true);
    return true;
  }, []);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    setUser(null);
  }, []);

  return (
    <InvestmentContext.Provider
      value={{
        investments, goals, simulations, selicData, isLoading, totalEquity,
        addInvestment, updateInvestment, deleteInvestment, addGoal, addSimulation,
        getInvestmentCurrentValue,
        isAuthenticated, user, login, register, logout, showOnboarding, setShowOnboarding,
      }}
    >
      {children}
    </InvestmentContext.Provider>
  );
}

export function useInvestments() {
  const ctx = useContext(InvestmentContext);
  if (!ctx) throw new Error("useInvestments must be used within InvestmentProvider");
  return ctx;
}
