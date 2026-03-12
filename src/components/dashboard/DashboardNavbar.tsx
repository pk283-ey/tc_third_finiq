import { useNavigate, useLocation } from "react-router-dom";
import { Sparkles, CloudUpload } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Props {
  industry: string;
  turnover: string;
  onToggleInsights: () => void;
  extraActions?: React.ReactNode;
}

const industryIcons: Record<string, string> = {
  Pharma: "💊",
  Automobile: "🏭",
  Steel: "⚙️",
};

const tabs = [
  { label: "Dashboard", path: "/dashboard" },
  { label: "ROCE Driver Tree", path: "/roce" },
  { label: "Macro Simulator", path: "/macro" },
];

const DashboardNavbar = ({ industry, turnover, onToggleInsights, extraActions }: Props) => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 h-16 bg-navy flex items-center px-6 gap-4 border-b border-white/5">
      {/* Logo */}
      <span className="text-xl font-bold text-gold tracking-tight shrink-0">FinSight IQ</span>

      {/* Divider */}
      <div className="w-px h-7 bg-white/20 shrink-0" />

      {/* Company context pill */}
      <Badge
        variant="outline"
        className="border-white/20 text-white/80 bg-transparent text-xs font-normal shrink-0"
      >
        {industryIcons[industry] || "📊"} {industry} · {turnover}
      </Badge>

      {/* Centre tabs */}
      <div className="flex-1 flex justify-center gap-1">
        {tabs.map((t) => {
          const active = location.pathname === t.path;
          return (
            <button
              key={t.path}
              onClick={() => navigate(t.path)}
              className={`px-4 py-2 text-sm font-medium transition-colors relative ${
                active
                  ? "text-gold"
                  : "text-white/60 hover:text-gold/80"
              }`}
            >
              {t.label}
              {active && (
                <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-gold rounded-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3 shrink-0">
        {extraActions}
        <Badge variant="outline" className="border-white/20 text-white/60 bg-transparent text-xs font-normal">
          FY2021 – FY2025
        </Badge>

        <button
          onClick={onToggleInsights}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold text-navy text-sm font-bold hover:bg-gold/90 transition-colors"
        >
          <Sparkles className="w-4 h-4" />
          AI Insights
        </button>

        <button
          onClick={() => navigate("/")}
          className="p-2 text-white/50 hover:text-gold transition-colors"
          title="Upload new data"
        >
          <CloudUpload className="w-5 h-5" />
        </button>
      </div>
    </nav>
  );
};

export default DashboardNavbar;
