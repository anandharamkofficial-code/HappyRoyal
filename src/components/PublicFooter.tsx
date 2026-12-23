import type {SiteContent} from '../types/content';

interface PublicFooterProps {
  siteContent: SiteContent;
  onNavigateAdmin: () => void;
}

export function PublicFooter({siteContent, onNavigateAdmin}: PublicFooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#09090B] py-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <div>
          <p className="font-display text-xl font-semibold text-[#F4F1EA]">
            {siteContent.brand_name || 'Happy Royal'}
          </p>
          <p className="mt-1 text-xs text-[#8C8880]">
            © {year} {siteContent.footer_note || 'Happy Royal. All rights reserved.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#A8A49C]">
          {siteContent.show_about_section && (
            <a href="#about" className="transition-colors hover:text-[#F4F1EA]">
              About
            </a>
          )}
          {siteContent.show_founder_section && (
            <a href="#founder" className="transition-colors hover:text-[#F4F1EA]">
              Leadership
            </a>
          )}
          {siteContent.show_partners_section && (
            <a href="#partners" className="transition-colors hover:text-[#F4F1EA]">
              Partners
            </a>
          )}
          {siteContent.show_team_section && (
            <a href="#team" className="transition-colors hover:text-[#F4F1EA]">
              Team
            </a>
          )}
          {siteContent.show_contact_section && (
            <a href="#contact" className="transition-colors hover:text-[#F4F1EA]">
              Contact
            </a>
          )}
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="cursor-pointer text-[#C8A24A] transition-colors hover:text-[#DFBE6F]"
          >
            Admin Login
          </button>
        </div>
      </div>
    </footer>
  );
}
