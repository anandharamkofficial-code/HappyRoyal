import {useState, type FormEvent} from 'react';
import {AlertCircle, CheckCircle2} from 'lucide-react';
import {saveContactInfo} from '../../services/contentService';
import type {ContactInfo, SocialLinks} from '../../types/content';

interface ContactTabProps {
  initialContact: ContactInfo;
  adminUserId: string;
  onSaved: (contact: ContactInfo) => void;
}

const SOCIAL_FIELDS: {key: keyof SocialLinks; label: string; placeholder: string}[] = [
  {key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/company/...' },
  {key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/...' },
  {key: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/...' },
  {key: 'twitter', label: 'X / Twitter', placeholder: 'https://x.com/...' },
  {key: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/...' },
  {key: 'website', label: 'Website', placeholder: 'https://happyroyal.com' },
];

export function ContactTab({initialContact, adminUserId, onSaved}: ContactTabProps) {
  const [form, setForm] = useState<ContactInfo>(initialContact);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(false);
    setSaving(true);
    try {
      const saved = await saveContactInfo(form, adminUserId);
      setForm(saved);
      onSaved(saved);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save contact information.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#F4F1EA]">
            Contact & Social Links
          </h2>
          <p className="mt-1 text-sm text-[#A8A49C]">
            Update mobile numbers, email addresses, office location, and official channels.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[42px] cursor-pointer items-center justify-center bg-[#C8A24A] px-6 py-2.5 text-xs font-semibold text-[#09090B] hover:bg-[#DFBE6F] disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          {saving ? 'Saving...' : 'Save Contact Info'}
        </button>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 border border-red-400/35 bg-red-950/30 px-4 py-3 text-sm text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div role="status" className="flex items-start gap-2.5 border border-[#C8A24A]/45 bg-[#C8A24A]/10 px-4 py-3 text-sm text-[#F4E6C1]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A24A]" />
          <span>Contact details and social links saved to Supabase.</span>
        </div>
      )}

      <section className="space-y-5 border border-white/10 bg-[#111114] p-6">
        <h3 className="font-sans text-sm font-semibold text-[#C8A24A]">
          Direct Contact Channels
        </h3>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
              Primary Email
            </label>
            <input
              type="email"
              value={form.primary_email}
              onChange={(e) => {
                setForm({...form, primary_email: e.target.value});
                setSuccess(false);
              }}
              placeholder="contact@happyroyal.com"
              className="min-h-[42px] w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2 text-sm text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
              Secondary Email
            </label>
            <input
              type="email"
              value={form.secondary_email}
              onChange={(e) => {
                setForm({...form, secondary_email: e.target.value});
                setSuccess(false);
              }}
              placeholder="office@happyroyal.com"
              className="min-h-[42px] w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2 text-sm text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
              Primary Mobile / Phone
            </label>
            <input
              type="tel"
              value={form.primary_phone}
              onChange={(e) => {
                setForm({...form, primary_phone: e.target.value});
                setSuccess(false);
              }}
              placeholder="+91 98765 43210"
              className="min-h-[42px] w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2 text-sm text-[#F4F1EA] tabular-nums focus:border-[#C8A24A] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
              Secondary Mobile / Phone
            </label>
            <input
              type="tel"
              value={form.secondary_phone}
              onChange={(e) => {
                setForm({...form, secondary_phone: e.target.value});
                setSuccess(false);
              }}
              className="min-h-[42px] w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2 text-sm text-[#F4F1EA] tabular-nums focus:border-[#C8A24A] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
              WhatsApp Number
            </label>
            <input
              type="tel"
              value={form.whatsapp_number}
              onChange={(e) => {
                setForm({...form, whatsapp_number: e.target.value});
                setSuccess(false);
              }}
              placeholder="Include country code"
              className="min-h-[42px] w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2 text-sm text-[#F4F1EA] tabular-nums focus:border-[#C8A24A] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
              Office Address
            </label>
            <textarea
              rows={3}
              value={form.office_address}
              onChange={(e) => {
                setForm({...form, office_address: e.target.value});
                setSuccess(false);
              }}
              className="w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
              Business Hours
            </label>
            <input
              type="text"
              value={form.business_hours}
              onChange={(e) => {
                setForm({...form, business_hours: e.target.value});
                setSuccess(false);
              }}
              placeholder="Mon – Sat, 9:30 AM – 6:30 PM"
              className="min-h-[42px] w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2 text-sm text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
            />
          </div>
        </div>
      </section>

      <section className="space-y-5 border border-white/10 bg-[#111114] p-6">
        <h3 className="font-sans text-sm font-semibold text-[#C8A24A]">
          Social Media Links
        </h3>
        <div className="grid gap-5 sm:grid-cols-2">
          {SOCIAL_FIELDS.map((field) => (
            <div key={field.key}>
              <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
                {field.label}
              </label>
              <input
                type="url"
                value={form.social_links[field.key]}
                onChange={(e) => {
                  setForm({
                    ...form,
                    social_links: {
                      ...form.social_links,
                      [field.key]: e.target.value,
                    },
                  });
                  setSuccess(false);
                }}
                placeholder={field.placeholder}
                className="min-h-[42px] w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2 text-sm text-[#F4F1EA] placeholder:text-[#6E6B64] focus:border-[#C8A24A] focus:outline-none"
              />
            </div>
          ))}
        </div>
      </section>
    </form>
  );
}
