import BookingSection from '@/components/home/BookingSection';
import ConverterSection from '@/components/home/ConverterSection';
import GroupDepartureSection from '@/components/home/GroupDepartureSection';
import HeroSection from '@/components/home/HeroSection';
import { PackagesSection, ToursSection, VehiclesSection } from '@/components/home/ProductSections';
import SearchBar from '@/components/home/SearchBar';
import {
  AboutSection,
  CtaSection,
  FounderSection,
  MissionVisionSection,
  WhyChooseUsSection,
} from '@/components/home/StorySections';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { usePackages, useSite, useTours, useVehicles } from '@/hooks/usePublicData';

export default function HomePage() {
  const site = useSite();
  const packages = usePackages();
  const tours = useTours();
  const vehicles = useVehicles();
  const settings = site.data!.settings; // PublicLayout renders pages only after the site data loads
  const { stats, whyChooseUs, destinations } = site.data!;
  const on = settings.sections;
  const h = settings.headings;
  const pkgs = packages.data ?? [];

  useDocumentMeta(
    settings.general.metaTitle,
    settings.general.metaDescription,
    settings.hero.backgroundImage,
  );

  return (
    <>
      {on.hero && <HeroSection settings={settings} packages={pkgs} />}
      {on.search && <SearchBar destinations={destinations} />}
      {(on.groupDeparture || on.stats) && (
        <GroupDepartureSection
          pkg={on.groupDeparture ? pkgs.find((p) => p.isGroupDeparture) : undefined}
          stats={stats}
          showStats={on.stats}
        />
      )}
      {on.packages && <PackagesSection packages={pkgs} heading={h.packages} />}
      {on.tours && <ToursSection tours={tours.data ?? []} heading={h.tours} />}
      {on.vehicles && <VehiclesSection vehicles={vehicles.data ?? []} heading={h.vehicles} />}
      {on.about && <AboutSection about={settings.about} />}
      {on.founder && <FounderSection founder={settings.founder} />}
      {on.whyChooseUs && <WhyChooseUsSection items={whyChooseUs} heading={h.whyChooseUs} />}
      {on.missionVision && <MissionVisionSection data={settings.missionVision} />}
      {on.cta && (
        <CtaSection
          cta={settings.cta}
          whatsapp={settings.contact.whatsapp}
          image={settings.hero.backgroundImage}
        />
      )}
      {on.booking && <BookingSection contact={settings.contact} heading={h.booking} />}
      {on.currencyConverter && <ConverterSection heading={h.currencyConverter} />}
    </>
  );
}
