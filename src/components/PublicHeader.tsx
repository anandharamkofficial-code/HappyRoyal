import {useState} from 'react';
import {Menu, X} from 'lucide-react';
import type {SiteContent} from '../types/content';

interface PublicHeaderProps {
  siteContent: SiteContent;
  onNavigateAdmin: () => void;
}

export function PublicHeader({siteContent, onNavigateAdmin}: PublicHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    {href: '#about', label: 'About', visible: siteContent.show_about_section},
    {href: '#founder', label: 'Leadership', visible: siteContent.show_founder_section},
    {href: '#partners', label: 'Partners', visible: siteContent.show_partners_section},
    {href: '#team', label: 'Team', visible: siteContent.show_team_section},
    {href: '#contact', label: 'Contact', visible: siteContent.show_contact_section},
  ].filter((item) => item.visible);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#09090B]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6 lg:px-8">
        <a
          href="#top"
          className="font-display text-2xl font-semibold tracking-wide text-[#F4F1EA] whitespace-nowrap shrink-0 transition-colors hover:text-[#C8A24A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A24A]"
        >
          {siteContent.brand_name || 'Happy Royal'}
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm font-medium text-[#A8A49C] md:flex"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#F4F1EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A24A]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="hidden cursor-pointer border border-[#C8A24A]/60 px-4 py-2 text-xs font-semibold tracking-wide text-[#C8A24A] transition-colors hover:border-[#DFBE6F] hover:bg-[#C8A24A] hover:text-[#09090B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A24A] whitespace-nowrap shrink-0 md:inline-flex"
          >
            Admin
          </button>

          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-white/15 text-[#F4F1EA] transition-colors hover:border-[#C8A24A] hover:text-[#C8A24A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A24A] md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-white/10 bg-[#0D0D10] px-6 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center border-b border-white/5 text-sm font-medium text-[#E6E2D8] transition-colors hover:text-[#C8A24A]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onNavigateAdmin();
              }}
              className="mt-3 flex min-h-[44px] w-full cursor-pointer items-center justify-center bg-[#C8A24A] px-4 py-2.5 text-sm font-semibold text-[#09090B] transition-colors hover:bg-[#DFBE6F]"
            >
              Admin Dashboard
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
