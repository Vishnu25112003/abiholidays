// Default website content, used by the seed script and as a fallback when a
// setting row is missing. Every value here can be edited from the admin panel.
// NOTE: all text, phone numbers and addresses are SAMPLE content until the
// client provides the real details.
import { sampleImages } from './sampleImages.js';

export const defaultSettings = {
  general: {
    siteName: 'ABI Holidays',
    tagline: 'International Holidays, Tours & Vehicles',
    logo: null as string | null,
    favicon: null as string | null,
    metaTitle: 'ABI Holidays | International Tour Packages',
    metaDescription:
      'ABI Holidays offers international holiday packages, group departures, day tours and vehicle hire with personalised service.',
  },
  hero: {
    titleSolid: 'Explore Dream',
    titleOutline: 'Destination',
    subtitle:
      'Handpicked international holidays, group departures and day tours, planned end to end by our travel experts.',
    backgroundImage: sampleImages.hero as string | null,
    backgroundPublicId: null as string | null,
    primaryButtonText: 'Book Now',
    secondaryButtonText: 'WhatsApp Us',
    /** Photo slides managed in Admin → Homepage content → Hero banner. Empty text falls back to the fields above. */
    slides: [] as {
      id: string;
      image: string;
      imagePublicId: string | null;
      eyebrow: string;
      title: string;
      highlight: string;
      text: string;
      buttonText: string;
      buttonLink: string;
      active: boolean;
    }[],
    /** Add packages switched to "Hero" after the photo slides. */
    includePackages: true,
    /** Most slides the homepage slider shows. */
    maxSlides: 6,
    /** Seconds each slide stays before the next one. */
    intervalSeconds: 6,
  },
  about: {
    title: 'About ABI Holidays',
    text: 'ABI Holidays is a travel company specialising in international holiday packages, group departures, day tours and transport. From visas and flights to hotels, sightseeing and transfers, we plan every detail so you can simply enjoy the journey.',
    image: sampleImages.about as string | null,
    imagePublicId: null as string | null,
    points: [
      'Customised holidays for families, couples and groups',
      'Fixed group departures with experienced tour leaders',
      'Trusted hotel and ground partners across destinations',
      'Own vehicles for transfers and sightseeing',
    ],
  },
  founder: {
    title: 'Meet Our Founder',
    name: 'Founder Name',
    designation: 'Founder & Managing Director',
    photo: null as string | null,
    photoPublicId: null as string | null,
    message:
      'Our goal is simple: to make international travel easy, safe and memorable. Every trip we plan is built around our travellers, with honest pricing and support at every step.',
  },
  missionVision: {
    mission:
      'To deliver well-planned, value-for-money international holidays with reliable service from enquiry to return.',
    vision: 'To be the most trusted travel partner for international holidays and group tours.',
  },
  cta: {
    title: 'Ready to plan your next trip?',
    text: 'Tell us where you want to go and our team will send you a tailor-made quote.',
    buttonText: 'Request Quote on WhatsApp',
  },
  contact: {
    phones: ['+91 00000 00000'],
    emails: ['info@abiholidays.in'],
    whatsapp: '+910000000000',
    address: 'Office address line 1, Area, City, State – 000000, India',
    mapEmbedUrl: '',
    workingHours: 'Mon – Sat: 9:30 AM – 7:00 PM',
  },
  social: {
    facebook: '',
    instagram: '',
    youtube: '',
    linkedin: '',
    twitter: '',
  },
  footer: {
    aboutText:
      'International holiday packages, group departures, day tours and vehicles – planned with care.',
    copyright: '© ABI Holidays. All rights reserved.',
  },
  headings: {
    packages: {
      title: 'Holiday packages',
      intro:
        'Hotels, sightseeing, transfers and visa help in one price. Pick a trip and we will tailor it to your dates.',
    },
    tours: {
      title: 'Day tours & experiences',
      intro:
        'Add a desert safari, an island hop or a mountain drive to any holiday, with hotel pickup included.',
    },
    vehicles: {
      title: 'Our vehicles',
      intro:
        'Our own clean, air-conditioned cars and travellers with experienced drivers, for airport transfers, city tours and outstation trips.',
    },
    whyChooseUs: {
      title: 'Why travel with ABI Holidays',
      intro:
        'One team handles your visa, flights, hotels, sightseeing and transfers, and stays reachable from the day you enquire until you are home.',
    },
    booking: {
      title: 'Book your trip',
      intro:
        'Tell us what you need. We reply with a quote, usually within a few working hours. No payment is taken online.',
    },
    currencyConverter: {
      title: 'Currency converter',
      intro:
        'Check what your holiday costs in the money you will spend. You can also switch every price on this site from the currency menu at the top.',
    },
  },
  sections: {
    hero: true,
    search: true,
    groupDeparture: true,
    stats: true,
    packages: true,
    tours: true,
    vehicles: true,
    about: true,
    founder: true,
    whyChooseUs: true,
    missionVision: true,
    cta: true,
    booking: true,
    currencyConverter: true,
  },
  enquiryPopup: {
    enabled: true,
    delaySeconds: 4,
    showAgainAfterDays: 0,
    title: 'Plan your next holiday',
    text: 'Tell us where you would like to go, in India or abroad, and we will send you a free quote.',
  },
};

export type SettingKey = keyof typeof defaultSettings;
export const settingKeys = Object.keys(defaultSettings) as SettingKey[];
