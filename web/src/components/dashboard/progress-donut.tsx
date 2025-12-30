interface ProgressDonutProps {
  value: number;
  label: string;
  size?: number;
}

export function ProgressDonut({ value, label, size = 120 }: ProgressDonutProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className="relative flex items-center justify-center rounded-full"
        style={{
          width: size,
          height: size,
          background: `conic-gradient(var(--primary) ${clamped * 3.6}deg, var(--muted) 0deg)`,
        }}
      >
        <div className="absolute h-[70%] w-[70%] rounded-full bg-white text-center">
          <span className="block pt-6 text-2xl font-semibold">{clamped}%</span>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}
