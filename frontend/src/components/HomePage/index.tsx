import { HeroSection } from "./hero-section"
import { SocialProof } from "./social-proof"
import  BentoSection  from "./bento-section"
import { LargeTestimonial } from "./large-testimonial"
import  TeamSection  from "./team"
import { TestimonialGridSection } from "./testimonial-grid-section"
import { FAQSection } from "./faq-section"
import { CTASection } from "./cta-section"
import { FooterSection } from "./footer-section"
import { AnimatedSection } from "./animated-section"

export interface HomePageProps {
  className?: string
  showSocialProof?: boolean
  showFeatures?: boolean
  showTestimonials?: boolean
  showPricing?: boolean
  showFAQ?: boolean
  showCTA?: boolean
  showFooter?: boolean
}

export function HomePage({
  className = "",
  showSocialProof = true,
  showFeatures = true,
  showTestimonials = true,
  showPricing = true,
  showFAQ = true,
  showCTA = true,
  showFooter = true,
}: HomePageProps = {}) {
  return (
    <div className={`min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white relative overflow-hidden pb-0 ${className}`}>
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-ieee-blue/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-ieee-blue/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-ieee-blue/5 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>
      
      <div className="relative z-10">
        <main className="max-w-[1320px] mx-auto relative">
          <HeroSection />
        </main>

        {showSocialProof && (
          <AnimatedSection className="relative z-10 max-w-[1320px] mx-auto px-6 mt-8" delay={0.1}>
            <SocialProof />
          </AnimatedSection>
        )}

        {showFeatures && (
          <AnimatedSection id="features-section" className="relative z-10 max-w-[1320px] mx-auto mt-16" delay={0.2}>
            <BentoSection />
          </AnimatedSection>
        )}

        {showTestimonials && (
          <>
            <AnimatedSection className="relative z-10 max-w-[1320px] mx-auto mt-8 md:mt-16" delay={0.2}>
              <LargeTestimonial />
            </AnimatedSection>
            <AnimatedSection
              id="testimonials-section"
              className="relative z-10 max-w-[1320px] mx-auto mt-8 md:mt-16"
              delay={0.2}
            >
              <TestimonialGridSection />
            </AnimatedSection>
          </>
        )}

        {showPricing && (
          <AnimatedSection
            id="pricing-section"
            className="relative z-10 max-w-[1320px] mx-auto mt-8 md:mt-16"
            delay={0.2}
          >
            <TeamSection />
          </AnimatedSection>
        )}

        {showFAQ && (
          <AnimatedSection id="faq-section" className="relative z-10 max-w-[1320px] mx-auto mt-8 md:mt-16" delay={0.2}>
            <FAQSection />
          </AnimatedSection>
        )}

        {showCTA && (
          <AnimatedSection className="relative z-10 max-w-[1320px] mx-auto mt-8 md:mt-16" delay={0.2}>
            <CTASection />
          </AnimatedSection>
        )}

        {showFooter && (
          <AnimatedSection className="relative z-10 max-w-[1320px] mx-auto mt-8 md:mt-16" delay={0.2}>
            <FooterSection />
          </AnimatedSection>
        )}
      </div>
    </div>
  )
}

// Export individual components for granular control
export {
  HeroSection,
  SocialProof,
  BentoSection,
  LargeTestimonial,
  TeamSection,
  TestimonialGridSection,
  FAQSection,
  CTASection,
  FooterSection,
  AnimatedSection,
}
