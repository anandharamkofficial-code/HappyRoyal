import {useCallback, useEffect, useState} from 'react';
import {
  AlertCircle,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Phone,
  RefreshCw,
  Users,
  UserCheck,
  X,
} from 'lucide-react';
import {fetchAdminDataset, signOutAdmin} from '../../services/contentService';
import type {
  AdminUser,
  ContactInfo,
  Enquiry,
  HappyRoyalDataset,
  LeadershipProfile,
  SiteContent,
  TeamMember,
} from '../../types/content';
import {ContactTab} from './ContactTab';
import {EnquiriesTab} from './EnquiriesTab';
import {LeadershipTab} from './LeadershipTab';
import {SiteContentTab} from './SiteContentTab';
import {TeamTab} from './TeamTab';

type AdminTab = 'overview' | 'content' | 'leadership' | 'team' | 'contact' | 'enquiries';

interface AdminDashboardProps {
  admin: AdminUser;
  onSignOut: () => void;
  onBackToSite: () => void;
  onPublicDataChanged: (dataset: HappyRoyalDataset) => void;
}

const NAV_ITEMS: {id: AdminTab; label: string; icon: typeof LayoutDashboard}[] = [
  {id: 'overview', label: 'Overview', icon: LayoutDashboard},
  {id: 'content', label: 'Website Content', icon: FileText},
  {id: 'leadership', label: 'Founder & Partners', icon: UserCheck},
  {id: 'team', label: 'Team Members', icon: Users},
  {id: 'contact', label: 'Contact & Social', icon: Phone},
  {id: 'enquiries', label: 'Enquiries', icon: Mail},
];

export function AdminDashboard({
  admin,
  onSignOut,
  onBackToSite,
  onPublicDataChanged,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [siteContent, setSiteContent] = useState<SiteContent | null>(null);
  const [leadership, setLeadership] = useState<LeadershipProfile[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [contactInfo, setContactInfo] = useState<ContactInfo | null>(null);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);

  const loadData = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const data = await fetchAdminDataset();
      setSiteContent(data.siteContent);
      setLeadership(data.leadership);
      setTeamMembers(data.teamMembers);
      setContactInfo(data.contactInfo);
      setEnquiries(data.enquiries);
      onPublicDataChanged({
        siteContent: data.siteContent,
        leadership: data.leadership.filter((item) => item.is_visible),
        teamMembers: data.teamMembers.filter((item) => item.is_visible),
        contactInfo: data.contactInfo,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to fetch records from Supabase.'
      );
    } finally {
      setLoading(false);
    }
  }, [onPublicDataChanged]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleLogout() {
    try {
      await signOutAdmin();
    } finally {
      onSignOut();
    }
  }

  const founderCount = leadership.filter((p) => p.profile_type === 'founder').length;
  const partnerCount = leadership.filter((p) => p.profile_type === 'partner').length;
  const newEnquiryCount = enquiries.filter((e) => e.status === 'new').length;

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F1EA]">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-[#0D0D10] lg:flex">
          <div className="border-b border-white/10 px-6 py-5">
            <p className="font-display text-2xl font-semibold text-[#F4F1EA]">
              Happy Royal
            </p>
            <p className="mt-0.5 text-xs text-[#A8A49C]">Admin Console</p>
          </div>

          <nav className="flex-1 space-y-1 p-4" aria-label="Admin sections">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex min-h-[42px] w-full cursor-pointer items-center justify-between px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#C8A24A] text-[#09090B]'
                      : 'text-[#B4B0A7] hover:bg-white/[0.04] hover:text-[#F4F1EA]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'enquiries' && newEnquiryCount > 0 && (
                    <span className="font-mono text-xs tabular-nums">
                      {newEnquiryCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="space-y-3 border-t border-white/10 p-4">
            <div className="px-1 text-xs">
              <p className="truncate font-medium text-[#E6E2D8]">{admin.email}</p>
              <p className="capitalize text-[#8C8880]">
                {admin.role.replace('_', ' ')}
              </p>
            </div>
            <button
              type="button"
              onClick={onBackToSite}
              className="flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 border border-white/15 px-3 py-2 text-xs font-medium text-[#E6E2D8] hover:border-[#C8A24A] hover:text-[#C8A24A]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>View Public Site</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 border border-white/10 px-3 py-2 text-xs font-medium text-[#A8A49C] hover:border-red-400/50 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/75"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative z-10 flex w-72 max-w-[82vw] flex-col border-r border-white/10 bg-[#0D0D10]">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <p className="font-display text-xl font-semibold text-[#F4F1EA]">
                  Happy Royal
                </p>
                <button
                  type="button"
                  aria-label="Close sidebar"
                  onClick={() => setSidebarOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center border border-white/15 text-[#A8A49C]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="flex-1 space-y-1 p-4">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`flex min-h-[44px] w-full cursor-pointer items-center gap-3 px-3.5 text-sm font-medium ${
                        isActive
                          ? 'bg-[#C8A24A] text-[#09090B]'
                          : 'text-[#B4B0A7] hover:bg-white/[0.04]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              <div className="space-y-2 border-t border-white/10 p-4">
                <button
                  type="button"
                  onClick={() => {
                    setSidebarOpen(false);
                    onBackToSite();
                  }}
                  className="flex min-h-[42px] w-full items-center justify-center gap-2 border border-white/15 text-xs font-medium text-[#E6E2D8]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>View Public Site</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex min-h-[42px] w-full items-center justify-center gap-2 border border-white/10 text-xs font-medium text-[#A8A49C]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-white/10 bg-[#09090B]/95 px-5 backdrop-blur-md lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                aria-label="Open menu"
                onClick={() => setSidebarOpen(true)}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-white/15 text-[#F4F1EA] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <span className="truncate text-sm font-medium text-[#E6E2D8]">
                Admin / {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
              </span>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => void loadData()}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 border border-white/15 px-3.5 py-1.5 text-xs font-medium text-[#CFCAC0] transition-colors hover:border-[#C8A24A] hover:text-[#C8A24A] disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </header>

          <main className="mx-auto w-full max-w-5xl flex-1 p-5 sm:p-8">
            {error && (
              <div
                role="alert"
                className="mb-6 flex items-start gap-2.5 border border-red-400/35 bg-red-950/30 px-4 py-3 text-sm text-red-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {loading && !siteContent ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="h-28 border border-white/10 bg-[#111114]"
                  />
                ))}
              </div>
            ) : (
              <>
                {activeTab === 'overview' && (
                  <div className="space-y-8">
                    <div className="border-b border-white/10 pb-6">
                      <h1 className="font-display text-3xl font-semibold text-[#F4F1EA] sm:text-4xl">
                        Dashboard Overview
                      </h1>
                      <p className="mt-1 text-sm text-[#A8A49C]">
                        Signed in as {admin.email}. Changes saved here update the live public website via Supabase.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      {[
                        {label: 'Founders', value: founderCount, tab: 'leadership' as AdminTab},
                        {label: 'Business Partners', value: partnerCount, tab: 'leadership' as AdminTab},
                        {label: 'Team Members', value: teamMembers.length, tab: 'team' as AdminTab},
                        {label: 'New Enquiries', value: newEnquiryCount, tab: 'enquiries' as AdminTab},
                      ].map((metric) => (
                        <button
                          key={metric.label}
                          type="button"
                          onClick={() => setActiveTab(metric.tab)}
                          className="cursor-pointer border border-white/10 bg-[#111114] p-6 text-left transition-colors hover:border-[#C8A24A]/60"
                        >
                          <p className="text-xs text-[#A8A49C]">{metric.label}</p>
                          <p className="mt-3 font-mono text-3xl font-medium text-[#F4F1EA] tabular-nums">
                            {metric.value}
                          </p>
                        </button>
                      ))}
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="border border-white/10 bg-[#111114] p-6">
                        <h2 className="font-display text-2xl font-semibold text-[#F4F1EA]">
                          Quick Actions
                        </h2>
                        <div className="mt-4 divide-y divide-white/10 text-sm">
                          {[
                            {label: 'Edit Hero & About Us Content', tab: 'content' as AdminTab},
                            {label: 'Update Founder & Partner Profiles', tab: 'leadership' as AdminTab},
                            {label: 'Manage Team Directory & Photos', tab: 'team' as AdminTab},
                            {label: 'Update Phones, Emails & Social Links', tab: 'contact' as AdminTab},
                          ].map((action) => (
                            <button
                              key={action.label}
                              type="button"
                              onClick={() => setActiveTab(action.tab)}
                              className="flex min-h-[44px] w-full cursor-pointer items-center justify-between text-left text-[#DFDCD4] transition-colors hover:text-[#C8A24A]"
                            >
                              <span>{action.label}</span>
                              <span className="text-xs text-[#C8A24A]">Open</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="border border-white/10 bg-[#111114] p-6">
                        <h2 className="font-display text-2xl font-semibold text-[#F4F1EA]">
                          Recent Enquiries
                        </h2>
                        {enquiries.length === 0 ? (
                          <p className="mt-4 text-sm text-[#A8A49C]">
                            No enquiries received yet.
                          </p>
                        ) : (
                          <div className="mt-4 divide-y divide-white/10 text-sm">
                            {enquiries.slice(0, 4).map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setActiveTab('enquiries')}
                                className="flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-4 py-2 text-left hover:text-[#C8A24A]"
                              >
                                <div className="min-w-0">
                                  <p className="truncate font-medium text-[#F4F1EA]">
                                    {item.full_name}
                                  </p>
                                  <p className="truncate text-xs text-[#8C8880]">
                                    {item.subject || item.email}
                                  </p>
                                </div>
                                <span className="shrink-0 text-xs capitalize text-[#C8A24A]">
                                  {item.status.replace('_', ' ')}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'content' && siteContent && (
                  <SiteContentTab
                    initialContent={siteContent}
                    adminUserId={admin.user_id}
                    onSaved={(saved) => {
                      setSiteContent(saved);
                      onPublicDataChanged({
                        siteContent: saved,
                        leadership: leadership.filter((item) => item.is_visible),
                        teamMembers: teamMembers.filter((item) => item.is_visible),
                        contactInfo: contactInfo!,
                      });
                    }}
                  />
                )}

                {activeTab === 'leadership' && (
                  <LeadershipTab profiles={leadership} onRefresh={loadData} />
                )}

                {activeTab === 'team' && (
                  <TeamTab members={teamMembers} onRefresh={loadData} />
                )}

                {activeTab === 'contact' && contactInfo && (
                  <ContactTab
                    initialContact={contactInfo}
                    adminUserId={admin.user_id}
                    onSaved={(saved) => {
                      setContactInfo(saved);
                      onPublicDataChanged({
                        siteContent: siteContent!,
                        leadership: leadership.filter((item) => item.is_visible),
                        teamMembers: teamMembers.filter((item) => item.is_visible),
                        contactInfo: saved,
                      });
                    }}
                  />
                )}

                {activeTab === 'enquiries' && (
                  <EnquiriesTab enquiries={enquiries} onRefresh={loadData} />
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
