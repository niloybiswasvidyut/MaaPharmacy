import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';

export default function DashboardLayout({ children }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <div style={{ display: 'flex', flex: 1, paddingTop: 'var(--navbar-height)' }}>
        <Sidebar />
        <main style={{
          flex: 1,
          marginLeft: 'var(--sidebar-width)',
          padding: '32px',
          overflowY: 'auto',
          height: 'calc(100vh - var(--navbar-height))'
        }}>
          {children}
        </main>
      </div>
    </div>
  );
}
