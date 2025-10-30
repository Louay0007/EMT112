export function SocialProof() {
  return (
    <section className="self-stretch py-20 flex flex-col justify-center items-center gap-8 overflow-hidden">
      <div className="text-center">
        <h3 className="text-white text-2xl md:text-3xl font-bold mb-2 bg-gradient-to-r from-white to-ieee-blue-light bg-clip-text text-transparent">
          Trusted by Our Partners
        </h3>
        <p className="text-gray-300 text-base">
          Join <span className="text-ieee-blue-light font-semibold">thousands of IEEE members</span> and <span className="text-ieee-blue-light font-semibold">organizations in Tunisia</span>
        </p>
      </div>
      <div className="self-stretch grid grid-cols-2 md:grid-cols-4 gap-8 justify-items-center">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="group">
            <img
              src={`/logos/logo0${i + 1}.png`}
              alt={`Company Logo ${i + 1}`}
              width={400}
              height={120}
              className="w-full max-w-[400px] h-auto object-contain grayscale opacity-60 group-hover:opacity-100 group-hover:grayscale-0 transition-all duration-300"
            />
          </div>
        ))}
      </div>
    </section>
  )
}
