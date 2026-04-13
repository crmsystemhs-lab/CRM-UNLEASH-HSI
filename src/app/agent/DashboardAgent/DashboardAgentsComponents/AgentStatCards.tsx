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

function PriorityTodayCard({ count }: { count: number }) {
  const animated = useCountUp(count);
  return (
    <div
      className="rounded-2xl p-4 sm:p-5 flex flex-col relative overflow-hidden cursor-default bg-linear-to-br from-[#1a3a6b] to-[#1F427A]"
      style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.10)" }}
    >
      <div className="absolute -right-5 -bottom-5 w-24 h-24 rounded-full bg-white/10 pointer-events-none" />
      <p className="text-xs font-bold tracking-wide text-white/80 leading-tight">Priority Today</p>
      <p className="text-4xl sm:text-5xl font-black text-white leading-none mt-2">{animated}</p>
      <p className="text-xs text-white/55 font-semibold mt-2">Today</p>
    </div>
  );
}

function SLACard({ value }: { value: number }) {
  const animated = useCountUp(value);
  return (
    <div
      className="rounded-2xl p-4 sm:p-5 flex flex-col relative overflow-hidden cursor-default bg-linear-to-br from-[#c0392b] to-[#e74c3c] dark:from-[#922b21] dark:to-[#7b241c]"
      style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.10)" }}
    >
      <div className="absolute -right-5 -bottom-5 w-24 h-24 rounded-full bg-white/10 pointer-events-none" />
      <p className="text-xs font-bold tracking-wide text-white/80 leading-tight">SLA at Risk</p>
      <p className="text-4xl sm:text-5xl font-black text-white leading-none mt-2">{animated}</p>
      <p className="text-xs text-white/55 font-semibold mt-2">Today</p>
    </div>
  );
}

function formatTime(min: number) {
  if (!min || min <= 0) return null;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function LastResolvedCard({ value }: { value: number }) {
  const formatted = formatTime(value);
  const fontSize = formatted ? "text-xl" : "text-4xl sm:text-5xl";
  return (
    <div
      className="rounded-2xl p-4 sm:p-5 flex flex-col relative overflow-hidden cursor-default"
      style={{ background: "linear-gradient(135deg,#3e8a65,#579B7A)", boxShadow: "0 2px 12px rgba(0,0,0,0.10)" }}
    >
      <div className="absolute -right-5 -bottom-5 w-24 h-24 rounded-full bg-white/10 pointer-events-none" />
      <p className="text-xs font-bold tracking-wide text-white/80 leading-tight">Last Resolved Time</p>
      <p className={`${fontSize} font-black text-white leading-none mt-2`}>
        {formatted ?? "0"}
      </p>
      <p className="text-xs text-white/55 font-semibold mt-2">Today</p>
    </div>
  );
}

function ResolvedCard({ value }: { value: number }) {
  const animated = useCountUp(value);
  return (
    <div
      className="rounded-2xl p-4 sm:p-5 flex flex-col relative overflow-hidden cursor-default"
      style={{ background: "linear-gradient(135deg,#7a9490,#8fa6a0)", boxShadow: "0 2px 12px rgba(0,0,0,0.10)" }}
    >
      <div className="absolute -right-5 -bottom-5 w-24 h-24 rounded-full bg-white/10 pointer-events-none" />
      <p className="text-xs font-bold tracking-wide text-white/80 leading-tight">Resolved</p>
      <p className="text-4xl sm:text-5xl font-black text-white leading-none mt-2">{animated}</p>
      <p className="text-xs text-white/55 font-semibold mt-2">All Time</p>
    </div>
  );
}

export function AgentStatCards({
  stats,
}: {
  stats: {
    priorityToday: { subject: string; SLA_due: string; case_id: string }[];
    lastResolvedTime: number;
    slaAtRisk: number;
    resolved: number;
  };
}) {
  return (
    <div className="grid grid-cols-2 gap-3 h-full">
      <PriorityTodayCard count={stats.priorityToday.length} />
      <LastResolvedCard value={stats.lastResolvedTime} />
      <SLACard value={stats.slaAtRisk} />
      <ResolvedCard value={stats.resolved} />
    </div>
  );
}