import './globals.css';
import NextAuthSessionProvider from '@/components/providers/SessionProvider';

export const metadata = {
  title: 'MaaPharmacy | Management System',
  description: 'Premium Pharmaceutical Management and Inventory System',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <NextAuthSessionProvider>
          {children}
        </NextAuthSessionProvider>
      </body>
    </html>
  );
}
