/**
 * Main menu, after the Destinations menu (India / International), which the header adds itself.
 * Home sections are reached by #anchor.
 */
export const navLinks = [
  { label: 'Packages', to: '/packages' },
  { label: 'About', to: '/#about' },
  { label: 'Why us', to: '/#why-us' },
  { label: 'Contact', to: '/#contact' },
];

/** Footer "Explore" list: the header links plus pages kept out of the navbar. */
export const footerLinks = [
  navLinks[0],
  { label: 'Tours', to: '/tours' },
  { label: 'Vehicles', to: '/vehicles' },
  ...navLinks.slice(1),
];

export const telHref = (phone: string) => `tel:${phone.replace(/[^0-9+]/g, '')}`;
