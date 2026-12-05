import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface YearSelectProps {
  years: number[];
  value: number;
  onChange: (year: number) => void;
}

/** Report-year filter shared by the OKU pages (state lives in the URL). */
export function YearSelect({ years, value, onChange }: YearSelectProps) {
  const items = [...years]
    .reverse()
    .map((y) => ({ value: String(y), label: `JKM report ${y}` }));
  return (
    <Select
      items={items}
      value={String(value)}
      onValueChange={(v) => v && onChange(Number(v))}
    >
      <SelectTrigger className="w-44" aria-label="Report year">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
