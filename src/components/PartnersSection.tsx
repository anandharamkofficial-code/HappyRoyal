import {Mail, Phone} from 'lucide-react';
import {formatPhoneHref, isValidEmail} from '../lib/validation';
import type {LeadershipProfile} from '../types/content';
import {SafeImage} from './SafeImage';

interface PartnersSectionProps {
  partners: LeadershipProfile[];
  visible: boolean;
}

export function PartnersSection({partners, visible}: PartnersSectionProps) {
  if (!visible || partners.length === 0) return null;

  return (
    <section
      id="partners"
      className="border-b border-white/10 bg-[#0D0D10] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="mb-14 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-medium tracking-[0.12em] text-[#C8A24A]">
              Business Partners
            </p>
            <h2 className="mt-4 font-display text-3xl font-semibold leading-tight text-[#F4F1EA] sm:text-4xl lg:text-5xl">
              Partners in Governance
            </h2>
          </div>
          <p className="text-sm text-[#A8A49C] tabular-nums">
            {partners.length} {partners.length === 1 ? 'Partner' : 'Partners'}
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {partners.map((partner) => {
            const validEmail = isValidEmail(partner.email) ? partner.email.trim() : '';
            const phoneHref = formatPhoneHref(partner.phone);

            return (
              <article
                key={partner.id}
                className="grid overflow-hidden border border-white/10 bg-[#141418] sm:grid-cols-12"
              >
                <div className="sm:col-span-5">
                  <div className="aspect-[3/4] h-full w-full bg-[#0A0A0D]">
                    <SafeImage
                      src={partner.photo_url}
                      alt={`${partner.full_name} — ${partner.role_title}`}
                      fallbackLabel={partner.full_name}
                      variant="portrait"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
                <div className="flex flex-col justify-between p-6 sm:col-span-7 sm:p-7">
                  <div>
                    <p className="text-xs font-medium tracking-wide text-[#C8A24A]">
                      {partner.role_title}
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-[#F4F1EA]">
                      {partner.full_name}
                    </h3>
                    {partner.bio && (
                      <p className="mt-4 text-sm leading-relaxed text-[#A8A49C]">
                        {partner.bio}
                      </p>
                    )}
                    {partner.quote && (
                      <p className="mt-4 font-display text-base italic text-[#DFDCD4]">
                        “{partner.quote}”
                      </p>
                    )}
                  </div>

                  {(validEmail || phoneHref) && (
                    <div className="mt-6 flex flex-col gap-2 border-t border-white/10 pt-4 text-xs">
                      {validEmail && (
                        <a
                          href={`mailto:${validEmail}`}
                          className="inline-flex min-h-[32px] items-center gap-2 text-[#D5D1C8] transition-colors hover:text-[#C8A24A]"
                        >
                          <Mail className="h-3.5 w-3.5 shrink-0 text-[#C8A24A]" />
                          <span className="truncate">{validEmail}</span>
                        </a>
                      )}
                      {phoneHref && (
                        <a
                          href={phoneHref}
                          className="inline-flex min-h-[32px] items-center gap-2 text-[#D5D1C8] tabular-nums transition-colors hover:text-[#C8A24A]"
                        >
                          <Phone className="h-3.5 w-3.5 shrink-0 text-[#C8A24A]" />
                          <span>{partner.phone}</span>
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
