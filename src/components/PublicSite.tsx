import type {HappyRoyalDataset} from '../types/content';
import {AboutSection} from './AboutSection';
import {ContactSection} from './ContactSection';
import {FounderSection} from './FounderSection';
import {HeroSection} from './HeroSection';
import {PartnersSection} from './PartnersSection';
import {PublicFooter} from './PublicFooter';
import {PublicHeader} from './PublicHeader';
import {TeamSection} from './TeamSection';

interface PublicSiteProps {
  dataset: HappyRoyalDataset;
  loading: boolean;
  onNavigateAdmin: () => void;
}

export function PublicSite({dataset, loading, onNavigateAdmin}: PublicSiteProps) {
  const founders = dataset.leadership.filter((item) => item.profile_type === 'founder');
  const partners = dataset.leadership.filter((item) => item.profile_type === 'partner');

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F1EA]">
      <PublicHeader
        siteContent={dataset.siteContent}
        onNavigateAdmin={onNavigateAdmin}
      />

      <main className={loading ? 'opacity-90 transition-opacity' : 'opacity-100 transition-opacity'}>
        <HeroSection siteContent={dataset.siteContent} />
        <AboutSection siteContent={dataset.siteContent} />
        <FounderSection
          founders={founders}
          visible={dataset.siteContent.show_founder_section}
        />
        <PartnersSection
          partners={partners}
          visible={dataset.siteContent.show_partners_section}
        />
        <TeamSection
          teamMembers={dataset.teamMembers}
          visible={dataset.siteContent.show_team_section}
        />
        <ContactSection
          contactInfo={dataset.contactInfo}
          siteContent={dataset.siteContent}
        />
      </main>

      <PublicFooter
        siteContent={dataset.siteContent}
        onNavigateAdmin={onNavigateAdmin}
      />
    </div>
  );
}
