export interface AboutPillar {
  title: string;
  description: string;
}

export interface SocialLinks {
  linkedin: string;
  instagram: string;
  facebook: string;
  twitter: string;
  youtube: string;
  website: string;
}

export interface SiteContent {
  id: number;
  brand_name: string;
  hero_eyebrow: string;
  hero_title: string;
  hero_subtitle: string;
  hero_cta_label: string;
  hero_image_url: string;
  about_heading: string;
  about_lead: string;
  about_body: string;
  about_image_url: string;
  about_pillars: AboutPillar[];
  show_about_section: boolean;
  show_founder_section: boolean;
  show_partners_section: boolean;
  show_team_section: boolean;
  show_contact_section: boolean;
  footer_note: string;
  updated_at?: string;
}

export type ProfileType = 'founder' | 'partner';

export interface LeadershipProfile {
  id: string;
  profile_type: ProfileType;
  full_name: string;
  role_title: string;
  bio: string;
  quote: string;
  email: string;
  phone: string;
  photo_url: string;
  display_order: number;
  is_visible: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface TeamMember {
  id: string;
  full_name: string;
  role_title: string;
  department: string;
  bio: string;
  email: string;
  phone: string;
  linkedin_url: string;
  photo_url: string;
  display_order: number;
  is_visible: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ContactInfo {
  id: number;
  primary_email: string;
  secondary_email: string;
  primary_phone: string;
  secondary_phone: string;
  whatsapp_number: string;
  office_address: string;
  business_hours: string;
  social_links: SocialLinks;
  updated_at?: string;
}

export type EnquiryStatus = 'new' | 'in_review' | 'resolved';

export interface Enquiry {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  internal_notes: string | null;
  created_at: string;
  updated_at?: string;
}

export interface AdminUser {
  user_id: string;
  email: string;
  role: 'admin' | 'super_admin';
  full_name: string | null;
}

export interface HappyRoyalDataset {
  siteContent: SiteContent;
  leadership: LeadershipProfile[];
  teamMembers: TeamMember[];
  contactInfo: ContactInfo;
}

export interface NewEnquiryInput {
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}
