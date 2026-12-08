"use client";

import React from "react";

interface MagneticButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  wipeVariant?: "volt" | "ink" | "none";
}

export function MagneticButton({
  children,
  className = "",
  wipeVariant = "none",
  onClick,
  type = "button",
  ...props
}: MagneticButtonProps) {
  const wipeLayer =
    wipeVariant === "volt"
      ? "before:absolute before:inset-0 before:origin-left before:scale-x-0 before:bg-[#D4FF3F] before:transition-transform before:duration-300 before:ease-[cubic-bezier(0.22,1,0.36,1)] hover:before:scale-x-100 hover:text-[#0B0B0C]"
      : wipeVariant === "ink"
      ? "before:absolute before:inset-0 before:origin-left before:scale-x-0 before:bg-[#e5ff7a] before:transition-transform before:duration-300 before:ease-[cubic-bezier(0.22,1,0.36,1)] hover:before:scale-x-100"
      : "";

  return (
    <button
      type={type}
      onClick={onClick}
      className={`group relative cursor-pointer overflow-hidden transition-all duration-200 ease-out hover:-translate-y-0.5 [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:translate-x-1 ${wipeLayer} ${className}`}
      {...props}
    >
      <span className="relative z-10 inline-flex items-center gap-[var(--space-8)]">
        {children}
      </span>
    </button>
  );
}
