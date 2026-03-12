import { BarChart3, Network, Globe } from "lucide-react";

const pills = [
  {
    icon: BarChart3,
    heading: "AI-Powered Financial Analysis",
    subtext: "Instant insights from your own data",
  },
  {
    icon: Network,
    heading: "ROCE Driver Tree",
    subtext: "Decompose performance to root causes",
  },
  {
    icon: Globe,
    heading: "Macro Scenario Simulator",
    subtext: "Model the impact of external forces",
  },
];

const BrandPanel = () => {
  return (
    <div className="hidden lg:flex lg:w-[40%] flex-col justify-between bg-navy min-h-screen p-10 relative">
      {/* Top — Logo */}
      <div>
        <h1 className="text-[28px] font-bold text-gold tracking-tight">
          FinSight IQ
        </h1>
        <p className="text-white/70 text-sm mt-1">
          Benchmark. Analyze. Decide.
        </p>
      </div>

      {/* Centre — Feature Pills */}
      <div className="flex flex-col gap-5">
        {pills.map((pill, i) => (
          <div
            key={i}
            className="flex items-start gap-4 rounded-xl border border-gold/30 bg-white/[0.03] px-6 py-5 animate-pill-glow"
            style={{ animationDelay: `${i * 0.4}s` }}
          >
            <pill.icon className="w-7 h-7 text-gold shrink-0 mt-0.5" />
            <div>
              <p className="text-white font-semibold text-[15px] leading-tight">
                {pill.heading}
              </p>
              <p className="text-white/50 text-sm mt-1">{pill.subtext}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom — Trust line */}
      <p className="text-white/30 text-xs text-center">
        Used by finance leaders across India's top corporations
      </p>
    </div>
  );
};

/* Slim mobile header */
export const BrandHeader = () => (
  <div className="lg:hidden bg-navy px-6 py-4 flex items-center justify-between">
    <div>
      <h1 className="text-xl font-bold text-gold">FinSight IQ</h1>
      <p className="text-white/60 text-xs">Benchmark. Analyze. Decide.</p>
    </div>
  </div>
);

export default BrandPanel;
