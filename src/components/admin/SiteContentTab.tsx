import {useState, type FormEvent} from 'react';
import {AlertCircle, CheckCircle2, Plus, Trash2} from 'lucide-react';
import {saveSiteContent} from '../../services/contentService';
import type {AboutPillar, SiteContent} from '../../types/content';
import {ImageUploadField} from './ImageUploadField';

interface SiteContentTabProps {
  initialContent: SiteContent;
  adminUserId: string;
  onSaved: (content: SiteContent) => void;
}

export function SiteContentTab({
  initialContent,
  adminUserId,
  onSaved,
}: SiteContentTabProps) {
  const [form, setForm] = useState<SiteContent>(initialContent);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function updateField<K extends keyof SiteContent>(key: K, value: SiteContent[K]) {
    setForm((prev) => ({...prev, [key]: value}));
    setSuccess(false);
  }

  function updatePillar(index: number, patch: Partial<AboutPillar>) {
    setForm((prev) => ({
      ...prev,
      about_pillars: prev.about_pillars.map((item, i) =>
        i === index ? {...item, ...patch} : item
      ),
    }));
    setSuccess(false);
  }

  function addPillar() {
    setForm((prev) => ({
      ...prev,
      about_pillars: [...prev.about_pillars, {title: '', description: ''}],
    }));
    setSuccess(false);
  }

  function removePillar(index: number) {
    setForm((prev) => ({
      ...prev,
      about_pillars: prev.about_pillars.filter((_, i) => i !== index),
    }));
    setSuccess(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(false);
    setSaving(true);
    try {
      const saved = await saveSiteContent(form, adminUserId);
      setForm(saved);
      onSaved(saved);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save website content.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#F4F1EA]">
            Website Content & Sections
          </h2>
          <p className="mt-1 text-sm text-[#A8A49C]">
            Edit hero messaging, About Us copy, imagery, and visible homepage sections.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[42px] cursor-pointer items-center justify-center bg-[#C8A24A] px-6 py-2.5 text-xs font-semibold text-[#09090B] transition-colors hover:bg-[#DFBE6F] disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          {saving ? 'Saving...' : 'Save Changes'}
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
          <span>Website content saved to Supabase.</span>
        </div>
      )}

      <section className="space-y-5 border border-white/10 bg-[#111114] p-6">
        <h3 className="font-sans text-sm font-semibold text-[#C8A24A]">
          Hero & Brand Identity
        </h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
              Brand Name
            </label>
            <input
              type="text"
              required
              value={form.brand_name}
              onChange={(e) => updateField('brand_name', e.target.value)}
              className="min-h-[42px] w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2 text-sm text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
              Hero Lead-In
            </label>
            <input
              type="text"
              value={form.hero_eyebrow}
              onChange={(e) => updateField('hero_eyebrow', e.target.value)}
              className="min-h-[42px] w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2 text-sm text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
            Hero Headline
          </label>
          <input
            type="text"
            required
            value={form.hero_title}
            onChange={(e) => updateField('hero_title', e.target.value)}
            className="min-h-[42px] w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2 text-sm text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
            Hero Subheadline
          </label>
          <textarea
            rows={3}
            value={form.hero_subtitle}
            onChange={(e) => updateField('hero_subtitle', e.target.value)}
            className="w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
              Primary CTA Label
            </label>
            <input
              type="text"
              value={form.hero_cta_label}
              onChange={(e) => updateField('hero_cta_label', e.target.value)}
              className="min-h-[42px] w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2 text-sm text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
              Footer Copyright Note
            </label>
            <input
              type="text"
              value={form.footer_note}
              onChange={(e) => updateField('footer_note', e.target.value)}
              className="min-h-[42px] w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2 text-sm text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
            />
          </div>
        </div>

        <div className="border-t border-white/10 pt-5">
          <ImageUploadField
            label="Hero Background Image"
            value={form.hero_image_url}
            folder="site"
            aspectClass="h-24 w-40"
            onChange={(url) => updateField('hero_image_url', url)}
          />
        </div>
      </section>

      <section className="space-y-5 border border-white/10 bg-[#111114] p-6">
        <h3 className="font-sans text-sm font-semibold text-[#C8A24A]">
          About Us Content
        </h3>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
            Section Heading
          </label>
          <input
            type="text"
            value={form.about_heading}
            onChange={(e) => updateField('about_heading', e.target.value)}
            className="min-h-[42px] w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2 text-sm text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
            Lead Summary
          </label>
          <textarea
            rows={2}
            value={form.about_lead}
            onChange={(e) => updateField('about_lead', e.target.value)}
            className="w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
            Company Description
          </label>
          <textarea
            rows={5}
            value={form.about_body}
            onChange={(e) => updateField('about_body', e.target.value)}
            className="w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
          />
        </div>

        <div className="border-t border-white/10 pt-5">
          <ImageUploadField
            label="About Section Image"
            value={form.about_image_url}
            folder="site"
            aspectClass="h-28 w-36"
            onChange={(url) => updateField('about_image_url', url)}
          />
        </div>

        <div className="border-t border-white/10 pt-5">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-xs font-medium text-[#CFCAC0]">Guiding Pillars</p>
            <button
              type="button"
              onClick={addPillar}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-white/15 px-3 py-1.5 text-xs font-medium text-[#E6E2D8] transition-colors hover:border-[#C8A24A] hover:text-[#C8A24A]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Pillar</span>
            </button>
          </div>

          <div className="space-y-4">
            {form.about_pillars.map((pillar, index) => (
              <div
                key={index}
                className="grid gap-3 border-b border-white/10 pb-4 sm:grid-cols-12 sm:items-start"
              >
                <div className="sm:col-span-4">
                  <input
                    type="text"
                    placeholder="Pillar title"
                    value={pillar.title}
                    onChange={(e) => updatePillar(index, {title: e.target.value})}
                    className="min-h-[40px] w-full border border-white/15 bg-[#0B0B0E] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-7">
                  <input
                    type="text"
                    placeholder="Brief description"
                    value={pillar.description}
                    onChange={(e) => updatePillar(index, {description: e.target.value})}
                    className="min-h-[40px] w-full border border-white/15 bg-[#0B0B0E] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-1 sm:flex sm:justify-end">
                  <button
                    type="button"
                    aria-label="Remove pillar"
                    onClick={() => removePillar(index)}
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-white/10 text-[#A8A49C] transition-colors hover:border-red-400/50 hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border border-white/10 bg-[#111114] p-6">
        <h3 className="font-sans text-sm font-semibold text-[#C8A24A]">
          Section Visibility
        </h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {key: 'show_about_section' as const, label: 'About Us Section'},
            {key: 'show_founder_section' as const, label: 'Founder Section'},
            {key: 'show_partners_section' as const, label: 'Business Partners Section'},
            {key: 'show_team_section' as const, label: 'Team Members Section'},
            {key: 'show_contact_section' as const, label: 'Contact & Enquiries Section'},
          ].map((item) => (
            <label
              key={item.key}
              className="flex min-h-[44px] cursor-pointer items-center gap-3 border border-white/10 bg-[#0B0B0E] px-4 py-2.5 text-sm text-[#E6E2D8]"
            >
              <input
                type="checkbox"
                checked={form[item.key]}
                onChange={(e) => updateField(item.key, e.target.checked)}
                className="h-4 w-4 accent-[#C8A24A]"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </section>
    </form>
  );
}
