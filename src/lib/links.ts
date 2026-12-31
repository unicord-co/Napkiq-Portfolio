// Every link in the navbar and footer lives here, so the two always match.
type Link = [text: string, address: string];

// These will each get their own page. Add the address when the page exists; until then the item shows but goes nowhere.
const product: Link[] = [['Overview', ''], ['How It Works', ''], ['Features', '']];
const businesses: Link[] = [['Restaurants', ''], ['Cafés', ''], ['Bars & Clubs', '']];
const guests: Link[] = [['Discover', ''], ['Reserve', ''], ['Pre-order', '']];
const about: Link[] = [['Our Story', ''], ['Vision & Mission', ''], ['Team', '']];

export const contact = '/contact';
export const navbar: [string, Link[]][] = [['Product', product], ['For Businesses', businesses], ['For Guests', guests], ['About Us', about]];
export const footer: [string, Link[]][] = [
  ['Product', product], ['For Businesses', businesses], ['For Guests', guests],
  ['Company', [...about, ['FAQs', '/#faq'], ['Contact Us', contact], ['Get Early Access ↗', contact]]],
];

// Add the real addresses here. While one is empty, the item shows but can't be clicked.
export const social = { Instagram: '', LinkedIn: '', X: '' };
export const legal: Link[] = [['Privacy Policy', ''], ['Terms & Conditions', '']];
export const unicord = '';
