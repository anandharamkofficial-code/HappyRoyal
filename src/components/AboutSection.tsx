import type {SiteContent} from '../types/content';
import {SafeImage} from './SafeImage';

interface AboutSectionProps {
  siteContent: SiteContent;
}

export function AboutSection({siteContent}: AboutSectionProps) {
  if (!siteContent.show_about_section) return null;

  return (
    <section
      id="about"
      className="border-b border-white/10 bg-[#0D0D10] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-sm font-medium tracking-[0.12em] text-[#C8A24A]">
                About Us
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold leading-tight text-[#F4F1EA] sm:text-4xl lg:text-5xl">
                {siteContent.about_heading}
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-[#E6E2D8]">
                {siteContent.about_lead}
              </p>
              {siteContent.about_body && (
                <p className="mt-5 whitespace-pre-line text-base leading-relaxed text-[#A8A49C]">
                  {siteContent.about_body}
                </p>
              )}
            </div>

            {siteContent.about_pillars.length > 0 && (
              <div className="mt-12 divide-y divide-white/10 border-t border-white/10">
                {siteContent.about_pillars.map((pillar, index) => (
                  <div
                    key={`${pillar.title}-${index}`}
                    className="grid gap-2 py-5 sm:grid-cols-12 sm:items-baseline"
                  >
                    <span className="font-mono text-xs text-[#C8A24A] tabular-nums sm:col-span-1">
                      0{index + 1}
                    </span>
                    <h3 className="font-sans text-base font-semibold text-[#F4F1EA] sm:col-span-4">
                      {pillar.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#A8A49C] sm:col-span-7">
                      {pillar.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6">
            <div className="h-full overflow-hidden border border-white/10 bg-[#141418]">
              <SafeImage
                src={siteContent.about_image_url}
                alt={`${siteContent.brand_name} executive boardroom`}
                fallbackLabel={siteContent.brand_name}
                variant="landscape"
                className="h-full min-h-[320px] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
