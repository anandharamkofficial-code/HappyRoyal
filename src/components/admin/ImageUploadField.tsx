import {useRef, useState, type ChangeEvent} from 'react';
import {AlertCircle, Trash2, Upload} from 'lucide-react';
import {uploadMediaImage} from '../../services/contentService';
import {SafeImage} from '../SafeImage';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  folder: 'site' | 'leadership' | 'team';
  aspectClass?: string;
  onChange: (url: string) => void;
}

export function ImageUploadField({
  label,
  value,
  folder,
  aspectClass = 'h-28 w-28',
  onChange,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);
    try {
      const publicUrl = await uploadMediaImage(file, folder, value);
      onChange(publicUrl);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to upload image to Supabase Storage.'
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div className="space-y-3">
      <label className="block text-xs font-medium text-[#CFCAC0]">{label}</label>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div
          className={`shrink-0 overflow-hidden border border-white/15 bg-[#0A0A0D] ${aspectClass}`}
        >
          <SafeImage
            src={value}
            alt={label}
            fallbackLabel="No Photo"
            variant={folder === 'site' ? 'landscape' : 'portrait'}
            className="h-full w-full object-cover object-top"
          />
        </div>

        <div className="flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileSelect}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 border border-[#C8A24A]/60 bg-[#C8A24A]/10 px-4 py-2 text-xs font-semibold text-[#C8A24A] transition-colors hover:bg-[#C8A24A] hover:text-[#09090B] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
            </button>

            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border border-white/15 px-3 py-2 text-xs font-medium text-[#A8A49C] transition-colors hover:border-red-400/50 hover:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>

          <div>
            <input
              type="url"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Or paste an image URL (https://...)"
              className="min-h-[40px] w-full border border-white/15 bg-[#0B0B0E] px-3 py-2 text-xs text-[#F4F1EA] placeholder:text-[#6E6B64] focus:border-[#C8A24A] focus:outline-none"
            />
          </div>
          <p className="text-xs text-[#8C8880]">
            JPEG, PNG, or WebP · Max 5 MB · Uploaded to Supabase bucket happy-royal-media.
          </p>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 border border-red-400/35 bg-red-950/30 px-3 py-2 text-xs text-red-200"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
