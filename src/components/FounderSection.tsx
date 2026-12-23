import {Mail, Phone} from 'lucide-react';
import {formatPhoneHref, isValidEmail} from '../lib/validation';
import type {LeadershipProfile} from '../types/content';
import {SafeImage} from './SafeImage';

interface FounderSectionProps {
  founders: LeadershipProfile[];
  visible: boolean;
}

export function FounderSection({founders, visible}: FounderSectionProps) {
  if (!visible || founders.length === 0) return null;

  return (
    <section
      id="founder"
      className="border-b border-white/10 bg-[#09090B] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="mb-14 max-w-2xl">
          <p className="text-sm font-medium tracking-[0.12em] text-[#C8A24A]">
            Founder
          </p>
          <h2 className="mt-4 font-display text-3xl font-semibold leading-tight text-[#F4F1EA] sm:text-4xl lg:text-5xl">
            Leadership & Stewardship
          </h2>
        </div>

        <div className="space-y-16">
          {founders.map((founder) => {
            const validEmail = isValidEmail(founder.email) ? founder.email.trim() : '';
            const phoneHref = formatPhoneHref(founder.phone);

            return (
              <article
                key={founder.id}
                className="grid items-stretch gap-10 border border-white/10 bg-[#111114] p-6 sm:p-8 lg:grid-cols-12 lg:gap-14 lg:p-10"
              >
                <div className="lg:col-span-5">
                  <div className="aspect-[3/4] w-full overflow-hidden border border-white/10 bg-[#0A0A0D]">
                    <SafeImage
                      src={founder.photo_url}
                      alt={`${founder.full_name} — ${founder.role_title}`}
                      fallbackLabel={founder.full_name}
                      variant="portrait"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>

                <div className="flex flex-col justify-center lg:col-span-7">
                  <p className="text-sm font-medium tracking-wide text-[#C8A24A]">
                    {founder.role_title}
                  </p>
                  <h3 className="mt-3 font-display text-3xl font-semibold text-[#F4F1EA] sm:text-4xl">
                    {founder.full_name}
                  </h3>

                  {founder.quote && (
                    <blockquote className="mt-7 border-y border-white/10 py-6 font-display text-xl italic leading-relaxed text-[#E6E2D8] sm:text-2xl">
                      “{founder.quote}”
                    </blockquote>
                  )}

                  {founder.bio && (
                    <p className="mt-7 whitespace-pre-line text-base leading-relaxed text-[#B4B0A7]">
                      {founder.bio}
                    </p>
                  )}

                  {(validEmail || phoneHref) && (
                    <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/10 pt-6 text-sm">
                      {validEmail && (
                        <a
                          href={`mailto:${validEmail}`}
                          className="inline-flex min-h-[40px] items-center gap-2 text-[#E6E2D8] transition-colors hover:text-[#C8A24A]"
                        >
                          <Mail className="h-4 w-4 text-[#C8A24A]" />
                          <span>{validEmail}</span>
                        </a>
                      )}
                      {phoneHref && (
                        <a
                          href={phoneHref}
                          className="inline-flex min-h-[40px] items-center gap-2 text-[#E6E2D8] tabular-nums transition-colors hover:text-[#C8A24A]"
                        >
                          <Phone className="h-4 w-4 text-[#C8A24A]" />
                          <span>{founder.phone}</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
