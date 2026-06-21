import { Input } from "@/components/ui/input";
import type { PrescriptionValues } from "@/lib/types/order";

export function EyeFields({
  value,
  onChange
}: {
  value: PrescriptionValues;
  onChange: (value: PrescriptionValues) => void;
}) {
  function update<K extends keyof PrescriptionValues>(key: K, fieldValue: PrescriptionValues[K]) {
    onChange({ ...value, [key]: fieldValue });
  }

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <label className="text-sm">
        Right SPH <span className="block text-xs text-[var(--muted-foreground)]">Sphere power</span>
        <Input value={value.rightSph ?? ""} onChange={(event) => update("rightSph", event.target.value)} placeholder="-1.25" inputMode="decimal" />
      </label>
      <label className="text-sm">
        Right CYL <span className="block text-xs text-[var(--muted-foreground)]">Cylinder power</span>
        <Input value={value.rightCyl ?? ""} onChange={(event) => update("rightCyl", event.target.value)} placeholder="-0.50" inputMode="decimal" />
      </label>
      <label className="text-sm">
        Right Axis <span className="block text-xs text-[var(--muted-foreground)]">0 to 180</span>
        <Input value={value.rightAxis ?? ""} onChange={(event) => update("rightAxis", event.target.value ? Number(event.target.value) : undefined)} inputMode="numeric" />
      </label>
      <label className="text-sm">
        Left SPH <span className="block text-xs text-[var(--muted-foreground)]">Sphere power</span>
        <Input value={value.leftSph ?? ""} onChange={(event) => update("leftSph", event.target.value)} placeholder="-1.25" inputMode="decimal" />
      </label>
      <label className="text-sm">
        Left CYL <span className="block text-xs text-[var(--muted-foreground)]">Cylinder power</span>
        <Input value={value.leftCyl ?? ""} onChange={(event) => update("leftCyl", event.target.value)} placeholder="-0.50" inputMode="decimal" />
      </label>
      <label className="text-sm">
        Left Axis <span className="block text-xs text-[var(--muted-foreground)]">0 to 180</span>
        <Input value={value.leftAxis ?? ""} onChange={(event) => update("leftAxis", event.target.value ? Number(event.target.value) : undefined)} inputMode="numeric" />
      </label>
      <label className="text-sm sm:col-span-3">
        PD <span className="text-xs text-[var(--muted-foreground)]">Optional pupillary distance</span>
        <Input value={value.pd ?? ""} onChange={(event) => update("pd", event.target.value)} placeholder="62" inputMode="decimal" />
      </label>
    </div>
  );
}
