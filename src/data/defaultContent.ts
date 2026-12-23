import type {
  ContactInfo,
  HappyRoyalDataset,
  LeadershipProfile,
  SiteContent,
  TeamMember,
} from '../types/content';

export const DEFAULT_HERO_IMAGE = '/src/assets/images/hero_happy_royal_1798017180016.jpg';
export const DEFAULT_ABOUT_IMAGE = '/src/assets/images/about_executive_office_1798017180989.jpg';
export const DEFAULT_FOUNDER_IMAGE = '/src/assets/images/founder_portrait_studio_1798017180134.jpg';
export const DEFAULT_PARTNER_IMAGE = '/src/assets/images/partner_portrait_studio_1798017181246.jpg';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  id: 1,
  brand_name: 'Happy Royal',
  hero_eyebrow: 'Happy Royal',
  hero_title: 'Steadfast Leadership Built for Enduring Value',
  hero_subtitle:
    'Happy Royal unites executive stewardship, disciplined operations, and long-term business partnerships under one corporate house.',
  hero_cta_label: 'Start a Conversation',
  hero_image_url: DEFAULT_HERO_IMAGE,
  about_heading: 'Our House & Mandate',
  about_lead:
    'Guided by direct leadership accountability, measured governance, and enduring commercial relationships.',
  about_body:
    'This company overview is ready to be personalized with Happy Royal’s verified founding history, operating focus, and strategic commitments directly from the Admin Dashboard once connected to Supabase.',
  about_image_url: DEFAULT_ABOUT_IMAGE,
  about_pillars: [
    {
      title: 'Direct Stewardship',
      description:
        'Senior leadership remains personally involved in key commercial decisions and partner commitments.',
    },
    {
      title: 'Disciplined Governance',
      description:
        'Clear documentation, transparent communication, and structured execution anchor every engagement.',
    },
    {
      title: 'Long-Term Partnerships',
      description:
        'We prioritize durable relationships built on reliability, mutual respect, and aligned objectives.',
    },
  ],
  show_about_section: true,
  show_founder_section: true,
  show_partners_section: true,
  show_team_section: true,
  show_contact_section: true,
  footer_note: 'Happy Royal. All rights reserved.',
};

export const DEFAULT_LEADERSHIP: LeadershipProfile[] = [
  {
    id: 'default-founder',
    profile_type: 'founder',
    full_name: 'Founder Profile',
    role_title: 'Founder & Managing Principal',
    bio: 'Replace this editable placeholder with the verified founder biography, background, and leadership vision inside the Happy Royal Admin Dashboard.',
    quote:
      'Enduring businesses are built through consistent judgment, personal integrity, and the trust of the partners who stand beside us.',
    email: '',
    phone: '',
    photo_url: DEFAULT_FOUNDER_IMAGE,
    display_order: 1,
    is_visible: true,
  },
  {
    id: 'default-partner',
    profile_type: 'partner',
    full_name: 'Business Partner Profile',
    role_title: 'Executive Partner',
    bio: 'Replace this editable placeholder with verified business partner credentials, responsibilities, and partnership background via the Admin Dashboard.',
    quote: '',
    email: '',
    phone: '',
    photo_url: DEFAULT_PARTNER_IMAGE,
    display_order: 2,
    is_visible: true,
  },
];

export const DEFAULT_TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'default-team-operations',
    full_name: 'Operations Lead',
    role_title: 'Head of Operations',
    department: 'Operations',
    bio: 'Editable team profile. Add verified team member names, roles, contact details, and photographs from the Admin Dashboard.',
    email: '',
    phone: '',
    linkedin_url: '',
    photo_url: '',
    display_order: 1,
    is_visible: true,
  },
  {
    id: 'default-team-partnerships',
    full_name: 'Partner Relations Lead',
    role_title: 'Client & Partner Relations',
    department: 'Partnerships',
    bio: 'Editable team profile. Manage team visibility, ordering, and profile photographs directly in Supabase.',
    email: '',
    phone: '',
    linkedin_url: '',
    photo_url: '',
    display_order: 2,
    is_visible: true,
  },
  {
    id: 'default-team-finance',
    full_name: 'Finance & Compliance Lead',
    role_title: 'Finance & Governance',
    department: 'Governance',
    bio: 'Editable team profile ready for your verified leadership and staff directory.',
    email: '',
    phone: '',
    linkedin_url: '',
    photo_url: '',
    display_order: 3,
    is_visible: true,
  },
];

export const DEFAULT_CONTACT_INFO: ContactInfo = {
  id: 1,
  primary_email: '',
  secondary_email: '',
  primary_phone: '',
  secondary_phone: '',
  whatsapp_number: '',
  office_address: '',
  business_hours: '',
  social_links: {
    linkedin: '',
    instagram: '',
    facebook: '',
    twitter: '',
    youtube: '',
    website: '',
  },
};

export const defaultContent: HappyRoyalDataset = {
  siteContent: DEFAULT_SITE_CONTENT,
  leadership: DEFAULT_LEADERSHIP,
  teamMembers: DEFAULT_TEAM_MEMBERS,
  contactInfo: DEFAULT_CONTACT_INFO,
};

export default defaultContent;
