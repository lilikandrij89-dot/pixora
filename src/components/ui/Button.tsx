import React, { forwardRef } from "react";
import { Loader2 } from "lucide-react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "wine" | "secondary" | "outline" | "ghost" | "destructive" | "accent";
  size?: "sm" | "md" | "lg" | "icon";
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className = "",
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      leftIcon,
      rightIcon,
      fullWidth = false,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-all duration-200 cursor-pointer select-none rounded-xl active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#5C1D2E] focus-visible:ring-offset-[#FAF8F5]";

    const variants = {
      primary:
        "bg-gradient-to-r from-[#5C1D2E] via-[#6B1D35] to-[#7A273D] hover:from-[#6B1D35] hover:to-[#8B2644] text-white shadow-md shadow-[#5C1D2E]/25 hover:shadow-lg hover:shadow-[#5C1D2E]/35 border border-[#5C1D2E]/30 active:shadow-none",
      wine:
        "bg-[#5C1D2E] hover:bg-[#6B1D35] text-white shadow-md shadow-[#5C1D2E]/20 hover:shadow-lg active:shadow-none border border-[#5C1D2E]/30",
      accent:
        "bg-gradient-to-r from-[#D48B80] to-[#C25E6B] hover:from-[#E8A598] hover:to-[#D48B80] text-white font-semibold shadow-md shadow-[#D48B80]/25",
      secondary:
        "bg-white hover:bg-[#F5EFEB] text-[#2D141C] border border-[#E8DCD5] shadow-xs hover:border-[#D8C7C0]",
      outline:
        "bg-white/70 border border-[#D8C7C0] hover:border-[#5C1D2E] text-[#2D141C] hover:text-[#5C1D2E] hover:bg-[#5C1D2E]/5 shadow-xs",
      ghost:
        "bg-transparent hover:bg-[#F3EDE8] text-[#5C4E55] hover:text-[#1C1317]",
      destructive:
        "bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 hover:border-red-300",
    };

    const sizes = {
      sm: "h-9 px-3 text-xs gap-1.5",
      md: "min-h-[44px] h-11 px-4 text-sm gap-2",
      lg: "min-h-[48px] h-12 px-6 text-base gap-2.5",
      icon: "min-h-[44px] min-w-[44px] h-11 w-11 p-0",
    };

    const widthStyle = fullWidth ? "w-full" : "";

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${widthStyle} ${className}`}
        {...props}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
        {!loading && leftIcon && <span className="shrink-0">{leftIcon}</span>}
        {children}
        {!loading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = "Button";
