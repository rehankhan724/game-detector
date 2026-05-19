import React from "react";

export default function PremiumBadge({
  isPremium = false,
  size = "sm",
  showText = true,
}) {
  if (!isPremium) return null;

  const sizeClasses = {
    xs: "text-xs",
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
  };

  const iconSize = {
    xs: "w-3 h-3",
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
  };

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 bg-yellow-500/10 border border-yellow-500/30 rounded-full ${sizeClasses[size]}`}
    >
      <span className={`text-lg ${iconSize[size]} leading-none`}>👑</span>
      {showText && (
        <span className="font-semibold text-yellow-400">Premium</span>
      )}
    </div>
  );
}
