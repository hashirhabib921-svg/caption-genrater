import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import AnimatedBackground from "@/components/AnimatedBackground";
import HomeScreen from "@/components/screens/HomeScreen";
import InputScreen from "@/components/screens/InputScreen";
import ResultsPanel from "@/components/screens/ResultsPanel";
import HistorySidebar from "@/components/HistorySidebar";
import AdvancedFeatures from "@/components/AdvancedFeatures";
import { Brain, Trophy, Check } from "lucide-react";
import type { GenerateInput, GeneratedContent, HistoryItem } from "@/lib/types";

const STORAGE_KEY = "aicig_history_v2";

const Index = () => {
  const [loading, setLoading] = useState(false);
  const [activeItem, setActiveItem] = useState<HistoryItem | null>(null);
  const [showHome, setShowHome] = useState(true);
  const [lastInput, setLastInput] = useState<GenerateInput | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const generate = async (input: GenerateInput) => {
    setLoading(true);
    setLastInput(input);
    try {
      const { data, error } = await supabase.functions.invoke("generate-content", { body: input });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      const content = data as GeneratedContent;
      const item: HistoryItem = {
        id: crypto.randomUUID(),
        input, content, favorite: false, createdAt: Date.now(),
      };
      setHistory((h) => [item, ...h]);
      setActiveItem(item);
      toast.success("Viral content generated!");
    } catch (e: any) {
      const msg = e?.message || "Generation failed";
      toast.error(msg.includes("Rate") ? "Rate limit reached. Try again shortly." :
                  msg.includes("credits") ? "AI credits exhausted." : msg);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (id: string) => {
    setHistory((h) => h.map((it) => it.id === id ? { ...it, favorite: !it.favorite } : it));
    if (activeItem?.id === id) setActiveItem({ ...activeItem, favorite: !activeItem.favorite });
  };

  const deleteItem = (id: string) => {
    setHistory((h) => h.filter((it) => it.id !== id));
    if (activeItem?.id === id) setActiveItem(null);
    toast.success("Deleted");
  };

  return (
    <div className="min-h-screen relative">
      <AnimatedBackground />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8">
        {/* Top brand */}
        <header className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-2">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/40 blur-xl rounded-full" />
              <Brain className="relative w-8 h-8 text-primary-glow" />
            </div>
            <h1 className="font-display text-3xl md:text-5xl font-black tracking-tight">
              <span className="text-foreground">AI CONTENT </span>
              <span className="neon-text">IDEA GENERATOR</span>
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Full App Design · 3D UI/UX · Advanced Features
          </p>
        </header>

        {/* Main 3-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <HomeScreen onStart={() => { setShowHome(false); document.getElementById("input-card")?.scrollIntoView({ behavior: "smooth" }); }} />
          <div id="input-card">
            <InputScreen onGenerate={generate} loading={loading} />
          </div>
          <ResultsPanel
            item={activeItem}
            loading={loading}
            onBack={() => setActiveItem(null)}
            onToggleFavorite={() => activeItem && toggleFavorite(activeItem.id)}
            onRegenerate={() => lastInput && generate(lastInput)}
          />
        </div>

        {/* History row */}
        <div className="mt-5 h-[420px]">
          <HistorySidebar
            history={history}
            onOpen={(it) => { setActiveItem(it); document.getElementById("input-card")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}
            onDelete={deleteItem}
            onToggleFavorite={toggleFavorite}
            onNavHome={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            onNavGenerate={() => document.getElementById("input-card")?.scrollIntoView({ behavior: "smooth" })}
          />
        </div>

        {/* Advanced features */}
        <AdvancedFeatures />

        {/* Footer band */}
        <footer className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="glass-strong rounded-2xl p-5">
            <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mb-3">Tech Stack · For Builders</div>
            <div className="flex flex-wrap gap-4 text-xs">
              {["⚛️ React + Vite", "🎨 Tailwind CSS", "✨ Framer Motion", "🤖 Lovable AI", "☁️ Lovable Cloud"].map((t) => (
                <div key={t} className="text-muted-foreground">{t}</div>
              ))}
            </div>
          </div>
          <div className="glass-strong rounded-2xl p-5 relative overflow-hidden">
            <Trophy className="absolute -right-4 -bottom-4 w-28 h-28 text-accent/20" />
            <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mb-3">Why This App?</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs relative">
              {[
                "100% Unique & Powerful",
                "Perfect for Creators",
                "Scalable & Profitable",
                "High Demand in Market",
                "One-Time Setup",
                "Lifetime Value",
              ].map((t) => (
                <div key={t} className="flex items-center gap-2">
                  <Check className="w-3 h-3 text-accent" />
                  <span>{t}</span>
                </div>
              ))}
            </div>
          </div>
        </footer>

        <div className="text-center text-[10px] text-muted-foreground mt-6">
          Built with Lovable AI · Futuristic Content Engine v2.0
        </div>
      </div>
    </div>
  );
};

export default Index;
