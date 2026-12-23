import {useState, type FormEvent} from 'react';
import {AlertCircle, ArrowUpRight, CheckCircle2, Clock, Mail, MapPin, Phone} from 'lucide-react';
import {isSupabaseConfigured} from '../lib/supabase';
import {
  formatPhoneHref,
  formatWhatsAppHref,
  isValidEmail,
  isValidPhone,
  sanitizeUrl,
} from '../lib/validation';
import {submitEnquiry} from '../services/contentService';
import type {ContactInfo, SiteContent} from '../types/content';

interface ContactSectionProps {
  contactInfo: ContactInfo;
  siteContent: SiteContent;
}

const SOCIAL_LABELS: {key: keyof ContactInfo['social_links']; label: string}[] = [
  {key: 'linkedin', label: 'LinkedIn'},
  {key: 'instagram', label: 'Instagram'},
  {key: 'facebook', label: 'Facebook'},
  {key: 'twitter', label: 'X / Twitter'},
  {key: 'youtube', label: 'YouTube'},
  {key: 'website', label: 'Website'},
];

export function ContactSection({contactInfo, siteContent}: ContactSectionProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!siteContent.show_contact_section) return null;

  const activeSocials = SOCIAL_LABELS.map((item) => ({
    ...item,
    href: sanitizeUrl(contactInfo.social_links[item.key] ?? '', false),
  })).filter((item) => Boolean(item.href));

  const primaryEmail = isValidEmail(contactInfo.primary_email)
    ? contactInfo.primary_email.trim()
    : '';
  const secondaryEmail = isValidEmail(contactInfo.secondary_email)
    ? contactInfo.secondary_email.trim()
    : '';
  const primaryPhoneHref = formatPhoneHref(contactInfo.primary_phone);
  const secondaryPhoneHref = formatPhoneHref(contactInfo.secondary_phone);
  const whatsappHref = formatWhatsAppHref(contactInfo.whatsapp_number);

  const hasContactDetails = Boolean(
    primaryEmail ||
      secondaryEmail ||
      primaryPhoneHref ||
      secondaryPhoneHref ||
      whatsappHref ||
      contactInfo.office_address.trim() ||
      contactInfo.business_hours.trim() ||
      activeSocials.length > 0
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(false);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('Please enter a valid phone number or leave it blank.');
      return;
    }
    if (message.trim().length < 5) {
      setError('Please write a short message before submitting.');
      return;
    }

    if (!isSupabaseConfigured) {
      setError(
        'Enquiry submission requires Supabase configuration (VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY).'
      );
      return;
    }

    setSubmitting(true);
    try {
      await submitEnquiry({
        full_name: fullName,
        email,
        phone,
        subject,
        message,
      });
      setSuccess(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send your enquiry right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      className="bg-[#0D0D10] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium tracking-[0.12em] text-[#C8A24A]">
              Contact
            </p>
            <h2 className="mt-4 font-display text-3xl font-semibold leading-tight text-[#F4F1EA] sm:text-4xl lg:text-5xl">
              Direct Enquiries
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#A8A49C]">
              Reach Happy Royal directly regarding business partnerships, executive enquiries, or corporate communications.
            </p>

            {hasContactDetails ? (
              <div className="mt-10 space-y-6 border-t border-white/10 pt-8 text-sm">
                {(primaryEmail || secondaryEmail) && (
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A24A]" />
                    <div className="space-y-1">
                      <p className="text-xs text-[#A8A49C]">Email</p>
                      {primaryEmail && (
                        <a
                          href={`mailto:${primaryEmail}`}
                          className="block text-[#F4F1EA] transition-colors hover:text-[#C8A24A]"
                        >
                          {primaryEmail}
                        </a>
                      )}
                      {secondaryEmail && (
                        <a
                          href={`mailto:${secondaryEmail}`}
                          className="block text-[#CFCAC0] transition-colors hover:text-[#C8A24A]"
                        >
                          {secondaryEmail}
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {(primaryPhoneHref || secondaryPhoneHref || whatsappHref) && (
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A24A]" />
                    <div className="space-y-1 tabular-nums">
                      <p className="text-xs text-[#A8A49C]">Telephone</p>
                      {primaryPhoneHref && (
                        <a
                          href={primaryPhoneHref}
                          className="block text-[#F4F1EA] transition-colors hover:text-[#C8A24A]"
                        >
                          {contactInfo.primary_phone}
                        </a>
                      )}
                      {secondaryPhoneHref && (
                        <a
                          href={secondaryPhoneHref}
                          className="block text-[#CFCAC0] transition-colors hover:text-[#C8A24A]"
                        >
                          {contactInfo.secondary_phone}
                        </a>
                      )}
                      {whatsappHref && (
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 pt-1 text-xs font-medium text-[#C8A24A] transition-colors hover:text-[#DFBE6F]"
                        >
                          <span>Message on WhatsApp</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {contactInfo.office_address.trim() && (
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A24A]" />
                    <div>
                      <p className="text-xs text-[#A8A49C]">Office</p>
                      <p className="mt-1 whitespace-pre-line text-[#E6E2D8]">
                        {contactInfo.office_address}
                      </p>
                    </div>
                  </div>
                )}

                {contactInfo.business_hours.trim() && (
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A24A]" />
                    <div>
                      <p className="text-xs text-[#A8A49C]">Business Hours</p>
                      <p className="mt-1 text-[#E6E2D8]">{contactInfo.business_hours}</p>
                    </div>
                  </div>
                )}

                {activeSocials.length > 0 && (
                  <div className="border-t border-white/10 pt-6">
                    <p className="mb-3 text-xs text-[#A8A49C]">Channels</p>
                    <div className="flex flex-wrap gap-x-5 gap-y-2">
                      {activeSocials.map((social) => (
                        <a
                          key={social.key}
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] items-center gap-1 text-sm text-[#E6E2D8] transition-colors hover:text-[#C8A24A]"
                        >
                          <span>{social.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-[#C8A24A]" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-10 border-t border-white/10 pt-6 text-sm leading-relaxed text-[#A8A49C]">
                Verified email addresses, phone numbers, office location, and social media links can be added in the Admin Dashboard under Contact & Social.
              </div>
            )}
          </div>

          <div className="border border-white/10 bg-[#141418] p-6 sm:p-8 lg:col-span-7 lg:p-10">
            <h3 className="font-display text-2xl font-semibold text-[#F4F1EA]">
              Send an Enquiry
            </h3>
            <p className="mt-2 text-sm text-[#A8A49C]">
              All messages are recorded securely and reviewed by authorized Happy Royal administrators.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="enquiry-name"
                    className="mb-2 block text-xs font-medium text-[#CFCAC0]"
                  >
                    Full Name
                  </label>
                  <input
                    id="enquiry-name"
                    type="text"
                    required
                    maxLength={160}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="min-h-[44px] w-full border border-white/15 bg-[#0B0B0E] px-4 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#6E6B64] focus:border-[#C8A24A] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="enquiry-email"
                    className="mb-2 block text-xs font-medium text-[#CFCAC0]"
                  >
                    Email Address
                  </label>
                  <input
                    id="enquiry-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="min-h-[44px] w-full border border-white/15 bg-[#0B0B0E] px-4 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#6E6B64] focus:border-[#C8A24A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="enquiry-phone"
                    className="mb-2 block text-xs font-medium text-[#CFCAC0]"
                  >
                    Phone Number (Optional)
                  </label>
                  <input
                    id="enquiry-phone"
                    type="tel"
                    maxLength={40}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 555 000 0000"
                    className="min-h-[44px] w-full border border-white/15 bg-[#0B0B0E] px-4 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#6E6B64] tabular-nums focus:border-[#C8A24A] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="enquiry-subject"
                    className="mb-2 block text-xs font-medium text-[#CFCAC0]"
                  >
                    Subject (Optional)
                  </label>
                  <input
                    id="enquiry-subject"
                    type="text"
                    maxLength={200}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Partnership, media, or general"
                    className="min-h-[44px] w-full border border-white/15 bg-[#0B0B0E] px-4 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#6E6B64] focus:border-[#C8A24A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="enquiry-message"
                  className="mb-2 block text-xs font-medium text-[#CFCAC0]"
                >
                  Message
                </label>
                <textarea
                  id="enquiry-message"
                  required
                  rows={5}
                  maxLength={4000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share how Happy Royal can assist you."
                  className="w-full resize-y border border-white/15 bg-[#0B0B0E] px-4 py-3 text-sm leading-relaxed text-[#F4F1EA] placeholder:text-[#6E6B64] focus:border-[#C8A24A] focus:outline-none"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 border border-red-400/35 bg-red-950/30 px-4 py-3 text-sm text-red-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 border border-[#C8A24A]/45 bg-[#C8A24A]/10 px-4 py-3 text-sm text-[#F4E6C1]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A24A]" />
                  <span>
                    Thank you. Your enquiry has been saved and will be reviewed by our team.
                  </span>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center bg-[#C8A24A] px-6 py-3 text-sm font-semibold text-[#09090B] transition-colors hover:bg-[#DFBE6F] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {submitting ? 'Sending Enquiry...' : 'Submit Enquiry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
