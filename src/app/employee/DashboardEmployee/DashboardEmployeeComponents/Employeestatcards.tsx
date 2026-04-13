import { useEffect, useRef, useState } from "react";

export type EmployeeStats = {
  subcastodayCount: number;
  totalSubcases: number;
  departmentCount: number;
  thisWeekCount: number;
};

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

function StatCard({ label, value, sub, bg }: { label: string; value: number; sub: string; bg: string }) {
  const animated = useCountUp(value);
  return (
    <div
      className="rounded-2xl p-5 flex flex-col relative overflow-hidden cursor-default"
      style={{ background: bg, boxShadow: "0 2px 12px rgba(0,0,0,0.10)" }}
    >
      <div className="absolute -right-5 -bottom-5 w-24 h-24 rounded-full bg-white/10 pointer-events-none" />
      <p className="text-xs font-bold tracking-wide text-white/80 leading-tight">{label}</p>
      <p className="text-4xl sm:text-5xl font-black text-white leading-none mt-2">{animated}</p>
      <p className="text-xs text-white/55 font-semibold mt-2">{sub}</p>
    </div>
  );
}

export function EmployeeStatCards({ stats }: { stats: EmployeeStats }) {
  return (
    <div className="grid grid-cols-2 gap-3 h-full">
      <StatCard label="Subcases Today" value={stats.subcastodayCount} sub="Today" bg="linear-gradient(135deg,#1a3a6b,#1F427A)" />
      <StatCard label="This Week" value={stats.thisWeekCount} sub="This Week" bg="linear-gradient(135deg,#3e8a65,#579B7A)" />
      <StatCard label="Total Subcases" value={stats.totalSubcases} sub="All Time" bg="linear-gradient(135deg,#7a9490,#8fa6a0)" />
      <StatCard label="Departments" value={stats.departmentCount} sub="Assigned" bg="linear-gradient(135deg,#6d28d9,#7c3aed)" />
    </div>
  );
}