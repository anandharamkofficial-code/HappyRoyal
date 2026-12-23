import {useState} from 'react';
import {AlertCircle, CheckCircle2, Search, Trash2} from 'lucide-react';
import {formatShortDate} from '../../lib/validation';
import {deleteEnquiry, updateEnquiry} from '../../services/contentService';
import type {Enquiry, EnquiryStatus} from '../../types/content';

interface EnquiriesTabProps {
  enquiries: Enquiry[];
  onRefresh: () => Promise<void>;
}

const STATUS_LABEL: Record<EnquiryStatus, string> = {
  new: 'New',
  in_review: 'In Review',
  resolved: 'Resolved',
};

export function EnquiriesTab({enquiries, onRefresh}: EnquiriesTabProps) {
  const [filter, setFilter] = useState<'all' | EnquiryStatus>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(enquiries[0]?.id ?? null);
  const [notesDraft, setNotesDraft] = useState<string>(enquiries[0]?.internal_notes ?? '');
  const [statusDraft, setStatusDraft] = useState<EnquiryStatus>(enquiries[0]?.status ?? 'new');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const filtered = enquiries.filter((item) => {
    if (filter !== 'all' && item.status !== filter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.full_name.toLowerCase().includes(q) ||
      item.email.toLowerCase().includes(q) ||
      item.subject.toLowerCase().includes(q) ||
      item.message.toLowerCase().includes(q)
    );
  });

  const selected = enquiries.find((item) => item.id === selectedId) ?? null;

  function selectEnquiry(item: Enquiry) {
    setSelectedId(item.id);
    setStatusDraft(item.status);
    setNotesDraft(item.internal_notes ?? '');
    setConfirmDeleteId(null);
    setError(null);
    setMessage(null);
  }

  async function handleSaveUpdate() {
    if (!selected) return;
    setError(null);
    setMessage(null);
    setSaving(true);
    try {
      await updateEnquiry(selected.id, statusDraft, notesDraft);
      await onRefresh();
      setMessage('Enquiry status updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update enquiry.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setError(null);
    setMessage(null);
    setSaving(true);
    try {
      await deleteEnquiry(id);
      await onRefresh();
      setConfirmDeleteId(null);
      if (selectedId === id) {
        setSelectedId(null);
      }
      setMessage('Enquiry deleted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete enquiry.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-white/10 pb-6">
        <h2 className="font-display text-3xl font-semibold text-[#F4F1EA]">
          Contact Enquiries
        </h2>
        <p className="mt-1 text-sm text-[#A8A49C] tabular-nums">
          {enquiries.length} total submissions stored in Supabase.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1 border border-white/10 bg-[#111114] p-1">
          {(['all', 'new', 'in_review', 'resolved'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`cursor-pointer px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === key
                  ? 'bg-[#C8A24A] text-[#09090B]'
                  : 'text-[#A8A49C] hover:text-[#F4F1EA]'
              }`}
            >
              {key === 'all' ? 'All' : STATUS_LABEL[key]}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8880]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search enquiries"
            className="min-h-[40px] w-full border border-white/15 bg-[#0B0B0E] pl-9 pr-3 text-xs text-[#F4F1EA] placeholder:text-[#6E6B64] focus:border-[#C8A24A] focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 border border-red-400/35 bg-red-950/30 px-4 py-3 text-sm text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {message && (
        <div role="status" className="flex items-start gap-2.5 border border-[#C8A24A]/45 bg-[#C8A24A]/10 px-4 py-3 text-sm text-[#F4E6C1]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A24A]" />
          <span>{message}</span>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="border border-white/10 bg-[#111114] p-10 text-center text-sm text-[#A8A49C]">
          No enquiries match the current filter.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="divide-y divide-white/10 border border-white/10 bg-[#111114] lg:col-span-5">
            {filtered.map((item) => {
              const active = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectEnquiry(item)}
                  className={`block w-full cursor-pointer p-4 text-left transition-colors ${
                    active ? 'bg-[#1B1A16]' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#8C8880]">
                    <span className="text-[#C8A24A]">{STATUS_LABEL[item.status]}</span>
                    <span className="font-mono tabular-nums">
                      {formatShortDate(item.created_at)}
                    </span>
                  </div>
                  <p className="mt-1.5 truncate text-sm font-semibold text-[#F4F1EA]">
                    {item.full_name}
                  </p>
                  <p className="truncate text-xs text-[#A8A49C]">
                    {item.subject || item.email}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="border border-white/10 bg-[#111114] p-6 lg:col-span-7">
            {selected ? (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-[#F4F1EA]">
                      {selected.full_name}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A8A49C]">
                      <span>{selected.email}</span>
                      {selected.phone && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{selected.phone}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatShortDate(selected.created_at)}
                      </span>
                    </div>
                  </div>

                  {confirmDeleteId === selected.id ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleDelete(selected.id)}
                        className="inline-flex min-h-[34px] cursor-pointer items-center bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-500"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="inline-flex min-h-[34px] cursor-pointer items-center border border-white/15 px-3 py-1 text-xs text-[#A8A49C]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selected.id)}
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 border border-white/15 px-3 py-1.5 text-xs text-[#A8A49C] hover:border-red-400/50 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>

                {selected.subject && (
                  <div>
                    <p className="text-xs text-[#8C8880]">Subject</p>
                    <p className="mt-1 text-sm font-medium text-[#F4F1EA]">
                      {selected.subject}
                    </p>
                  </div>
                )}

                <div>
                  <p className="text-xs text-[#8C8880]">Message</p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#E6E2D8]">
                    {selected.message}
                  </p>
                </div>

                <div className="space-y-4 border-t border-white/10 pt-5">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
                      Status
                    </label>
                    <select
                      value={statusDraft}
                      onChange={(e) => setStatusDraft(e.target.value as EnquiryStatus)}
                      className="min-h-[40px] w-full max-w-xs border border-white/15 bg-[#0B0B0E] px-3 py-2 text-sm text-[#F4F1EA] focus:border-[#C8A24A] focus:outline-none"
                    >
                      <option value="new">New</option>
                      <option value="in_review">In Review</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#CFCAC0]">
                      Internal Notes
                    </label>
                    <textarea
                      rows={3}
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Private admin notes (never visible publicly)"
                      className="w-full border border-white/15 bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#6E6B64] focus:border-[#C8A24A] focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveUpdate}
                    className="inline-flex min-h-[40px] cursor-pointer items-center justify-center bg-[#C8A24A] px-5 py-2 text-xs font-semibold text-[#09090B] hover:bg-[#DFBE6F] disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : 'Save Review Update'}
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#A8A49C]">
                Select an enquiry on the left to review details and update its status.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
