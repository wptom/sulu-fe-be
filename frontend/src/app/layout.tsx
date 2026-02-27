import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    template: '%s | Sulu Website',
    default: 'Sulu Website',
  },
  description: 'Powered by Sulu CMS',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
