// Every link in the navbar and footer lives here, so the two always match. The inner pages use it for their "Keep exploring" links too.
export type Link = [text: string, address: string];

// Each address matches a file in src/pages. Leave an address empty until its page exists: the item then shows but can't be clicked.
const product: Link[] = [['Overview', '/product'], ['How It Works', '/product/how-it-works'], ['Features', '/product/features']];
const businesses: Link[] = [['Restaurants', '/businesses/restaurants'], ['Cafés', '/businesses/cafes'], ['Bars & Clubs', '/businesses/bars-and-clubs']];
const guests: Link[] = [['Discover', '/guests/discover'], ['Reserve', '/guests/reserve'], ['Pre-order', '/guests/pre-order']];
const about: Link[] = [['Our Story', '/about/our-story'], ['Vision & Mission', '/about/vision-and-mission'], ['Team', '/about/team']];

export const earlyAccess = '/early-access';
export const navbar: [string, Link[]][] = [['Product', product], ['For Businesses', businesses], ['For Guests', guests], ['About Us', about]];
export const footer: [string, Link[]][] = [
  ['Product', product], ['For Businesses', businesses], ['For Guests', guests],
  ['Company', [...about, ['FAQs', '/#faq'], ['Contact Us', earlyAccess], ['Get Early Access ↗', earlyAccess]]],
];

// Add the real addresses here. While one is empty, the item shows but can't be clicked.
export const social = { Instagram: '', LinkedIn: '' };
export const legal: Link[] = [['Privacy Policy', ''], ['Terms & Conditions', '']];
export const unicord = '';
