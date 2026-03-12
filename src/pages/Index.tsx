import { useState } from "react";
import { useNavigate } from "react-router-dom";
import BrandPanel, { BrandHeader } from "@/components/onboarding/BrandPanel";
import IndustrySelector from "@/components/onboarding/IndustrySelector";
import CompanyScale from "@/components/onboarding/CompanyScale";
import FileUpload, { type UploadedFile } from "@/components/onboarding/FileUpload";
import SubmitButton from "@/components/onboarding/SubmitButton";
import type { ParsedFinancialData } from "@/lib/excelParser";

const StepLabel = ({ step }: { step: number }) => (
  <span className="text-xs font-bold text-gold uppercase tracking-[0.15em]">
    Step {step}
  </span>
);

const Index = () => {
  const navigate = useNavigate();
  const [industry, setIndustry] = useState<string | null>(null);
  const [turnover, setTurnover] = useState("");
  const [fteSize, setFteSize] = useState("");
  const [files, setFiles] = useState<UploadedFile[]>([]);

  const step1Done = !!industry;
  const step2Done = !!turnover && !!fteSize;
  const step3Done = files.length > 0 && files.every((f) => f.progress >= 100);
  const allDone = step1Done && step2Done && step3Done;

  // Collect all parsed data from uploaded files
  const getAllParsedData = (): ParsedFinancialData | null => {
    const parsed = files.map(f => f.parsedData).filter(Boolean) as ParsedFinancialData[];
    if (parsed.length === 0) return null;
    // Use the first file's parsed data (primary P&L)
    return parsed[0];
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen">
      <BrandHeader />
      <BrandPanel />

      <div className="flex-1 bg-canvas overflow-y-auto">
        <div className="max-w-2xl mx-auto px-6 sm:px-10 py-10 lg:py-16">
          <h1 className="text-[32px] font-bold text-navy leading-tight">
            Set Up Your Intelligence Dashboard
          </h1>
          <p className="text-muted-foreground text-base mt-2 mb-10">
            Three steps to your personalised CXO view.
          </p>

          {/* Step 1 */}
          <section className="mb-10 animate-fade-in-up">
            <StepLabel step={1} />
            <h2 className="text-lg font-semibold text-foreground mt-2 mb-4">
              What sector does your company operate in?
            </h2>
            <IndustrySelector selected={industry} onSelect={setIndustry} />
          </section>

          {/* Step 2 */}
          <section
            className={`mb-10 transition-all duration-500 ${
              step1Done ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6 pointer-events-none h-0 overflow-hidden"
            }`}
            style={step1Done ? { animation: "fade-in-up 0.5s ease-out" } : undefined}
          >
            <StepLabel step={2} />
            <h2 className="text-lg font-semibold text-foreground mt-2 mb-4">
              Define your company's scale
            </h2>
            <CompanyScale
              turnover={turnover}
              fteSize={fteSize}
              onTurnoverChange={setTurnover}
              onFteSizeChange={setFteSize}
            />
          </section>

          {/* Step 3 */}
          <section
            className={`mb-10 transition-all duration-500 ${
              step2Done ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6 pointer-events-none h-0 overflow-hidden"
            }`}
            style={step2Done ? { animation: "fade-in-up 0.5s ease-out" } : undefined}
          >
            <StepLabel step={3} />
            <h2 className="text-lg font-semibold text-foreground mt-2 mb-4">
              Upload your financial data
            </h2>
            <p className="text-muted-foreground text-sm mb-4">
              Accepts Excel files (.xlsx, .xls) up to 50MB. You can upload multiple files.
            </p>
            <FileUpload files={files} onChange={setFiles} />
          </section>

          {/* Submit */}
          <div className="mt-4 pb-8">
            <SubmitButton
              disabled={!allDone}
              onClick={() => {
                const parsedData = getAllParsedData();
                navigate("/dashboard", {
                  state: { industry, turnover, parsedData },
                });
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
