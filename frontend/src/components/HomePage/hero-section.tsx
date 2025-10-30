import React, { useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Header } from "./header"
// Replaced next/link with standard anchors to avoid Next.js runtime in Vite

function StarCanvas() {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.max(1, window.devicePixelRatio || 1);
    let width = canvas.clientWidth;
    let height = canvas.clientHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.scale(dpr, dpr);

    // Number of stars scales with area but capped for performance
    const numStars = Math.min(80, Math.max(20, Math.floor((width * height) / 20000)));
    const stars = new Array(numStars).fill(0).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.2 + 0.3,
      a: Math.random(),
      va: (Math.random() * 0.02 + 0.005) * (Math.random() < 0.5 ? 1 : -1),
      vx: (Math.random() - 0.5) * 0.03,
      vy: (Math.random() - 0.5) * 0.01,
    }));

    let last = performance.now();

    function render(now: number) {
      const dt = Math.min(50, now - last);
      last = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        // twinkle
        s.a += s.va * (dt / 16);
        if (s.a > 1) { s.a = 1; s.va = -Math.abs(s.va); }
        if (s.a < 0) { s.a = 0; s.va = Math.abs(s.va); }

        // subtle drift
        s.x += s.vx * (dt / 16);
        s.y += s.vy * (dt / 16);

        // wrap
        if (s.x < -2) s.x = width + 2;
        if (s.x > width + 2) s.x = -2;
        if (s.y < -2) s.y = height + 2;
        if (s.y > height + 2) s.y = -2;

        // draw
        ctx.beginPath();
        ctx.globalAlpha = 0.85 * s.a; // base alpha
        // small glow using shadow properties (cheap)
        ctx.fillStyle = "#fff";
        ctx.shadowColor = "rgba(255,255,255,0.6)";
        ctx.shadowBlur = Math.min(6, 2 + s.r);
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;

      animRef.current = requestAnimationFrame(render);
    }

    animRef.current = requestAnimationFrame(render);

    // handle resize efficiently
    let resizeTimeout: number | undefined;
    function onResize() {
      // throttle resize handling
      if (resizeTimeout) window.clearTimeout(resizeTimeout);
      resizeTimeout = window.setTimeout(() => {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.scale(dpr, dpr);
      }, 150);
    }
    window.addEventListener("resize", onResize);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", onResize);
      if (resizeTimeout) window.clearTimeout(resizeTimeout);
    };
  }, []);

  return (
    <canvas 
      ref={ref} 
      className="absolute inset-0 z-0 pointer-events-none w-full h-full"
      style={{ width: "100%", height: "100%" }}
    />
  );
}

export function HeroSection() {
  return (
    <section
      className="flex flex-col items-center text-center relative mx-auto rounded-2xl overflow-hidden my-6 py-0 px-4
         w-full h-[400px] md:w-[1220px] md:h-[600px] lg:h-[810px] md:px-0"
    >
      {/* SVG Background (desktop) */}
      <div className="absolute inset-0 z-0 hidden sm:block">
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 1220 810"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
        >
          <g clipPath="url(#clip0_186_1134)">
            <mask
              id="mask0_186_1134"
              style={{ maskType: "alpha" }}
              maskUnits="userSpaceOnUse"
              x="10"
              y="-1"
              width="1200"
              height="812"
            >
              <rect x="10" y="-0.84668" width="1200" height="811.693" fill="url(#paint0_linear_186_1134)" />
            </mask>
            <g mask="url(#mask0_186_1134)">
              {/* Grid Rectangles */}
              {[...Array(35)].map((_, i) => (
                <React.Fragment key={`row1-${i}`}>
                  <rect
                    x={-20.0891 + i * 36}
                    y="9.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="45.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="81.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="117.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="153.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="189.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="225.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="261.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="297.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="333.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="369.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="405.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="441.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="477.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="513.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="549.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="585.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="621.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="657.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="693.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="729.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={-20.0891 + i * 36}
                    y="765.2"
                    width="35.6"
                    height="35.6"
                    stroke="hsl(var(--ieee-hero-end))"
                    strokeOpacity="0.18"
                    strokeWidth="0.4"
                    strokeDasharray="2 2"
                  />
                </React.Fragment>
              ))}
              {/* Specific Rectangles with fill */}
              <rect x="699.711" y="81" width="36" height="36" fill="hsl(var(--ieee-hero-mid))" fillOpacity="0.25" />
              <rect x="195.711" y="153" width="36" height="36" fill="hsl(var(--ieee-hero-mid))" fillOpacity="0.28" />
              <rect x="1023.71" y="153" width="36" height="36" fill="hsl(var(--ieee-hero-mid))" fillOpacity="0.28" />
              <rect x="123.711" y="225" width="36" height="36" fill="hsl(var(--ieee-hero-mid))" fillOpacity="0.28" />
              <rect x="1095.71" y="225" width="36" height="36" fill="hsl(var(--ieee-hero-mid))" fillOpacity="0.28" />
              <rect x="951.711" y="297" width="36" height="36" fill="hsl(var(--ieee-hero-mid))" fillOpacity="0.28" />
              <rect x="231.711" y="333" width="36" height="36" fill="hsl(var(--ieee-hero-mid))" fillOpacity="0.22" />
              <rect x="303.711" y="405" width="36" height="36" fill="hsl(var(--ieee-hero-mid))" fillOpacity="0.22" />
              <rect x="87.7109" y="405" width="36" height="36" fill="hsl(var(--ieee-hero-mid))" fillOpacity="0.28" />
              <rect x="519.711" y="405" width="36" height="36" fill="hsl(var(--ieee-hero-mid))" fillOpacity="0.24" />
              <rect x="771.711" y="405" width="36" height="36" fill="hsl(var(--ieee-hero-mid))" fillOpacity="0.28" />
              <rect x="591.711" y="477" width="36" height="36" fill="hsl(var(--ieee-hero-mid))" fillOpacity="0.2" />
            </g>

            <g filter="url(#filter0_f_186_1134)">
              <path
                d="M1447.45 -87.0203V-149.03H1770V1248.85H466.158V894.269C1008.11 894.269 1447.45 454.931 1447.45 -87.0203Z"
                fill="url(#paint1_linear_186_1134)"
              />
            </g>

            <g filter="url(#filter1_f_186_1134)">
              <path
                d="M1383.45 -151.02V-213.03H1706V1184.85H402.158V830.269C944.109 830.269 1383.45 390.931 1383.45 -151.02Z"
                fill="url(#paint2_linear_186_1134)"
                fillOpacity="0.69"
              />
            </g>

            <g style={{ mixBlendMode: "lighten" }} filter="url(#filter2_f_186_1134)">
              <path
                d="M1567.45 -231.02V-293.03H1890V1104.85H586.158V750.269C1128.11 750.269 1567.45 310.931 1567.45 -231.02Z"
                fill="url(#paint3_linear_186_1134)"
              />
            </g>

            <g style={{ mixBlendMode: "overlay" }} filter="url(#filter3_f_186_1134)">
              <path
                d="M65.625 750.269H284.007C860.205 750.269 1327.31 283.168 1327.31 -293.03H1650V1104.85H65.625V750.269Z"
                fill="url(#paint4_radial_186_1134)"
                fillOpacity="0.64"
              />
            </g>
          </g>

          <rect
            x="0.5"
            y="0.5"
            width="1219"
            height="809"
            rx="15.5"
            stroke="hsl(var(--ieee-hero-mid))"
            strokeOpacity="0.18"
          />

          <defs>
            <filter
              id="filter0_f_186_1134"
              x="147.369"
              y="-467.818"
              width="1941.42"
              height="2035.46"
              filterUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="159.394" result="effect1_foregroundBlur_186_1134" />
            </filter>
            <filter
              id="filter1_f_186_1134"
              x="-554.207"
              y="-1169.39"
              width="3216.57"
              height="3310.61"
              filterUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="478.182" result="effect1_foregroundBlur_186_1134" />
            </filter>
            <filter
              id="filter2_f_186_1134"
              x="426.762"
              y="-452.424"
              width="1622.63"
              height="1716.67"
              filterUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="79.6969" result="effect1_foregroundBlur_186_1134" />
            </filter>
            <filter
              id="filter3_f_186_1134"
              x="-253.163"
              y="-611.818"
              width="2221.95"
              height="2035.46"
              filterUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="159.394" result="effect1_foregroundBlur_186_1134" />
            </filter>
            <linearGradient
              id="paint0_linear_186_1134"
              x1="35.0676"
              y1="23.6807"
              x2="903.8"
              y2="632.086"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="hsl(var(--ieee-hero-start))" stopOpacity="0" />
              <stop offset="1" stopColor="hsl(var(--ieee-hero-end))" />
            </linearGradient>
            <linearGradient
              id="paint1_linear_186_1134"
              x1="1118.08"
              y1="-149.03"
              x2="1118.08"
              y2="1248.85"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="hsl(var(--ieee-hero-start))" />
              <stop offset="0.578125" stopColor="hsl(var(--ieee-hero-mid))" />
              <stop offset="1" stopColor="hsl(var(--ieee-hero-end))" />
            </linearGradient>
            <linearGradient
              id="paint2_linear_186_1134"
              x1="1054.08"
              y1="-213.03"
              x2="1054.08"
              y2="1184.85"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="hsl(var(--ieee-hero-start))" />
              <stop offset="0.578125" stopColor="hsl(var(--ieee-hero-mid))" />
              <stop offset="1" stopColor="hsl(var(--ieee-hero-end))" />
            </linearGradient>
            <linearGradient
              id="paint3_linear_186_1134"
              x1="1238.08"
              y1="-293.03"
              x2="1238.08"
              y2="1104.85"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="hsl(var(--ieee-hero-start))" />
              <stop offset="0.578125" stopColor="hsl(var(--ieee-hero-mid))" />
              <stop offset="1" stopColor="hsl(var(--ieee-hero-end))" />
            </linearGradient>
            <radialGradient
              id="paint4_radial_186_1134"
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(989.13 557.24) rotate(47.9516) scale(466.313 471.424)"
            >
              <stop stopColor="hsl(var(--ieee-hero-start))" />
              <stop offset="0.157789" stopColor="hsl(var(--ieee-hero-mid))" />
              <stop offset="1" stopColor="hsl(var(--ieee-hero-end))" />
            </radialGradient>
            <clipPath id="clip0_186_1134">
              <rect width="1220" height="810" rx="16" fill="hsl(var(--ieee-hero-mid))" />
            </clipPath>
          </defs>
        </svg>
      </div>
      {/* Mobile gradient bg using custom CSS vars */}
      <div className="absolute inset-0 z-0 sm:hidden hero-mobile-bg" />
      {/* Star canvas (optimized) - positioned to fill hero */}
      <div className="absolute inset-0 overflow-hidden">
        <StarCanvas />
      </div>
      {/* Desktop overlay to darken and add blue tint */}
      <div className="absolute inset-0 z-[1] hidden sm:block hero-overlay-desktop" />

      {/* Header positioned at top of hero container */}
      <div className="absolute top-0 left-0 right-0 z-20">
        <Header />
      </div>

      {/* Horizontal decorative lines cut around logo */}
      <div className="absolute top-11 sm:top-14 md:top-16 left-0 right-0 z-10 flex items-center justify-between px-4 md:px-8">
        {/* Left line */}
        <div className="flex-1 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-white/20 mr-6 sm:mr-6 md:mr-8" />
        {/* Spacer for logo */}
        <div className="w-24 sm:w-24 md:w-48" />
        {/* Right line */}
        <div className="flex-1 h-[1px] bg-gradient-to-l from-transparent via-white/30 to-white/20 ml-6 sm:ml-6 md:ml-8" />
      </div>

      {/* IEEE logo at top center */}
      <div className="absolute top-3 sm:top-4 left-1/2 -translate-x-1/2 z-20">
        <img src="/ieeelogo.png" alt="IEEE" className="h-16 sm:h-20 md:h-24 object-contain drop-shadow" />
      </div>

      <div className="relative z-10 space-y-4 md:space-y-5 lg:space-y-6 mb-6 md:mb-7 lg:mb-9 max-w-md md:max-w-[500px] lg:max-w-[588px] mt-24 md:mt-[120px] lg:mt-[160px] px-4">
        <h1 className="text-3xl md:text-4xl lg:text-6xl font-semibold leading-tight text-hero-gradient">
          IEEE Event Toolbox
        </h1>
        <p className="text-white/85 text-base md:text-base lg:text-lg font-medium leading-relaxed max-w-lg mx-auto">
          Plan and manage IEEE events faster — coordinate organizers, streamline registrations, and showcase speakers with an elegant, mobile‑first experience.
        </p>
      </div>
      <div className="relative z-10 mt-2 flex flex-col sm:flex-row items-center gap-3">
        <a href="/auth/register" className="w-full sm:w-auto">
          <Button className="w-full bg-ieee-blue text-white hover:bg-ieee-blue-dark px-8 py-3 rounded-full font-medium text-base btn-hero-glow ring-1 ring-white/10">
            Get Started Free
          </Button>
        </a>
        <a href="/auth/login" className="w-full sm:w-auto">
          <Button className="w-full bg-white text-black hover:bg-white/90 px-8 py-3 rounded-full font-medium text-base ring-1 ring-white/60">
            Login
          </Button>
        </a>
      </div>
    </section>
  )
}
