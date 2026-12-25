"use client";
import { useEffect, useState } from "react";

let visited = false;

/** Short transition between pages. The first page of a visit is left alone so nothing delays it. */
export default function Template({ children }: { children: React.ReactNode }) {
  const [enter] = useState(() => visited);
  useEffect(() => { visited = true; }, []);
  return <div className={enter ? "page-in" : undefined}>{children}</div>;
}