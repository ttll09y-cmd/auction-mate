import { formatShort } from "@/lib/format";

export function Price({ won, className = "" }: { won: number; className?: string }) {
  const { value, unit } = formatShort(won);
  return (
    <span className={`num ${className}`}>
      {value}
      <span className="ml-0.5 text-[0.65em] font-medium">{unit}</span>
    </span>
  );
}
