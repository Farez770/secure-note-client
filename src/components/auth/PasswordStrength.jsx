// PasswordStrength: four-bar strength hint that updates as the user types.
import { getPasswordStrength } from "@/lib/validation";
import { cn } from "@/utils/cn";

const levels = [
  { label: "Too weak", color: "bg-rose-500", text: "text-rose-700" },
  { label: "Weak", color: "bg-orange-500", text: "text-orange-700" },
  { label: "Fair", color: "bg-amber-500", text: "text-amber-700" },
  { label: "Good", color: "bg-lime-600", text: "text-lime-700" },
  { label: "Strong", color: "bg-brand", text: "text-brand" },
];

export default function PasswordStrength({ password }) {
  if (!password) {
    return null;
  }

  const score = getPasswordStrength(password);
  const level = levels[score];

  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1" aria-hidden="true">
        {[0, 1, 2, 3].map((index) => (
          <span
            key={index}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors",
              index < score ? level.color : "bg-border",
            )}
          />
        ))}
      </div>
      <p className={cn("mt-1.5 text-sm font-medium", level.text)}>
        Password strength: {level.label}
      </p>
    </div>
  );
}
