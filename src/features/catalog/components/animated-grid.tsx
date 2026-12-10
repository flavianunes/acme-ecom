"use client";

import { useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import styles from "./product-grid.module.css";

type Animate = "none" | "all" | "new";

type AnimatedGridProps = {
  /** Changes with filter, sort or search: the list re-mounts and animates. */
  listKey: string;
  page: number;
  className?: string;
  children: ReactNode;
};

export function AnimatedGrid({ listKey, page, className, children }: AnimatedGridProps) {
  const [previous, setPrevious] = useState({ listKey, page });
  const [animate, setAnimate] = useState<Animate>("none");

  // Adjusted during render (React's pattern for state derived from props).
  if (previous.listKey !== listKey || previous.page !== page) {
    setPrevious({ listKey, page });
    setAnimate(
      previous.listKey !== listKey ? "all" : page > previous.page ? "new" : "none",
    );
  }

  return (
    <ul key={listKey} data-animate={animate} className={cn(styles.grid, className)}>
      {children}
    </ul>
  );
}
