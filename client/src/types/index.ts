// Shared API types (mirror the server responses).

export type ImageInput = { url: string; publicId?: string | null; alt?: string };
export type StoredImage = ImageInput & { id?: number; sortOrder?: number };

export type PackageCountry = { countryName: string; nights: number };
export type PackageDay = { dayNumber: number; title: string; description: string };
export type PackageHotel = { city: string; hotelName: string; category?: string | null; nights: number };

export type DestinationCategory = 'INDIA' | 'INTERNATIONAL';

/** A destination as linked from a package. */
export type DestinationRef = {
  id: number;
  name: string;
  slug: string;
  category: DestinationCategory;
  region?: string | null;
};

export type PackageCard = {
  id: number;
  title: string;
  slug: string;
  shortDescription: string;
  durationDays: number;
  durationNights: number;
  startingPrice: number;
  priceDouble: number | null;
  priceTriple: number | null;
  priceSingle: number | null;
  groupSize: string | null;
  hotelCategory: string | null;
  mealsInfo: string | null;
  departureInfo: string | null;
  bannerImage: string | null;
  showInHero: boolean;
  isGroupDeparture: boolean;
  sortOrder: number;
  countries: PackageCountry[];
  highlights: string[];
  destinations: DestinationRef[];
};

export type PackageDetail = Omit<PackageCard, 'highlights'> & {
  overview: string;
  bannerPublicId: string | null;
  isActive: boolean;
  metaTitle: string | null;
  metaDescription: string | null;
  days: PackageDay[];
  hotels: PackageHotel[];
  images: StoredImage[];
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
};

export type PackageAdminRow = {
  id: number;
  title: string;
  slug: string;
  durationDays: number;
  durationNights: number;
  startingPrice: number;
  bannerImage: string | null;
  showInHero: boolean;
  isGroupDeparture: boolean;
  isActive: boolean;
  sortOrder: number;
  updatedAt: string;
  countries: PackageCountry[];
  destinations: DestinationRef[];
  _count: { enquiries: number };
};

export type Tour = {
  id: number;
  title: string;
  slug: string;
  location: string;
  shortDescription: string;
  description: string;
  duration: string | null;
  price: number | null;
  image: string | null;
  imagePublicId: string | null;
  isActive: boolean;
  sortOrder: number;
  _count?: { enquiries: number };
};

export type PriceUnit = 'PER_DAY' | 'PER_TRIP' | 'PER_KM';

export type Vehicle = {
  id: number;
  name: string;
  slug: string;
  type: string;
  seats: number;
  luggage: number;
  isAC: boolean;
  features: string[];
  price: number | null;
  priceUnit: PriceUnit | null;
  isActive: boolean;
  sortOrder: number;
  images: StoredImage[];
  _count?: { enquiries: number };
};

export type ServiceType = 'PACKAGE' | 'TOUR' | 'VEHICLE' | 'FLIGHT' | 'HOTEL' | 'GENERAL';
export type EnquiryStatus = 'NEW' | 'CONTACTED' | 'CONFIRMED' | 'CLOSED';

export type Enquiry = {
  id: number;
  fullName: string;
  phone: string;
  email: string | null;
  serviceType: ServiceType;
  destination: string | null;
  travelFrom: string | null;
  travelTo: string | null;
  guests: number | null;
  requirements: string | null;
  itemTitle: string | null;
  packageId: number | null;
  tourId: number | null;
  vehicleId: number | null;
  currencyShown: string | null;
  status: EnquiryStatus;
  adminNote: string | null;
  createdAt: string;
  updatedAt: string;
  package?: { id: number; title: string; slug: string } | null;
};

export type Paged<T> = { items: T[]; total: number; page: number; pageSize: number };

export type WhyChooseUsItem = {
  id: number;
  icon: string;
  title: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
};
export type Stat = { id: number; value: string; label: string; sortOrder: number; isActive: boolean };
export type Destination = {
  id: number;
  name: string;
  slug: string;
  category: DestinationCategory;
  region: string | null;
  tagline: string | null;
  description: string;
  image: string | null;
  isFeatured: boolean;
  showInMenu: boolean;
  sortOrder: number;
  /** Active packages linked to this destination. */
  packageCount: number;
};

export type DestinationDetail = Destination & { packages: PackageCard[] };

export type DestinationAdmin = Destination & {
  isActive: boolean;
  imagePublicId: string | null;
};

export type SiteSettings = {
  general: {
    siteName: string;
    tagline: string;
    logo: string | null;
    logoPublicId?: string | null;
    favicon: string | null;
    faviconPublicId?: string | null;
    metaTitle: string;
    metaDescription: string;
  };
  hero: {
    titleSolid: string;
    titleOutline: string;
    subtitle: string;
    backgroundImage: string | null;
    backgroundPublicId: string | null;
    primaryButtonText: string;
    secondaryButtonText: string;
    slides: HeroSlide[];
    includePackages: boolean;
    maxSlides: number;
    intervalSeconds: number;
  };
  about: {
    title: string;
    text: string;
    image: string | null;
    imagePublicId: string | null;
    points: string[];
  };
  founder: {
    title: string;
    name: string;
    designation: string;
    photo: string | null;
    photoPublicId: string | null;
    message: string;
  };
  missionVision: { mission: string; vision: string };
  cta: { title: string; text: string; buttonText: string };
  contact: {
    phones: string[];
    emails: string[];
    whatsapp: string;
    address: string;
    mapEmbedUrl: string;
    workingHours: string;
  };
  social: { facebook: string; instagram: string; youtube: string; linkedin: string; twitter: string };
  footer: { aboutText: string; copyright: string };
  headings: Record<HeadingKey, { title: string; intro: string }>;
  sections: Record<SectionKey, boolean>;
  enquiryPopup: {
    enabled: boolean;
    delaySeconds: number;
    showAgainAfterDays: number;
    title: string;
    text: string;
  };
};

/** A photo slide in the homepage hero, managed in admin. Empty text uses the hero defaults. */
export type HeroSlide = {
  id: string;
  image: string;
  imagePublicId: string | null;
  eyebrow: string;
  title: string;
  /** Second line of the title, shown in gold. */
  highlight: string;
  text: string;
  buttonText: string;
  /** Where the main button goes, e.g. /destinations/kerala or /#booking. */
  buttonLink: string;
  active: boolean;
};

export type HeadingKey = 'packages' | 'tours' | 'vehicles' | 'whyChooseUs' | 'booking' | 'currencyConverter';

export type SectionKey =
  | 'hero'
  | 'search'
  | 'groupDeparture'
  | 'stats'
  | 'packages'
  | 'tours'
  | 'vehicles'
  | 'about'
  | 'founder'
  | 'whyChooseUs'
  | 'missionVision'
  | 'cta'
  | 'booking'
  | 'currencyConverter';

export type PublicCurrency = {
  baseCurrency: string;
  enabledCurrencies: string[];
  defaultDisplayCurrency: string;
  isSelectorEnabled: boolean;
  isConverterEnabled: boolean;
  rates: Record<string, number>;
  updatedAt: string | null;
};

export type AdminCurrency = {
  settings: {
    baseCurrency: string;
    enabledCurrencies: string[];
    defaultDisplayCurrency: string;
    isSelectorEnabled: boolean;
    isConverterEnabled: boolean;
    updatedAt: string;
  };
  rates: {
    currencyCode: string;
    liveRate: number;
    manualRate: number | null;
    useManual: boolean;
    effectiveRate: number;
    source: string;
    fetchedAt: string;
  }[];
};

export type SiteBundle = {
  settings: SiteSettings;
  currency: PublicCurrency;
  stats: Stat[];
  whyChooseUs: WhyChooseUsItem[];
  destinations: Destination[];
};

export type Admin = { id: number; name: string; email: string };

export type Dashboard = {
  counts: {
    packages: number;
    activePackages: number;
    tours: number;
    vehicles: number;
    newEnquiries: number;
    totalEnquiries: number;
  };
  latestEnquiries: Pick<
    Enquiry,
    'id' | 'fullName' | 'phone' | 'serviceType' | 'itemTitle' | 'destination' | 'status' | 'createdAt'
  >[];
};

export type UploadedImage = { url: string; publicId: string; width: number; height: number };
