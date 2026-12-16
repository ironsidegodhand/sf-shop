import type { ReactNode } from 'react';
import './globals.css';

export const metadata = {
  title: 'Premium Plumbing & Sanitary Ware | SF Plumbing Hub',
  description: 'Browse premium plumbing materials and sanitary ware from SF Plumbing Hub. Request price and availability on WhatsApp.',
  icons: {
    icon: [{ url: '/images/hero-showroom (2).jpg', type: 'image/jpeg' }],
    shortcut: '/images/hero-showroom (2).jpg',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en-NG"><body>{children}</body></html>;
}
