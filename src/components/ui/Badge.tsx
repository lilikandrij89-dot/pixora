import React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "destructive" | "info" | "outline" | "wine";
  size?: "sm" | "md";
  dot?: boolean;
}

export function Badge({
  className = "",
  variant = "default",
  size = "md",
  dot = false,
  children,
  ...props
}: BadgeProps) {
  const variants = {
    default: "bg-[#F3EDE8] text-[#2D141C] border-[#E8DCD5]",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    warning: "bg-amber-50 text-amber-700 border-amber-200",
    destructive: "bg-rose-50 text-rose-700 border-rose-200",
    info: "bg-blue-50 text-blue-700 border-blue-200",
    wine: "bg-[#5C1D2E]/10 text-[#5C1D2E] border-[#5C1D2E]/25",
    outline: "bg-transparent text-[#5C4E55] border-[#E8DCD5] hover:border-[#5C1D2E]",
  };

  const dotColors = {
    default: "bg-slate-400",
    success: "bg-emerald-400 animate-pulse",
    warning: "bg-amber-400",
    destructive: "bg-rose-400",
    info: "bg-blue-400",
    wine: "bg-rose-400",
    outline: "bg-slate-300",
  };

  const sizes = {
    sm: "px-2 py-0.5 text-[11px]",
    md: "px-2.5 py-1 text-xs",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border transition-colors select-none ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColors[variant]}`} />}
      {children}
    </span>
  );
}
