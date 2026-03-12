import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  disabled: boolean;
  onClick: () => void;
}

const SubmitButton = ({ disabled, onClick }: Props) => {
  return (
    <div
      className={`transition-all duration-500 ${
        disabled
          ? "opacity-0 translate-y-4 pointer-events-none"
          : "opacity-100 translate-y-0 animate-slide-up"
      }`}
    >
      <Button
        disabled={disabled}
        onClick={onClick}
        className="w-full h-14 rounded-lg bg-gold text-navy font-bold text-base hover:bg-gold/90 hover:shadow-[0_0_24px_hsl(43_45%_54%/0.3)] disabled:bg-muted disabled:text-muted-foreground transition-all duration-200"
      >
        Generate My Dashboard
        <ArrowRight className="w-5 h-5 ml-1" />
      </Button>
      <p className="text-center text-muted-foreground text-xs mt-3">
        Your data is processed locally and never stored on external servers.
      </p>
    </div>
  );
};

export default SubmitButton;
