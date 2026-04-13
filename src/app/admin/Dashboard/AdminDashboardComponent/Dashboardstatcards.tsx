import { useEffect, useRef, useState } from "react";

function useCountUp(target: number, duration = 900) {
  const [count, setCount] = useState(0);
  const raf = useRef<number | null>(null);
  useEffect(() => {
    const start = performance.now();
    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) raf.current = requestAnimationFrame(animate);
    };
    raf.current = requestAnimationFrame(animate);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [target, duration]);
  return count;
}

function ColorCard({ label, value, sub, bg }: { label: string; value: number; sub: string; bg: string }) {
  const animated = useCountUp(value);
  return (
    <div
      className="flex-1 rounded-2xl p-4 sm:p-5 flex flex-col justify-between relative overflow-hidden cursor-default"
      style={{ background: bg, boxShadow: "0 2px 12px rgba(0,0,0,0.10)" }}
    >
      <div className="absolute -right-5 -bottom-5 w-24 h-24 rounded-full bg-white/10 pointer-events-none" />
      <p className="text-xs font-bold tracking-wide text-white/80 leading-tight">{label}</p>
      <div>
        <p className="text-4xl sm:text-5xl font-black text-white leading-none mt-2">{animated}</p>
        <p className="text-xs text-white/55 font-semibold mt-2">{sub}</p>
      </div>
    </div>
  );
}

function SLACard({ value }: { value: number }) {
  const animated = useCountUp(value);
  return (
    <div
      className="flex-1 rounded-2xl p-4 sm:p-5 flex flex-col justify-between relative overflow-hidden cursor-default bg-gradient-to-br from-[#c0392b] to-[#e74c3c] dark:from-[#922b21] dark:to-[#7b241c]"
      style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.10)" }}
    >
      <div className="absolute -right-5 -bottom-5 w-24 h-24 rounded-full bg-white/10 pointer-events-none" />
      <p className="text-xs font-bold tracking-wide text-white/80 leading-tight">Past Dues</p>
      <div>
        <p className="text-4xl sm:text-5xl font-black text-white leading-none mt-2">{animated}</p>
        <p className="text-xs text-white/55 font-semibold mt-2">Today</p>
      </div>
    </div>
  );
}

export function DashboardStatCards({
  stats,
}: {
  stats: { totalCases: number; slaBreaches: number; openCases: number; resolvedThisWeek: number };
}) {
  return (
    <div className="h-full grid grid-cols-2 gap-3">
      <ColorCard label="Total Cases"              value={stats.totalCases}       sub="Today" bg="linear-gradient(135deg,#1a3a6b,#1F427A)" />
      <SLACard value={stats.slaBreaches} />
      <ColorCard label="Open Cases"               value={stats.openCases}        sub="Today" bg="linear-gradient(135deg,#3e8a65,#579B7A)" />
      <ColorCard label="Cases Resolved This Week" value={stats.resolvedThisWeek} sub="Today" bg="linear-gradient(135deg,#7a9490,#8fa6a0)" />
    </div>
  );
}