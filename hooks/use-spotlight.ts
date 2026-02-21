"use client";

import { useCallback } from "react";

export function useSpotlight() {
  const onMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty(
      "--spotlight-x",
      `${e.clientX - rect.left}px`
    );
    e.currentTarget.style.setProperty(
      "--spotlight-y",
      `${e.clientY - rect.top}px`
    );
  }, []);

  return { onMouseMove };
}
