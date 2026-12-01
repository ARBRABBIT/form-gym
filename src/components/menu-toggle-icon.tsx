"use client";

import { useEffect, useState } from "react";
import { Menu } from "./icons";

/** Morph the existing Hugeicons hamburger without replacing its SVG paths. */
export default function MenuToggleIcon({ open, size = 24 }: { open: boolean; size?: number }) {
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    // Also gives the portalled close control a closed frame before its entrance.
    const frame = requestAnimationFrame(() => setExpanded(open));
    return () => cancelAnimationFrame(frame);
  }, [open]);
  return <Menu size={size} className="trainer-menu-morph" data-open={expanded} />;
}
