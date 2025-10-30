import { Button } from "@/components/ui/button"

export function CTASection() {
  return (
    <section className="w-full pt-20 md:pt-60 lg:pt-60 pb-8 md:pb-20 px-4 md:px-5 relative flex flex-col justify-center items-center overflow-visible">
      <div className="absolute inset-0 top-[-120px]">
        <svg
          className="w-full h-full"
          viewBox="0 0 1388 825"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
        >
          <mask
            id="mask0_182_1049"
            style={{ maskType: "alpha" }}
            maskUnits="userSpaceOnUse"
            x="269"
            y="27"
            width="850"
            height="493"
          >
            <rect x="269.215" y="27.4062" width="849.57" height="492.311" fill="url(#paint0_linear_182_1049)" />
          </mask>
          <g mask="url(#mask0_182_1049)">
            <g filter="url(#filter0_f_182_1049)">
              <ellipse
                cx="694"
                cy="-93.0414"
                rx="670.109"
                ry="354.908"
                fill="url(#paint1_radial_182_1049)"
                fillOpacity="0.8"
              />
            </g>
            {/* Dark Blue Top Gradient */}
            <ellipse
              cx="694"
              cy="-150"
              rx="670.109"
              ry="200"
              fill="url(#paint4_linear_182_1049)"
              fillOpacity="0.4"
            />
            <ellipse cx="694" cy="-91.5385" rx="670.109" ry="354.908" fill="url(#paint2_linear_182_1049)" />
            <ellipse cx="694" cy="-93.0414" rx="670.109" ry="354.908" fill="url(#paint3_linear_182_1049)" />
          </g>
          <defs>
            <filter
              id="filter0_f_182_1049"
              x="-234.109"
              y="-705.949"
              width="1856.22"
              height="1225.82"
              filterUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="129" result="effect1_foregroundBlur_182_1049" />
            </filter>
            <linearGradient
              id="paint4_linear_182_1049"
              x1="694"
              y1="-350"
              x2="694"
              y2="-150"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="rgb(0, 51, 102)" stopOpacity="0.8" />
              <stop offset="0.3" stopColor="rgb(0, 102, 204)" stopOpacity="0.6" />
              <stop offset="0.6" stopColor="rgb(59, 130, 246)" stopOpacity="0.3" />
              <stop offset="1" stopColor="rgb(59, 130, 246)" stopOpacity="0" />
            </linearGradient>
            <linearGradient
              id="paint0_linear_182_1049"
              x1="1118.79"
              y1="273.562"
              x2="269.215"
              y2="273.562"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="hsl(var(--background))" stopOpacity="0" />
              <stop offset="0.2" stopColor="hsl(var(--background))" stopOpacity="0.8" />
              <stop offset="0.8" stopColor="hsl(var(--background))" stopOpacity="0.8" />
              <stop offset="1" stopColor="hsl(var(--background))" stopOpacity="0" />
            </linearGradient>
            <radialGradient
              id="paint1_radial_182_1049"
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(683.482 245.884) rotate(-3.78676) scale(469.009 248.4)"
            >
              <stop offset="0.1294" stopColor="rgb(0, 102, 204)" stopOpacity="0.3" />
              <stop offset="0.2347" stopColor="rgb(59, 130, 246)" stopOpacity="0.2" />
              <stop offset="0.3" stopColor="rgb(96, 165, 250)" stopOpacity="0" />
            </radialGradient>
            <linearGradient
              id="paint2_linear_182_1049"
              x1="694"
              y1="-446.446"
              x2="694"
              y2="263.369"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="rgb(59, 130, 246)" stopOpacity="0.15" />
              <stop offset="0.5" stopColor="rgb(96, 165, 250)" stopOpacity="0.25" />
              <stop offset="1" stopColor="rgb(147, 197, 253)" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient
              id="paint3_linear_182_1049"
              x1="694"
              y1="-447.949"
              x2="694"
              y2="261.866"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="rgb(30, 58, 138)" stopOpacity="0.6" />
              <stop offset="0.5" stopColor="rgb(51, 65, 85)" stopOpacity="0.8" />
              <stop offset="1" stopColor="rgb(15, 23, 42)" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <div className="relative z-10 flex flex-col justify-start items-center gap-6 md:gap-9 max-w-4xl mx-auto px-2 md:px-0">
        <div className="flex flex-col justify-start items-center gap-6 text-center">
         
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-[68px] font-bold leading-tight md:leading-tight lg:leading-[76px] break-words max-w-[450px] sm:max-w-[550px] md:max-w-[650px] lg:max-w-[800px] bg-gradient-to-r from-white via-ieee-blue-light to-ieee-blue bg-clip-text text-transparent">
            "With Event Management Toolbox Connect. Inspire. Innovate."
          </h2>
          <p className="text-gray-200 text-base sm:text-lg md:text-xl font-medium leading-relaxed break-words max-w-3xl px-2 md:px-0">
            The Event Toolbox is your gateway to <span className="text-ieee-blue-light font-semibold">seamless organization</span>, <span className="text-ieee-blue-light font-semibold">real-time engagement</span>, and <span className="text-ieee-blue-light font-semibold">unforgettable experiences</span>. Join the IEEE community and shape the future of events.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 items-center w-full sm:w-auto px-2 md:px-0">
          <a href="/auth/register" target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto">
            <Button
              className="w-full sm:w-auto px-6 sm:px-8 py-4 bg-ieee-blue hover:bg-ieee-blue-dark text-white text-base sm:text-lg font-semibold rounded-full shadow-lg hover:shadow-ieee-blue/25 transition-all duration-300 transform hover:scale-105"
              size="lg"
            >
              Get Started Free
            </Button>
          </a>
          <a href="/auth/login" className="w-full sm:w-auto">
            <Button
              variant="outline"
              className="w-full sm:w-auto px-6 sm:px-8 py-4 border-2 border-ieee-blue text-ieee-blue hover:bg-ieee-blue hover:text-white text-base sm:text-lg font-semibold rounded-full transition-all duration-300"
              size="lg"
            >
              Sign In
            </Button>
          </a>
        </div>
      </div>
    </section>
  )
}
