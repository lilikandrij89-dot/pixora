import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glass?: boolean;
  hoverable?: boolean;
}

export function Card({
  className = "",
  glass = false,
  hoverable = false,
  children,
  ...props
}: CardProps) {
  const baseStyle = "rounded-2xl transition-all duration-300 border";
  const appearanceStyle = glass
    ? "glass-card shadow-xl shadow-black/40"
    : "bg-slate-900/90 border-slate-800/80 text-slate-100 shadow-xl shadow-black/40";
  const hoverStyle = hoverable
    ? "hover:shadow-2xl hover:border-slate-700 hover:-translate-y-1 hover:shadow-black/60 cursor-pointer"
    : "";

  return (
    <div
      className={`${baseStyle} ${appearanceStyle} ${hoverStyle} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`p-6 pb-3 flex flex-col gap-1.5 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={`text-lg font-semibold text-white tracking-tight ${className}`}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={`text-sm text-slate-400 leading-relaxed ${className}`} {...props}>
      {children}
    </p>
  );
}

export function CardContent({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`p-6 pt-3 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`p-6 pt-0 flex items-center justify-between border-t border-slate-800/80 mt-4 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
