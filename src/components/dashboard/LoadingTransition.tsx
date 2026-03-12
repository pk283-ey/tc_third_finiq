import { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";

const messages = [
  "Reading your financial data...",
  "Identifying statements and date ranges...",
  "Computing KPIs and trends...",
  "Benchmarking against your peer cohort...",
  "Building your dashboard...",
];

interface Props {
  onComplete: () => void;
}

const LoadingTransition = ({ onComplete }: Props) => {
  const [progress, setProgress] = useState(0);
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const duration = 3500;
    const interval = 50;
    const step = 100 / (duration / interval);
    const timer = setInterval(() => {
      setProgress((p) => {
        const next = p + step;
        if (next >= 100) {
          clearInterval(timer);
          setTimeout(onComplete, 400);
          return 100;
        }
        return next;
      });
    }, interval);
    return () => clearInterval(timer);
  }, [onComplete]);

  useEffect(() => {
    const timer = setInterval(() => {
      setMsgIndex((i) => (i < messages.length - 1 ? i + 1 : i));
    }, 700);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-navy">
      {/* Logo */}
      <div className="mb-10 animate-pulse">
        <h1 className="text-3xl font-bold text-gold tracking-tight">FinSight IQ</h1>
      </div>

      {/* Cycling message */}
      <div className="h-8 flex items-center">
        <p
          key={msgIndex}
          className="text-white/80 text-base animate-fade-in-up"
        >
          {messages[msgIndex]}
        </p>
      </div>

      {/* Progress bar */}
      <div className="w-80 mt-10">
        <Progress
          value={progress}
          className="h-1 bg-white/10 [&>div]:bg-gold"
        />
      </div>
    </div>
  );
};

export default LoadingTransition;
