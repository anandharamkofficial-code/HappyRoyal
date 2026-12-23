import {
  DEFAULT_ABOUT_IMAGE,
  DEFAULT_CONTACT_INFO,
  DEFAULT_HERO_IMAGE,
  DEFAULT_LEADERSHIP,
  DEFAULT_SITE_CONTENT,
  DEFAULT_TEAM_MEMBERS,
} from '../data/defaultContent';
import {
  extractStoragePathFromUrl,
  isSupabaseConfigured,
  STORAGE_BUCKET,
  supabase,
} from '../lib/supabase';
import {
  isValidEmail,
  sanitizeExternalLink,
  sanitizeUrl,
  validateImageFile,
} from '../lib/validation';
import type {
  AboutPillar,
  AdminUser,
  ContactInfo,
  Enquiry,
  EnquiryStatus,
  HappyRoyalDataset,
  LeadershipProfile,
  NewEnquiryInput,
  SiteContent,
  SocialLinks,
  TeamMember,
} from '../types/content';

function normalizePillars(raw: unknown): AboutPillar[] {
  if (!Array.isArray(raw)) return DEFAULT_SITE_CONTENT.about_pillars;
  return raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const record = item as Record<string, unknown>;
      const title = typeof record.title === 'string' ? record.title.trim() : '';
      const description = typeof record.description === 'string' ? record.description.trim() : '';
      if (!title && !description) return null;
      return {title, description};
    })
    .filter((entry): entry is AboutPillar => entry !== null);
}

function normalizeSocialLinks(raw: unknown): SocialLinks {
  const source = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    linkedin: typeof source.linkedin === 'string' ? source.linkedin : '',
    instagram: typeof source.instagram === 'string' ? source.instagram : '',
    facebook: typeof source.facebook === 'string' ? source.facebook : '',
    twitter: typeof source.twitter === 'string' ? source.twitter : '',
    youtube: typeof source.youtube === 'string' ? source.youtube : '',
    website: typeof source.website === 'string' ? source.website : '',
  };
}

function mapSiteContent(row: Record<string, unknown>): SiteContent {
  return {
    id: 1,
    brand_name: String(row.brand_name ?? DEFAULT_SITE_CONTENT.brand_name),
    hero_eyebrow: String(row.hero_eyebrow ?? DEFAULT_SITE_CONTENT.hero_eyebrow),
    hero_title: String(row.hero_title ?? DEFAULT_SITE_CONTENT.hero_title),
    hero_subtitle: String(row.hero_subtitle ?? DEFAULT_SITE_CONTENT.hero_subtitle),
    hero_cta_label: String(row.hero_cta_label ?? DEFAULT_SITE_CONTENT.hero_cta_label),
    hero_image_url: sanitizeUrl(String(row.hero_image_url ?? '')) || DEFAULT_HERO_IMAGE,
    about_heading: String(row.about_heading ?? DEFAULT_SITE_CONTENT.about_heading),
    about_lead: String(row.about_lead ?? DEFAULT_SITE_CONTENT.about_lead),
    about_body: String(row.about_body ?? DEFAULT_SITE_CONTENT.about_body),
    about_image_url: sanitizeUrl(String(row.about_image_url ?? '')) || DEFAULT_ABOUT_IMAGE,
    about_pillars: normalizePillars(row.about_pillars),
    show_about_section:
      typeof row.show_about_section === 'boolean' ? row.show_about_section : true,
    show_founder_section:
      typeof row.show_founder_section === 'boolean' ? row.show_founder_section : true,
    show_partners_section:
      typeof row.show_partners_section === 'boolean' ? row.show_partners_section : true,
    show_team_section:
      typeof row.show_team_section === 'boolean' ? row.show_team_section : true,
    show_contact_section:
      typeof row.show_contact_section === 'boolean' ? row.show_contact_section : true,
    footer_note: String(row.footer_note ?? DEFAULT_SITE_CONTENT.footer_note),
    updated_at: typeof row.updated_at === 'string' ? row.updated_at : undefined,
  };
}

function mapContactInfo(row: Record<string, unknown>): ContactInfo {
  return {
    id: 1,
    primary_email: String(row.primary_email ?? ''),
    secondary_email: String(row.secondary_email ?? ''),
    primary_phone: String(row.primary_phone ?? ''),
    secondary_phone: String(row.secondary_phone ?? ''),
    whatsapp_number: String(row.whatsapp_number ?? ''),
    office_address: String(row.office_address ?? ''),
    business_hours: String(row.business_hours ?? ''),
    social_links: normalizeSocialLinks(row.social_links),
    updated_at: typeof row.updated_at === 'string' ? row.updated_at : undefined,
  };
}

function requireClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to enable database operations.'
    );
  }
  return supabase;
}

export async function fetchPublicDataset(): Promise<{
  data: HappyRoyalDataset;
  source: 'supabase' | 'defaults';
  error?: string;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      data: {
        siteContent: DEFAULT_SITE_CONTENT,
        leadership: DEFAULT_LEADERSHIP,
        teamMembers: DEFAULT_TEAM_MEMBERS,
        contactInfo: DEFAULT_CONTACT_INFO,
      },
      source: 'defaults',
    };
  }

  try {
    const [siteRes, leadershipRes, teamRes, contactRes] = await Promise.all([
      supabase.from('site_content').select('*').eq('id', 1).maybeSingle(),
      supabase
        .from('leadership_profiles')
        .select('*')
        .eq('is_visible', true)
        .order('display_order', {ascending: true})
        .order('created_at', {ascending: true}),
      supabase
        .from('team_members')
        .select('*')
        .eq('is_visible', true)
        .order('display_order', {ascending: true})
        .order('created_at', {ascending: true}),
      supabase.from('contact_info').select('*').eq('id', 1).maybeSingle(),
    ]);

    const firstError = siteRes.error || leadershipRes.error || teamRes.error || contactRes.error;
    if (firstError) {
      throw firstError;
    }

    return {
      data: {
        siteContent: siteRes.data
          ? mapSiteContent(siteRes.data as Record<string, unknown>)
          : DEFAULT_SITE_CONTENT,
        leadership: (leadershipRes.data ?? []) as LeadershipProfile[],
        teamMembers: (teamRes.data ?? []) as TeamMember[],
        contactInfo: contactRes.data
          ? mapContactInfo(contactRes.data as Record<string, unknown>)
          : DEFAULT_CONTACT_INFO,
      },
      source: 'supabase',
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to load live website data from Supabase.';
    return {
      data: {
        siteContent: DEFAULT_SITE_CONTENT,
        leadership: DEFAULT_LEADERSHIP,
        teamMembers: DEFAULT_TEAM_MEMBERS,
        contactInfo: DEFAULT_CONTACT_INFO,
      },
      source: 'defaults',
      error: message,
    };
  }
}

export async function fetchAdminDataset(): Promise<HappyRoyalDataset & {enquiries: Enquiry[]}> {
  const client = requireClient();

  const [siteRes, leadershipRes, teamRes, contactRes, enquiriesRes] = await Promise.all([
    client.from('site_content').select('*').eq('id', 1).maybeSingle(),
    client
      .from('leadership_profiles')
      .select('*')
      .order('display_order', {ascending: true})
      .order('created_at', {ascending: true}),
    client
      .from('team_members')
      .select('*')
      .order('display_order', {ascending: true})
      .order('created_at', {ascending: true}),
    client.from('contact_info').select('*').eq('id', 1).maybeSingle(),
    client.from('enquiries').select('*').order('created_at', {ascending: false}),
  ]);

  const err =
    siteRes.error ||
    leadershipRes.error ||
    teamRes.error ||
    contactRes.error ||
    enquiriesRes.error;
  if (err) {
    throw new Error(err.message);
  }

  return {
    siteContent: siteRes.data
      ? mapSiteContent(siteRes.data as Record<string, unknown>)
      : DEFAULT_SITE_CONTENT,
    leadership: (leadershipRes.data ?? []) as LeadershipProfile[],
    teamMembers: (teamRes.data ?? []) as TeamMember[],
    contactInfo: contactRes.data
      ? mapContactInfo(contactRes.data as Record<string, unknown>)
      : DEFAULT_CONTACT_INFO,
    enquiries: (enquiriesRes.data ?? []) as Enquiry[],
  };
}

export async function verifyAdminRecord(userId: string): Promise<AdminUser | null> {
  const client = requireClient();
  const {data, error} = await client
    .from('admin_users')
    .select('user_id, email, role, full_name')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    if (error.message.includes('admin_users')) {
      throw new Error(
        'Database table public.admin_users is missing or inaccessible. Run supabase/schema.sql in the Supabase SQL Editor first.'
      );
    }
    throw new Error(error.message);
  }
  return (data as AdminUser | null) ?? null;
}

export async function signInAdmin(email: string, password: string): Promise<AdminUser> {
  const client = requireClient();
  const normalizedEmail = email.trim().toLowerCase();

  if (!isValidEmail(normalizedEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!password) {
    throw new Error('Please enter your password.');
  }

  const {data, error} = await client.auth.signInWithPassword({
    email: normalizedEmail,
    password,
  });

  if (error || !data.user) {
    throw new Error(error?.message || 'Sign-in failed. Please verify your credentials.');
  }

  const adminRecord = await verifyAdminRecord(data.user.id);
  if (!adminRecord) {
    await client.auth.signOut();
    throw new Error(
      'This account is authenticated but not authorized in public.admin_users. Grant admin access in Supabase SQL Editor first.'
    );
  }

  return adminRecord;
}

export async function signOutAdmin(): Promise<void> {
  if (!supabase) return;
  const {error} = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

export async function saveSiteContent(
  content: SiteContent,
  adminUserId: string
): Promise<SiteContent> {
  const client = requireClient();
  if (!content.brand_name.trim()) {
    throw new Error('Brand name is required.');
  }

  const payload = {
    id: 1,
    brand_name: content.brand_name.trim(),
    hero_eyebrow: content.hero_eyebrow.trim(),
    hero_title: content.hero_title.trim(),
    hero_subtitle: content.hero_subtitle.trim(),
    hero_cta_label: content.hero_cta_label.trim(),
    hero_image_url: sanitizeUrl(content.hero_image_url),
    about_heading: content.about_heading.trim(),
    about_lead: content.about_lead.trim(),
    about_body: content.about_body.trim(),
    about_image_url: sanitizeUrl(content.about_image_url),
    about_pillars: content.about_pillars
      .map((p) => ({title: p.title.trim(), description: p.description.trim()}))
      .filter((p) => p.title || p.description),
    show_about_section: content.show_about_section,
    show_founder_section: content.show_founder_section,
    show_partners_section: content.show_partners_section,
    show_team_section: content.show_team_section,
    show_contact_section: content.show_contact_section,
    footer_note: content.footer_note.trim(),
    updated_by: adminUserId,
  };

  const {data, error} = await client
    .from('site_content')
    .upsert(payload, {onConflict: 'id'})
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return mapSiteContent(data as Record<string, unknown>);
}

export async function saveLeadershipProfile(
  profile: Omit<LeadershipProfile, 'id'> & {id?: string}
): Promise<LeadershipProfile> {
  const client = requireClient();
  if (!profile.full_name.trim() || !profile.role_title.trim()) {
    throw new Error('Full name and role title are required.');
  }
  if (profile.email.trim() && !isValidEmail(profile.email.trim())) {
    throw new Error('Please provide a valid email address.');
  }

  const payload = {
    profile_type: profile.profile_type,
    full_name: profile.full_name.trim(),
    role_title: profile.role_title.trim(),
    bio: profile.bio.trim(),
    quote: profile.quote.trim(),
    email: profile.email.trim(),
    phone: profile.phone.trim(),
    photo_url: sanitizeUrl(profile.photo_url),
    display_order: Number.isFinite(profile.display_order) ? profile.display_order : 0,
    is_visible: profile.is_visible,
  };

  const isExisting = Boolean(profile.id && !profile.id.startsWith('default-'));
  const query = isExisting
    ? client.from('leadership_profiles').update(payload).eq('id', profile.id!).select('*').single()
    : client.from('leadership_profiles').insert(payload).select('*').single();

  const {data, error} = await query;
  if (error) throw new Error(error.message);
  return data as LeadershipProfile;
}

export async function deleteLeadershipProfile(id: string): Promise<void> {
  const client = requireClient();
  const {error} = await client.from('leadership_profiles').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function saveTeamMember(
  member: Omit<TeamMember, 'id'> & {id?: string}
): Promise<TeamMember> {
  const client = requireClient();
  if (!member.full_name.trim() || !member.role_title.trim()) {
    throw new Error('Team member name and role title are required.');
  }
  if (member.email.trim() && !isValidEmail(member.email.trim())) {
    throw new Error('Please provide a valid email address.');
  }

  const payload = {
    full_name: member.full_name.trim(),
    role_title: member.role_title.trim(),
    department: member.department.trim(),
    bio: member.bio.trim(),
    email: member.email.trim(),
    phone: member.phone.trim(),
    linkedin_url: sanitizeExternalLink(member.linkedin_url),
    photo_url: sanitizeUrl(member.photo_url),
    display_order: Number.isFinite(member.display_order) ? member.display_order : 0,
    is_visible: member.is_visible,
  };

  const isExisting = Boolean(member.id && !member.id.startsWith('default-'));
  const query = isExisting
    ? client.from('team_members').update(payload).eq('id', member.id!).select('*').single()
    : client.from('team_members').insert(payload).select('*').single();

  const {data, error} = await query;
  if (error) throw new Error(error.message);
  return data as TeamMember;
}

export async function deleteTeamMember(id: string): Promise<void> {
  const client = requireClient();
  const {error} = await client.from('team_members').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function saveContactInfo(
  contact: ContactInfo,
  adminUserId: string
): Promise<ContactInfo> {
  const client = requireClient();
  if (contact.primary_email.trim() && !isValidEmail(contact.primary_email.trim())) {
    throw new Error('Primary email address is invalid.');
  }
  if (contact.secondary_email.trim() && !isValidEmail(contact.secondary_email.trim())) {
    throw new Error('Secondary email address is invalid.');
  }

  const sanitizedLinks: SocialLinks = {
    linkedin: sanitizeExternalLink(contact.social_links.linkedin),
    instagram: sanitizeExternalLink(contact.social_links.instagram),
    facebook: sanitizeExternalLink(contact.social_links.facebook),
    twitter: sanitizeExternalLink(contact.social_links.twitter),
    youtube: sanitizeExternalLink(contact.social_links.youtube),
    website: sanitizeExternalLink(contact.social_links.website),
  };

  const payload = {
    id: 1,
    primary_email: contact.primary_email.trim(),
    secondary_email: contact.secondary_email.trim(),
    primary_phone: contact.primary_phone.trim(),
    secondary_phone: contact.secondary_phone.trim(),
    whatsapp_number: contact.whatsapp_number.trim(),
    office_address: contact.office_address.trim(),
    business_hours: contact.business_hours.trim(),
    social_links: sanitizedLinks,
    updated_by: adminUserId,
  };

  const {data, error} = await client
    .from('contact_info')
    .upsert(payload, {onConflict: 'id'})
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return mapContactInfo(data as Record<string, unknown>);
}

export async function submitEnquiry(input: NewEnquiryInput): Promise<void> {
  const client = requireClient();
  const fullName = input.full_name.trim();
  const email = input.email.trim();
  const phone = input.phone.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (fullName.length < 2) {
    throw new Error('Please enter your full name.');
  }
  if (!isValidEmail(email)) {
    throw new Error('Please enter a valid email address.');
  }
  if (message.length < 5) {
    throw new Error('Please enter a brief message (at least 5 characters).');
  }

  const {error} = await client.from('enquiries').insert({
    full_name: fullName,
    email,
    phone,
    subject,
    message,
    status: 'new',
    internal_notes: null,
  });

  if (error) throw new Error(error.message);
}

export async function updateEnquiry(
  id: string,
  status: EnquiryStatus,
  internalNotes: string
): Promise<Enquiry> {
  const client = requireClient();
  const {data, error} = await client
    .from('enquiries')
    .update({
      status,
      internal_notes: internalNotes.trim() || null,
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as Enquiry;
}

export async function deleteEnquiry(id: string): Promise<void> {
  const client = requireClient();
  const {error} = await client.from('enquiries').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function uploadMediaImage(
  file: File,
  folder: 'site' | 'leadership' | 'team',
  previousUrl?: string
): Promise<string> {
  const client = requireClient();
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const extension =
    file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const fileId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const objectPath = `${folder}/${fileId}.${extension}`;

  const {error: uploadError} = await client.storage
    .from(STORAGE_BUCKET)
    .upload(objectPath, file, {
      contentType: file.type,
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const {data: publicData} = client.storage.from(STORAGE_BUCKET).getPublicUrl(objectPath);
  const publicUrl = publicData.publicUrl;

  if (previousUrl) {
    const oldPath = extractStoragePathFromUrl(previousUrl);
    if (oldPath && oldPath !== objectPath) {
      try {
        await client.storage.from(STORAGE_BUCKET).remove([oldPath]);
      } catch {
        // Keep the newly uploaded image URL even if deleting the old asset fails.
      }
    }
  }

  return publicUrl;
}
