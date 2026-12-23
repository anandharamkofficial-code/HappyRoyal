import {ArrowUpRight, Mail, Phone} from 'lucide-react';
import {formatPhoneHref, isValidEmail, sanitizeUrl} from '../lib/validation';
import type {TeamMember} from '../types/content';
import {SafeImage} from './SafeImage';

interface TeamSectionProps {
  teamMembers: TeamMember[];
  visible: boolean;
}

export function TeamSection({teamMembers, visible}: TeamSectionProps) {
  if (!visible || teamMembers.length === 0) return null;

  return (
    <section
      id="team"
      className="border-b border-white/10 bg-[#09090B] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="mb-14 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-medium tracking-[0.12em] text-[#C8A24A]">
              Our Team
            </p>
            <h2 className="mt-4 font-display text-3xl font-semibold leading-tight text-[#F4F1EA] sm:text-4xl lg:text-5xl">
              People Behind Happy Royal
            </h2>
          </div>
          <p className="text-sm text-[#A8A49C] tabular-nums">
            {teamMembers.length} {teamMembers.length === 1 ? 'Member' : 'Members'}
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {teamMembers.map((member) => {
            const validEmail = isValidEmail(member.email) ? member.email.trim() : '';
            const phoneHref = formatPhoneHref(member.phone);
            const linkedinHref = sanitizeUrl(member.linkedin_url, false);

            return (
              <article
                key={member.id}
                className="flex flex-col border border-white/10 bg-[#111114]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden border-b border-white/10 bg-[#0C0C0F]">
                  <SafeImage
                    src={member.photo_url}
                    alt={`${member.full_name} — ${member.role_title}`}
                    fallbackLabel={member.full_name}
                    variant="portrait"
                    className="h-full w-full object-cover object-top"
                  />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A8A49C]">
                    <span className="text-[#C8A24A]">{member.role_title}</span>
                    {member.department && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{member.department}</span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-2xl font-semibold text-[#F4F1EA]">
                    {member.full_name}
                  </h3>

                  {member.bio && (
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-[#A8A49C]">
                      {member.bio}
                    </p>
                  )}

                  {(validEmail || phoneHref || linkedinHref) && (
                    <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-4 text-xs">
                      {validEmail && (
                        <a
                          href={`mailto:${validEmail}`}
                          className="inline-flex min-h-[32px] items-center gap-1.5 text-[#D5D1C8] transition-colors hover:text-[#C8A24A]"
                        >
                          <Mail className="h-3.5 w-3.5 text-[#C8A24A]" />
                          <span>Email</span>
                        </a>
                      )}
                      {phoneHref && (
                        <a
                          href={phoneHref}
                          className="inline-flex min-h-[32px] items-center gap-1.5 text-[#D5D1C8] transition-colors hover:text-[#C8A24A]"
                        >
                          <Phone className="h-3.5 w-3.5 text-[#C8A24A]" />
                          <span>Call</span>
                        </a>
                      )}
                      {linkedinHref && (
                        <a
                          href={linkedinHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[32px] items-center gap-1 text-[#D5D1C8] transition-colors hover:text-[#C8A24A]"
                        >
                          <span>LinkedIn</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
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
