"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { StatItem } from "@/types/home";

const DURATION_MS = 2800;

function parseStatValue(value: string): { target: number; suffix: string } {
  const match = value.match(/^(\d+)(.*)$/);
  if (!match) return { target: 0, suffix: value };
  return { target: Number(match[1]), suffix: match[2] ?? "" };
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function StatCounterValue({ value, active }: { value: string; active: boolean }) {
  const { target, suffix } = parseStatValue(value);
  const [display, setDisplay] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    if (!active || startedRef.current) return;
    startedRef.current = true;

    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / DURATION_MS);
      setDisplay(Math.round(easeOutCubic(progress) * target));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, target]);

  return (
    <span className="relative inline-block tabular-nums">
      {/* Reserve final width so counting from 0 doesn't shift layout */}
      <span className="invisible" aria-hidden>
        {value}
      </span>
      <span className="absolute inset-0">
        {display}
        {suffix}
      </span>
    </span>
  );
}

export default function StatsCounterGrid({ stats }: { stats: StatItem[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={rootRef}
      className="grid grid-cols-1 gap-8 rounded-2xl border-[3px] border-secondary-700 bg-white p-8 shadow-[0px_1px_2px_rgba(0,0,0,0.3),0px_2px_6px_2px_rgba(0,0,0,0.15)] sm:grid-cols-2 sm:p-10 lg:grid-cols-4 lg:gap-10"
    >
      {stats.map((stat) => (
        <div key={stat.id} className="flex gap-4">
          {stat.variant === "outline" ? (
            <Image
              src={stat.icon}
              alt=""
              width={64}
              height={64}
              className="size-14 shrink-0 sm:size-16"
            />
          ) : (
            <span className="brand-gradient flex size-14 shrink-0 items-center justify-center rounded-xl p-2 sm:size-16">
              <Image
                src={stat.icon}
                alt=""
                width={40}
                height={40}
                className="size-full object-contain"
              />
            </span>
          )}
          <div>
            <p className="font-heading text-3xl font-bold text-primary-700 sm:text-4xl">
              <StatCounterValue value={stat.value} active={active} />
            </p>
            <p className="font-heading text-base font-bold text-gray-700 sm:text-xl leading-6">
              {stat.label}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
