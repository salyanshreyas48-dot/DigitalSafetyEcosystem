import { useEffect, useRef } from "react";

export default function AegisInteractiveVisual() {
  const sceneRef = useRef(null);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const onMove = (event) => {
      const rect = scene.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;

      scene.style.setProperty("--pointer-x", `${(x - 0.5) * 2}`);
      scene.style.setProperty("--pointer-y", `${(y - 0.5) * 2}`);
    };

    const onLeave = () => {
      scene.style.setProperty("--pointer-x", "0");
      scene.style.setProperty("--pointer-y", "0");
    };

    scene.addEventListener("pointermove", onMove);
    scene.addEventListener("pointerleave", onLeave);

    return () => {
      scene.removeEventListener("pointermove", onMove);
      scene.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className="aegis-world" ref={sceneRef} aria-hidden="true">
      <div className="aegis-world-glow aegis-world-glow-one" />
      <div className="aegis-world-glow aegis-world-glow-two" />

      <div className="aegis-orb">
        <div className="aegis-orb-inner" />
        <div className="aegis-orb-highlight" />
        <div className="aegis-orb-ring aegis-orb-ring-one" />
        <div className="aegis-orb-ring aegis-orb-ring-two" />
      </div>

      <svg
        className="aegis-ribbons"
        viewBox="0 0 1600 1000"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="ribbonBlue" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1677ff" stopOpacity="0.04" />
            <stop offset="0.36" stopColor="#35baff" stopOpacity="0.95" />
            <stop offset="0.67" stopColor="#647aff" stopOpacity="0.72" />
            <stop offset="1" stopColor="#a855f7" stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="ribbonViolet" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#315bff" stopOpacity="0.05" />
            <stop offset="0.48" stopColor="#7c68ff" stopOpacity="0.9" />
            <stop offset="0.76" stopColor="#d28aff" stopOpacity="0.8" />
            <stop offset="1" stopColor="#3b82f6" stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id="ribbonCyan" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#38bdf8" stopOpacity="0.04" />
            <stop offset="0.48" stopColor="#38bdf8" stopOpacity="0.95" />
            <stop offset="1" stopColor="#818cf8" stopOpacity="0.08" />
          </linearGradient>
          <filter id="ribbonGlow" x="-40%" y="-100%" width="180%" height="300%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>

        <g className="ribbon-layer ribbon-layer-back" fill="none">
          <path
            d="M-160 410 C180 230 310 300 540 455 S930 650 1160 410 S1450 180 1760 310"
            stroke="url(#ribbonViolet)" strokeWidth="30" opacity=".24"
            filter="url(#ribbonGlow)"
          />
          <path
            d="M-160 410 C180 230 310 300 540 455 S930 650 1160 410 S1450 180 1760 310"
            stroke="url(#ribbonViolet)" strokeWidth="2.5" opacity=".8"
          />
          <path
            d="M-120 680 C180 540 350 520 570 620 S980 780 1220 620 S1510 500 1740 570"
            stroke="url(#ribbonBlue)" strokeWidth="22" opacity=".2"
            filter="url(#ribbonGlow)"
          />
        </g>

        <g className="ribbon-layer ribbon-layer-front" fill="none">
          <path
            d="M-180 540 C130 720 300 800 520 650 S850 290 1090 410 S1430 770 1770 510"
            stroke="url(#ribbonBlue)" strokeWidth="34" opacity=".22"
            filter="url(#ribbonGlow)"
          />
          <path
            d="M-180 540 C130 720 300 800 520 650 S850 290 1090 410 S1430 770 1770 510"
            stroke="url(#ribbonBlue)" strokeWidth="2.6" opacity=".92"
          />
          <path
            d="M-160 250 C150 430 330 440 550 350 S930 130 1130 260 S1470 500 1760 340"
            stroke="url(#ribbonCyan)" strokeWidth="2" opacity=".72"
          />
          <path
            d="M-140 790 C180 680 340 700 590 790 S980 920 1210 800 S1510 690 1740 760"
            stroke="url(#ribbonViolet)" strokeWidth="2" opacity=".75"
          />
        </g>

        <g className="ribbon-fine-lines" fill="none">
          <path d="M-100 465 C210 300 350 380 580 510 S980 690 1190 455 S1480 240 1700 360" />
          <path d="M-100 590 C200 760 370 760 590 620 S900 360 1130 480 S1450 760 1700 580" />
          <path d="M-100 320 C200 470 380 470 600 370 S940 180 1150 300 S1460 510 1700 390" />
        </g>
      </svg>

      <div className="aegis-floor">
        <div className="aegis-floor-reflection" />
      </div>

      <div className="aegis-particles">
        {Array.from({ length: 34 }, (_, index) => (
          <span key={index} style={{ "--i": index }} />
        ))}
      </div>
    </div>
  );
}
