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
    default: "bg-slate-800 text-slate-200 border-slate-700/80",
    success: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    warning: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    destructive: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    info: "bg-blue-500/15 text-blue-300 border-blue-500/30",
    wine: "bg-[#4A1525]/40 text-rose-200 border-rose-500/30",
    outline: "bg-transparent text-slate-300 border-slate-700 hover:border-slate-500",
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
