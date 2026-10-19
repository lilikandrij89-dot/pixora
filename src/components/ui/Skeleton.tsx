import React from "react";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  aspectRatio?: string;
}

export function Skeleton({
  className = "",
  aspectRatio,
  style,
  ...props
}: SkeletonProps) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-slate-200/80 ${className}`}
      style={{
        aspectRatio: aspectRatio,
        ...style,
      }}
      {...props}
    />
  );
}
