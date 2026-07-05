interface BackgroundProps {
  variant?: "splash" | "login";
}

function Particle({ delay, left, size }: { delay: number; left: string; size: number }) {
  return (
    <div
      className="absolute rounded-full bg-df-blue-glow/20"
      style={{
        width: size,
        height: size,
        left,
        bottom: "-10px",
        animation: `particle-drift ${8 + delay}s linear infinite`,
        animationDelay: `${delay}s`,
      }}
    />
  );
}

export default function Background({ variant = "splash" }: BackgroundProps) {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      {/* Gradiente base */}
      <div className="absolute inset-0 bg-gradient-to-br from-df-navy via-df-navy-light to-df-blue" />

      {/* Orbs de luz */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-df-blue-bright/8 blur-[100px] animate-pulse-glow" />
      <div className="absolute bottom-[-15%] right-[-10%] w-[50%] h-[50%] rounded-full bg-df-curtain/10 blur-[80px] animate-pulse-glow delay-300" />
      <div className="absolute top-[40%] right-[20%] w-[30%] h-[30%] rounded-full bg-df-blue-glow/5 blur-[60px] animate-pulse-glow delay-500" />

      {/* Grid sutil */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(192, 200, 212, 0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(192, 200, 212, 0.5) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Linhas diagonais decorativas */}
      <div className="absolute inset-0 overflow-hidden opacity-[0.04]">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute h-px bg-gradient-to-r from-transparent via-df-silver to-transparent"
            style={{
              top: `${15 + i * 15}%`,
              left: "-10%",
              right: "-10%",
              transform: `rotate(${-15 + i * 6}deg)`,
            }}
          />
        ))}
      </div>

      {/* Partículas flutuantes (splash) */}
      {variant === "splash" && (
        <>
          <Particle delay={0} left="10%" size={3} />
          <Particle delay={2} left="25%" size={2} />
          <Particle delay={4} left="45%" size={4} />
          <Particle delay={1} left="60%" size={2} />
          <Particle delay={3} left="75%" size={3} />
          <Particle delay={5} left="90%" size={2} />
        </>
      )}

      {/* Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(10,22,40,0.4)_100%)]" />
    </div>
  );
}
