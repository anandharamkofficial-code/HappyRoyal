import {createClient, type SupabaseClient} from '@supabase/supabase-js';

function stripSurroundingQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function isPlaceholder(value: string): boolean {
  const upper = value.toUpperCase();
  return (
    upper.includes('YOUR_PROJECT_REF') ||
    upper.includes('YOUR_SUPABASE_') ||
    upper.includes('MY_SUPABASE_') ||
    upper.includes('PLACEHOLDER') ||
    upper === 'YOUR-PROJECT.SUPABASE.CO'
  );
}

function isSecretKey(value: string): boolean {
  return value.startsWith('sb_secret_');
}

function isDashboardUrl(value: string): boolean {
  try {
    const parsed = new URL(
      /^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}`
    );
    const host = parsed.hostname.toLowerCase();
    return (
      (host === 'supabase.com' || host === 'app.supabase.com') &&
      (parsed.pathname.includes('/dashboard') ||
        parsed.pathname.includes('/project') ||
        parsed.pathname.includes('/sql'))
    );
  } catch {
    return false;
  }
}

function isPostgresConnectionString(value: string): boolean {
  return /^postgres(ql)?:\/\//i.test(value);
}

function hasEnvKeyPrefix(value: string, keyName: string): boolean {
  return value.toUpperCase().startsWith(`${keyName}=`);
}

function looksLikeApiKey(value: string): boolean {
  return value.startsWith('sb_publishable_') || value.startsWith('sb_secret_') || value.startsWith('eyJ');
}

export function normalizeSupabaseUrl(raw: string): string | null {
  const cleaned = stripSurroundingQuotes(raw).replace(/\/+$/, '');
  if (
    !cleaned ||
    isPlaceholder(cleaned) ||
    hasEnvKeyPrefix(cleaned, 'VITE_SUPABASE_URL') ||
    isPostgresConnectionString(cleaned) ||
    looksLikeApiKey(cleaned) ||
    isDashboardUrl(cleaned)
  ) {
    return null;
  }

  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(cleaned);
  const candidate =
    !hasScheme && /^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?(\/.*)?$/i.test(cleaned)
      ? `https://${cleaned}`
      : cleaned;

  try {
    const parsed = new URL(candidate);
    if (!parsed.hostname) return null;

    const isLocalHttp =
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');

    if (parsed.protocol !== 'https:' && !isLocalHttp) {
      return null;
    }

    const host = parsed.hostname.toLowerCase();
    const isSupabaseHosted =
      host.endsWith('.supabase.co') || host.endsWith('.supabase.in');

    if (isSupabaseHosted) {
      return parsed.origin;
    }

    const pathname = parsed.pathname.replace(/\/+$/, '');
    return `${parsed.origin}${pathname}`;
  } catch {
    return null;
  }
}

const rawUrlValue = import.meta.env?.VITE_SUPABASE_URL ?? '';
const rawKeyValue = import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY ?? '';

const supabaseUrl = normalizeSupabaseUrl(rawUrlValue);
const supabasePublishableKey = stripSurroundingQuotes(rawKeyValue);

const hasValidKey =
  supabasePublishableKey.length > 0 &&
  !isPlaceholder(supabasePublishableKey) &&
  !isSecretKey(supabasePublishableKey) &&
  !hasEnvKeyPrefix(supabasePublishableKey, 'VITE_SUPABASE_PUBLISHABLE_KEY') &&
  !/^https?:\/\//i.test(supabasePublishableKey);

function createSafeClient(): SupabaseClient | null {
  if (!supabaseUrl || !hasValidKey) {
    return null;
  }
  try {
    return createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  } catch {
    return null;
  }
}

export const supabase: SupabaseClient | null = createSafeClient();
export const isSupabaseConfigured: boolean = supabase !== null;

export const STORAGE_BUCKET = 'happy-royal-media';

export function getSupabaseConfigMessage(): string {
  const cleanedRawUrl = stripSurroundingQuotes(rawUrlValue);

  if (isSecretKey(supabasePublishableKey)) {
    return 'A Supabase secret key (sb_secret_*) was detected in VITE_SUPABASE_PUBLISHABLE_KEY. Never expose secret keys in frontend code—replace it with your publishable (sb_publishable_*) or anon public key.';
  }

  if (!cleanedRawUrl && !supabasePublishableKey) {
    return 'VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are not set in this environment.';
  }

  if (!cleanedRawUrl) {
    return 'VITE_SUPABASE_URL is missing. Add your HTTPS Supabase project URL from Project Settings -> API.';
  }

  if (!supabaseUrl) {
    if (hasEnvKeyPrefix(cleanedRawUrl, 'VITE_SUPABASE_URL')) {
      return 'VITE_SUPABASE_URL includes "VITE_SUPABASE_URL=" inside its value. Enter only the HTTPS project URL.';
    }
    if (isDashboardUrl(cleanedRawUrl)) {
      return 'VITE_SUPABASE_URL is currently set to a Supabase Dashboard or SQL Editor URL. Use the Project API URL from Project Settings -> Data API / API instead (https://<project-ref>.supabase.co).';
    }
    if (isPostgresConnectionString(cleanedRawUrl)) {
      return 'VITE_SUPABASE_URL contains a PostgreSQL connection string instead of an HTTPS project URL. Remove it immediately and use the HTTPS Project URL from Project Settings -> Data API / API.';
    }
    if (looksLikeApiKey(cleanedRawUrl)) {
      return 'VITE_SUPABASE_URL appears to contain an API key instead of a project URL. Make sure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are not swapped.';
    }
    if (isPlaceholder(cleanedRawUrl)) {
      return 'VITE_SUPABASE_URL is still set to a placeholder value. Replace it with your actual HTTPS Supabase project URL.';
    }
    if (/^http:\/\//i.test(cleanedRawUrl)) {
      return 'VITE_SUPABASE_URL must use https:// (not http://) for hosted Supabase projects.';
    }
    return 'VITE_SUPABASE_URL is invalid. Copy the Project URL from Supabase Dashboard -> Project Settings -> Data API / API (format: https://<project-ref>.supabase.co) with no quotes or extra paths.';
  }

  if (!supabasePublishableKey) {
    return 'VITE_SUPABASE_PUBLISHABLE_KEY is missing. Add your Supabase publishable or anon public key.';
  }

  if (hasEnvKeyPrefix(supabasePublishableKey, 'VITE_SUPABASE_PUBLISHABLE_KEY')) {
    return 'VITE_SUPABASE_PUBLISHABLE_KEY includes the variable name prefix inside its value. Enter only the key value.';
  }

  if (/^https?:\/\//i.test(supabasePublishableKey)) {
    return 'VITE_SUPABASE_PUBLISHABLE_KEY appears to contain a URL instead of a key. Make sure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are not swapped.';
  }

  if (isPlaceholder(supabasePublishableKey)) {
    return 'VITE_SUPABASE_PUBLISHABLE_KEY is still set to a placeholder value. Replace it with your actual Supabase publishable or anon public key.';
  }

  return 'Unable to initialize Supabase client with the current environment configuration.';
}

export function extractStoragePathFromUrl(url: string): string | null {
  if (!url || !supabaseUrl) return null;
  const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  const rawPath = url.slice(idx + marker.length).split(/[?#]/)[0] ?? '';
  return rawPath ? decodeURIComponent(rawPath) : null;
}
