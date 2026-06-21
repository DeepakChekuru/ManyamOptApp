"use client";

import type { PrescriptionInputMethod, PrescriptionValues } from "@/lib/types/order";
import { EyeFields } from "@/components/optical/eye-fields";
import { PrescriptionUpload } from "@/components/optical/prescription-upload";

const options: Array<{ value: PrescriptionInputMethod; label: string; helper: string }> = [
  { value: "none", label: "No prescription required", helper: "Use this for frames or non-prescription items." },
  { value: "manual", label: "Enter prescription manually", helper: "Enter values exactly as supplied by the customer or prescription document." },
  { value: "image_upload", label: "Upload prescription", helper: "Attach a photo or scan of the prescription." },
  { value: "provide_later", label: "Provide prescription later", helper: "The store team will collect details before fulfilment." },
  { value: "eye_test_appointment", label: "Book an eye test", helper: "Add the product now and schedule an appointment." }
];

export function PrescriptionForm({
  value,
  onChange
}: {
  value: PrescriptionValues;
  onChange: (value: PrescriptionValues) => void;
}) {
  return (
    <section className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-4">
      <h2 className="font-semibold">Prescription option</h2>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">
        This form only collects information supplied by the customer. It does not interpret, diagnose or validate medical suitability.
      </p>
      <div className="mt-4 grid gap-2">
        {options.map((option) => (
          <label key={option.value} className="flex gap-3 rounded-md border border-[var(--border)] p-3 text-sm">
            <input
              type="radio"
              name="prescription-mode"
              value={option.value}
              checked={value.inputMethod === option.value}
              onChange={() => onChange({ inputMethod: option.value })}
            />
            <span>
              <span className="block font-medium">{option.label}</span>
              <span className="block text-xs text-[var(--muted-foreground)]">{option.helper}</span>
            </span>
          </label>
        ))}
      </div>
      {value.inputMethod === "manual" ? <div className="mt-4"><EyeFields value={value} onChange={onChange} /></div> : null}
      {value.inputMethod === "image_upload" ? (
        <div className="mt-4">
          <PrescriptionUpload onStoragePath={(path) => onChange({ ...value, prescriptionStoragePath: path })} />
          {value.prescriptionStoragePath ? <p className="mt-2 text-xs text-[var(--primary)]">Selected for private upload.</p> : null}
        </div>
      ) : null}
    </section>
  );
}
