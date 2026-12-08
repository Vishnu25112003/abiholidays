import BookingSection from '@/components/home/BookingSection';
import ConverterSection from '@/components/home/ConverterSection';
import HomeHero from '@/components/home/HomeHero';
import { GroupDeparturesSection, TopDestinationsSection, WelcomeSection } from '@/components/home/HomeSections';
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

  // Section switches from admin (Website content → Sections) keep working: each block below
  // still follows its own switch. "Top destinations" is new and always shown when there are any.
  return (
    <>
      {on.hero && <HomeHero settings={settings} destinations={destinations} packages={pkgs} />}
      {on.search && <SearchBar destinations={destinations} />}
      <WelcomeSection settings={settings} stats={on.stats ? stats : []} />
      {on.groupDeparture && <GroupDeparturesSection packages={pkgs} />}
      <TopDestinationsSection destinations={destinations} />
      {on.packages && <PackagesSection packages={pkgs} heading={h.packages} />}
      {on.whyChooseUs && <WhyChooseUsSection items={whyChooseUs} heading={h.whyChooseUs} />}
      {on.tours && <ToursSection tours={tours.data ?? []} heading={h.tours} />}
      {on.about && <AboutSection about={settings.about} />}
      {on.founder && <FounderSection founder={settings.founder} />}
      {on.missionVision && <MissionVisionSection data={settings.missionVision} />}
      {on.vehicles && <VehiclesSection vehicles={vehicles.data ?? []} heading={h.vehicles} />}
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
