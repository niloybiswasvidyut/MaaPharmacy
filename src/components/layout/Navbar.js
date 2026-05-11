'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Pill, LogOut, User } from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith('/dashboard');

  return (
    <nav style={{
      height: 'var(--navbar-height)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 32px',
      background: 'rgba(15, 23, 42, 0.8)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--glass-border)',
      position: 'sticky',
      top: 0,
      zIndex: 50
    }}>
      <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          background: 'linear-gradient(135deg, var(--primary), var(--accent))',
          padding: '8px',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Pill size={24} color="white" />
        </div>
        <span style={{ fontSize: '1.25rem', fontWeight: '700', color: 'white' }}>MaaPharmacy</span>
      </Link>

      <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
        {isDashboard ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginRight: '16px' }}>
              <User size={18} color="var(--text-muted)" />
              <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Admin User</span>
            </div>
            <Link href="/" className="btn btn-outline" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              <LogOut size={16} /> Logout
            </Link>
          </>
        ) : (
          <>
            <Link href="/login" className="btn btn-outline">Login</Link>
            <Link href="/signup" className="btn btn-primary">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}
