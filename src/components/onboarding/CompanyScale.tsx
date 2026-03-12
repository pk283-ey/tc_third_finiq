import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const turnoverOptions = [
  "Below ₹100 Cr",
  "₹100 Cr – ₹500 Cr",
  "₹500 Cr – ₹2,000 Cr",
  "₹2,000 Cr – ₹10,000 Cr",
  "Above ₹10,000 Cr",
];

const fteOptions = [
  "Below 500 employees",
  "500 – 2,000 employees",
  "2,000 – 10,000 employees",
  "Above 10,000 employees",
];

interface Props {
  turnover: string;
  fteSize: string;
  onTurnoverChange: (v: string) => void;
  onFteSizeChange: (v: string) => void;
}

const CompanyScale = ({ turnover, fteSize, onTurnoverChange, onFteSizeChange }: Props) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Annual Turnover
        </label>
        <Select value={turnover} onValueChange={onTurnoverChange}>
          <SelectTrigger className="w-full border-navy/20 bg-card focus:ring-gold focus:ring-2 focus:border-gold h-11">
            <SelectValue placeholder="Select turnover range" />
          </SelectTrigger>
          <SelectContent>
            {turnoverOptions.map((opt) => (
              <SelectItem key={opt} value={opt}>
                {opt}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          FTE Size
        </label>
        <Select value={fteSize} onValueChange={onFteSizeChange}>
          <SelectTrigger className="w-full border-navy/20 bg-card focus:ring-gold focus:ring-2 focus:border-gold h-11">
            <SelectValue placeholder="Select team size" />
          </SelectTrigger>
          <SelectContent>
            {fteOptions.map((opt) => (
              <SelectItem key={opt} value={opt}>
                {opt}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

export default CompanyScale;
