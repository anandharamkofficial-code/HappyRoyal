import {ArrowRight} from 'lucide-react';
import type {SiteContent} from '../types/content';
import {SafeImage} from './SafeImage';

interface HeroSectionProps {
  siteContent: SiteContent;
}

export function HeroSection({siteContent}: HeroSectionProps) {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-white/10 bg-[#09090B]"
    >
      <div className="absolute inset-0">
        <SafeImage
          src={siteContent.hero_image_url}
          alt={`${siteContent.brand_name} headquarters architecture`}
          fallbackLabel={siteContent.brand_name}
          variant="landscape"
          className="h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/70 to-[#09090B]/45" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090B]/92 via-[#09090B]/60 to-transparent" />
      </div>

      <div className="relative mx-auto flex min-h-[78vh] max-w-6xl flex-col justify-end px-6 pb-20 pt-24 lg:px-8 lg:pb-24">
        <div className="max-w-3xl">
          {siteContent.hero_eyebrow && (
            <p className="mb-5 text-sm font-medium tracking-[0.14em] text-[#C8A24A]">
              {siteContent.hero_eyebrow}
            </p>
          )}
          <h1
            className="font-display font-semibold leading-[1.06] tracking-tight text-[#F4F1EA]"
            style={{fontSize: 'clamp(2.5rem, 5vw, 4.25rem)'}}
          >
            {siteContent.hero_title}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#CFCAC0] sm:text-lg">
            {siteContent.hero_subtitle}
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-6">
            {siteContent.show_contact_section && (
              <a
                href="#contact"
                className="inline-flex min-h-[44px] items-center gap-2.5 bg-[#C8A24A] px-6 py-3 text-sm font-semibold text-[#09090B] transition-colors hover:bg-[#DFBE6F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFBE6F] whitespace-nowrap shrink-0"
              >
                <span>{siteContent.hero_cta_label || 'Start a Conversation'}</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            )}
            {siteContent.show_founder_section && (
              <a
                href="#founder"
                className="inline-flex min-h-[44px] items-center border-b border-white/30 pb-1 text-sm font-medium text-[#E6E2D8] transition-colors hover:border-[#C8A24A] hover:text-[#C8A24A] whitespace-nowrap shrink-0"
              >
                Meet Leadership
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
