import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { SELANGOR_DISTRICTS, toggleDistrict } from "./location";

/**
 * "Districts I can travel to" — the job-seeker's own choice. Nothing ticked
 * means anywhere in Selangor.
 */
export function DistrictPicker({
  value,
  homeDistrict,
  onChange,
}: {
  value: string[];
  /** The job-seeker's home district, offered as a one-click choice. */
  homeDistrict?: string;
  onChange: (districts: string[]) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-medium">
        Districts I can travel to
      </legend>
      <p className="text-xs text-muted-foreground">
        {value.length === 0
          ? "None ticked — showing jobs anywhere in Selangor."
          : `Showing jobs in ${value.length} district${value.length > 1 ? "s" : ""} only.`}
      </p>
      <div className="grid grid-cols-2 gap-x-3 gap-y-2">
        {SELANGOR_DISTRICTS.map((d) => {
          const id = `district-${d.replace(/\s+/g, "-").toLowerCase()}`;
          return (
            <div key={d} className="flex items-center gap-2">
              <Checkbox
                id={id}
                aria-label={d}
                checked={value.includes(d)}
                onCheckedChange={() => onChange(toggleDistrict(value, d))}
              />
              <Label htmlFor={id} className="text-xs font-normal">
                {d}
              </Label>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-2">
        {homeDistrict ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onChange([homeDistrict])}
          >
            Only {homeDistrict}
          </Button>
        ) : null}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={value.length === 0}
          onClick={() => onChange([])}
        >
          Anywhere in Selangor
        </Button>
      </div>
    </fieldset>
  );
}
