import { useEffect, useState } from "react";
import Background from "./Background";
import Logo from "./Logo";

interface SplashScreenProps {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const duration = 3200;
    const interval = 30;
    const step = 100 / (duration / interval);

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + step;
        if (next >= 100) {
          clearInterval(timer);
          return 100;
        }
        return next;
      });
    }, interval);

    const completeTimer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(onComplete, 600);
    }, duration + 400);

    return () => {
      clearInterval(timer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div
      className={`relative min-h-screen flex flex-col items-center justify-center transition-opacity duration-[600ms] ${
        fadeOut ? "opacity-0" : "opacity-100"
      }`}
    >
      <Background variant="splash" />

      <div className="relative z-10 flex flex-col items-center px-6 w-full max-w-md">
        {/* Logo com animação de entrada */}
        <div className="opacity-0-start animate-scale-in">
          <Logo variant="splash" mode="lockup" animated />
        </div>

        {/* Tagline */}
        <p className="opacity-0-start animate-fade-in-up delay-500 mt-8 text-df-silver/60 text-sm sm:text-base text-center tracking-wide font-light">
          Consulta de preços e controle de estoque
        </p>

        {/* Barra de carregamento */}
        <div className="opacity-0-start animate-fade-in-up delay-700 w-full mt-12 sm:mt-16">
          <div className="relative h-1 w-full rounded-full bg-df-navy/80 overflow-hidden border border-df-silver/10">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-df-curtain via-df-blue-glow to-df-curtain-light animate-loading-bar"
              style={{ width: `${progress}%` }}
            />
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-transparent via-white/30 to-transparent"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex justify-between items-center mt-3">
            <span className="text-df-silver/40 text-xs tracking-widest uppercase">
              Carregando
            </span>
            <span className="text-df-silver/60 text-xs font-mono tabular-nums">
              {Math.round(progress)}%
            </span>
          </div>
        </div>

        {/* Indicador de pontos animados */}
        <div className="opacity-0-start animate-fade-in delay-800 flex gap-1.5 mt-6">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-df-blue-glow/60"
              style={{
                animation: "pulse-glow 1.5s ease-in-out infinite",
                animationDelay: `${i * 0.3}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="opacity-0-start animate-fade-in delay-800 absolute bottom-8 text-df-silver/30 text-xs tracking-widest">
        v1.0.0
      </div>
    </div>
  );
}
