import { BRAND } from "../config/brand";

type LogoVariant = "sidebar" | "login" | "splash";
type LogoMode = "lockup" | "icon";

interface LogoProps {
  className?: string;
  variant?: LogoVariant;
  mode?: LogoMode;
  animated?: boolean;
}

const sizeMap: Record<LogoVariant, string> = {
  sidebar: "h-[62px] w-[62px] object-cover object-top rounded-xl",
  login: "max-h-32 sm:max-h-36 w-auto max-w-[340px] object-contain",
  splash: "max-h-44 sm:max-h-52 md:max-h-60 w-auto max-w-[400px] object-contain",
};

export default function Logo({
  className = "",
  variant = "login",
  mode = "lockup",
  animated = false,
}: LogoProps) {
  const resolvedMode: LogoMode = variant === "sidebar" ? "icon" : mode;
  const src = resolvedMode === "icon" ? BRAND.icon : BRAND.logo;

  return (
    <div
      className={`flex flex-col items-center ${className} ${
        animated ? "animate-scale-in" : ""
      }`}
    >
      <div className={`relative shrink-0 ${animated ? "animate-float" : ""}`}>
        {animated && (
          <div className="absolute inset-0 rounded-full bg-df-blue-glow/20 blur-2xl scale-110 animate-pulse-glow" />
        )}
        <img
          src={src}
          alt={BRAND.name}
          className={`relative object-contain object-center drop-shadow-2xl ${sizeMap[variant]}`}
          draggable={false}
        />
      </div>
    </div>
  );
}
