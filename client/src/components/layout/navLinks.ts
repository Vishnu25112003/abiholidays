/**
 * Main menu, after the Destinations menu (India / International), which the header adds itself.
 * Home sections are reached by #anchor.
 */
export const navLinks = [
  { label: 'Packages', to: '/packages' },
  { label: 'Tours', to: '/tours' },
  { label: 'Vehicles', to: '/vehicles' },
  { label: 'About', to: '/#about' },
  { label: 'Why us', to: '/#why-us' },
  { label: 'Contact', to: '/#contact' },
];

export const telHref = (phone: string) => `tel:${phone.replace(/[^0-9+]/g, '')}`;
