import { Pill, Car, Factory, Check } from "lucide-react";

const industries = [
  {
    id: "pharma",
    icon: Pill,
    label: "Pharma",
    descriptor: "Pharmaceuticals & Life Sciences",
  },
  {
    id: "automobile",
    icon: Car,
    label: "Automobile",
    descriptor: "Automotive Manufacturing & OEMs",
  },
  {
    id: "steel",
    icon: Factory,
    label: "Steel",
    descriptor: "Steel & Metal Manufacturing",
  },
];

interface Props {
  selected: string | null;
  onSelect: (id: string) => void;
}

const IndustrySelector = ({ selected, onSelect }: Props) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {industries.map((ind) => {
        const isSelected = selected === ind.id;
        return (
          <button
            key={ind.id}
            onClick={() => onSelect(ind.id)}
            className={`
              relative flex flex-col items-center text-center gap-3 rounded-xl border-2 p-6 
              transition-all duration-200 cursor-pointer
              hover:scale-[1.03]
              ${
                isSelected
                  ? "border-gold bg-gold-light shadow-md"
                  : "border-border bg-card hover:border-gold/40"
              }
            `}
          >
            {isSelected && (
              <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-gold flex items-center justify-center">
                <Check className="w-4 h-4 text-navy" strokeWidth={3} />
              </div>
            )}
            <ind.icon
              className={`w-10 h-10 ${isSelected ? "text-gold" : "text-muted-foreground"}`}
            />
            <div>
              <p className="font-semibold text-foreground text-base">
                {ind.label}
              </p>
              <p className="text-muted-foreground text-xs mt-1">
                {ind.descriptor}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default IndustrySelector;
