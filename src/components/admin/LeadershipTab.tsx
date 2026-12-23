import {useState, type FormEvent} from 'react';
import {AlertCircle, CheckCircle2, Pencil, Plus, Trash2, X} from 'lucide-react';
import {
  deleteLeadershipProfile,
  saveLeadershipProfile,
} from '../../services/contentService';
import type {LeadershipProfile, ProfileType} from '../../types/content';
import {SafeImage} from '../SafeImage';
import {ImageUploadField} from './ImageUploadField';

interface LeadershipTabProps {
  profiles: LeadershipProfile[];
  onRefresh: () => Promise<void>;
}

const EMPTY_PROFILE = (profileType: ProfileType): Omit<LeadershipProfile, 'id'> => ({
  profile_type: profileType,
  full_name: '',
  role_title: '',
  bio: '',
  quote: '',
  email: '',
  phone: '',
  photo_url: '',
  display_order: 1,
  is_visible: true,
});

export function LeadershipTab({profiles, onRefresh}: LeadershipTabProps) {
  const [filterType, setFilterType] = useState<'all' | ProfileType>('all');
  const [editing, setEditing] = useState<(Omit<LeadershipProfile, 'id'> & {id?: string}) | null>(
    null
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const visibleProfiles =
    filterType === 'all'
      ? profiles
      : profiles.filter((profile) => profile.profile_type === filterType);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setError(null);
    setStatus(null);
    setSaving(true);
    try {
      await saveLeadershipProfile(editing);
      await onRefresh();
      setStatus(editing.id ? 'Profile updated in Supabase.' : 'Profile added to Supabase.');
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save leadership profile.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setError(null);
    setStatus(null);
    setDeleting(id);
    try {
      await deleteLeadershipProfile(id);
      await onRefresh();
      setConfirmDeleteId(null);
      setStatus('Profile deleted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete profile.');
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#F4F1EA]">
            Founder & Business Partners
          </h2>
          <p className="mt-1 text-sm text-[#A8A49C]">
            Manage founder biographies, executive partner details, quotes, and portraits.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setError(null);
              setStatus(null);
              setEditing(EMPTY_PROFILE('founder'));
            }}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border border-[#C8A24A]/60 px-4 py-2 text-xs font-semibold text-[#C8A24A] transition-colors hover:bg-[#C8A24A] hover:text-[#09090B]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Founder</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setStatus(null);
              setEditing(EMPTY_PROFILE('partner'));
            }}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 bg-[#C8A24A] px-4 py-2 text-xs font-semibold text-[#09090B] transition-colors hover:bg-[#DFBE6F]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Partner</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1 border border-white/10 bg-[#111114] p-1 w-fit">
        {(['all', 'founder', 'partner'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilterType(tab)}
            className={`cursor-pointer px-4 py-2 text-xs font-medium capitalize transition-colors ${
              filterType === tab
                ? 'bg-[#C8A24A] text-[#09090B]'
                : 'text-[#A8A49C] hover:text-[#F4F1EA]'
            }`}
          >
            {tab === 'all' ? 'All Profiles' : tab === 'founder' ? 'Founders' : 'Partners'}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 border border-red-400/35 bg-red-950/30 px-4 py-3 text-sm text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {status && (
        <div role="status" className="flex items-start gap-2.5 border border-[#C8A24A]/45 bg-[#C8A24A]/10 px-4 py-3 text-sm text-[#F4E6C1]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A24A]" />
          <span>{status}</span>
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-5 border border-[#C8A24A]/40 bg-[#111114] p-6"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h3 className="font-display text-2xl font-semibold text-[#F4F1EA]">
              {editing.id ? 'Edit Profile' : `New ${editing.profile_type === 'founder' ? 'Founder' : 'Partner'} Profile`}
            </h3>
            <button
              type="button"
              aria-label="Close editor"
              onClick={() => setEditing(null)}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 text-[#A8A49C] hover:text-[#F4F1EA]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
                Profile Type
              </label>
              <select
                value={editing.profile_type}
                onChange={(e) =>
                  setEditing({...editing, profile_type: e.target.value as ProfileType})
                }
                className="min-h-[42px] w-full border border-white/15 bg-[#0B0B0E] px-3 py-2 text-sm text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
              >
                <option value="founder">Founder</option>
                <option value="partner">Business Partner</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
                Display Order
              </label>
              <input
                type="number"
                value={editing.display_order}
                onChange={(e) =>
                  setEditing({...editing, display_order: Number(e.target.value) || 0})
                }
                className="min-h-[42px] w-full border border-white/15 bg-[#0B0B0E] px-3 py-2 text-sm text-[#F4F1EA] tabular-nums focus:border-[#C8A24A] focus:outline-none"
              />
            </div>
            <label className="flex min-h-[42px] cursor-pointer items-center gap-3 self-end border border-white/15 bg-[#0B0B0E] px-3.5 text-sm text-[#E6E2D8]">
              <input
                type="checkbox"
                checked={editing.is_visible}
                onChange={(e) => setEditing({...editing, is_visible: e.target.checked})}
                className="h-4 w-4 accent-[#C8A24A]"
              />
              <span>Visible on website</span>
            </label>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={editing.full_name}
                onChange={(e) => setEditing({...editing, full_name: e.target.value})}
                className="min-h-[42px] w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2 text-sm text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
                Role / Title
              </label>
              <input
                type="text"
                required
                value={editing.role_title}
                onChange={(e) => setEditing({...editing, role_title: e.target.value})}
                className="min-h-[42px] w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2 text-sm text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
                Email (Optional)
              </label>
              <input
                type="email"
                value={editing.email}
                onChange={(e) => setEditing({...editing, email: e.target.value})}
                className="min-h-[42px] w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2 text-sm text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
                Phone (Optional)
              </label>
              <input
                type="tel"
                value={editing.phone}
                onChange={(e) => setEditing({...editing, phone: e.target.value})}
                className="min-h-[42px] w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2 text-sm text-[#F4F1EA] tabular-nums focus:border-[#C8A24A] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
              Biography
            </label>
            <textarea
              rows={4}
              value={editing.bio}
              onChange={(e) => setEditing({...editing, bio: e.target.value})}
              className="w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
              Executive Statement / Quote (Optional)
            </label>
            <textarea
              rows={2}
              value={editing.quote}
              onChange={(e) => setEditing({...editing, quote: e.target.value})}
              className="w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
            />
          </div>

          <ImageUploadField
            label="Profile Portrait"
            value={editing.photo_url}
            folder="leadership"
            aspectClass="h-32 w-24"
            onChange={(url) => setEditing({...editing, photo_url: url})}
          />

          <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[42px] cursor-pointer items-center justify-center bg-[#C8A24A] px-6 py-2 text-xs font-semibold text-[#09090B] hover:bg-[#DFBE6F] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="inline-flex min-h-[42px] cursor-pointer items-center justify-center border border-white/15 px-5 py-2 text-xs font-medium text-[#CFCAC0] hover:text-[#F4F1EA]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {visibleProfiles.length === 0 ? (
        <div className="border border-white/10 bg-[#111114] p-10 text-center">
          <p className="text-sm text-[#A8A49C]">
            No leadership profiles added in Supabase yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleProfiles.map((profile) => (
            <div
              key={profile.id}
              className="flex gap-4 border border-white/10 bg-[#111114] p-5"
            >
              <div className="h-24 w-20 shrink-0 overflow-hidden border border-white/10 bg-[#0A0A0D]">
                <SafeImage
                  src={profile.photo_url}
                  alt={profile.full_name}
                  fallbackLabel={profile.full_name}
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#A8A49C]">
                    <span className="capitalize text-[#C8A24A]">{profile.profile_type}</span>
                    <span aria-hidden="true">·</span>
                    <span>{profile.is_visible ? 'Visible' : 'Hidden'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">Order {profile.display_order}</span>
                  </div>
                  <h3 className="mt-1 truncate font-display text-xl font-semibold text-[#F4F1EA]">
                    {profile.full_name}
                  </h3>
                  <p className="truncate text-xs text-[#CFCAC0]">{profile.role_title}</p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(profile)}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 border border-white/15 px-3 py-1 text-xs font-medium text-[#E6E2D8] hover:border-[#C8A24A] hover:text-[#C8A24A]"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>Edit</span>
                  </button>

                  {confirmDeleteId === profile.id ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={deleting === profile.id}
                        onClick={() => handleDelete(profile.id)}
                        className="inline-flex min-h-[34px] cursor-pointer items-center bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-60"
                      >
                        {deleting === profile.id ? 'Deleting...' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="inline-flex min-h-[34px] cursor-pointer items-center border border-white/15 px-2.5 py-1 text-xs text-[#A8A49C]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(profile.id)}
                      className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 border border-white/15 px-3 py-1 text-xs font-medium text-[#A8A49C] hover:border-red-400/50 hover:text-red-300"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
