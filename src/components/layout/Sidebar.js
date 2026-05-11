'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Pill, Briefcase, Package, FileText } from 'lucide-react';

export function Sidebar() {
  const pathname = usePathname();

  const links = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Customers', href: '/dashboard/customers', icon: Users },
    { name: 'Medicines', href: '/dashboard/medicines', icon: Pill },
    { name: 'Employees', href: '/dashboard/employees', icon: Briefcase },
    { name: 'Billing', href: '/dashboard/billing', icon: FileText },
  ];

  return (
    <aside style={{
      width: 'var(--sidebar-width)',
      height: 'calc(100vh - var(--navbar-height))',
      background: 'rgba(15, 23, 42, 0.4)',
      borderRight: '1px solid var(--glass-border)',
      padding: '24px 16px',
      position: 'fixed',
      left: 0,
      top: 'var(--navbar-height)',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px'
    }}>
      {links.map((link) => {
        const isActive = pathname === link.href;
        const Icon = link.icon;
        
        return (
          <Link
            key={link.name}
            href={link.href}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              borderRadius: '8px',
              background: isActive ? 'var(--primary)' : 'transparent',
              color: isActive ? 'white' : 'var(--text-muted)',
              textDecoration: 'none',
              transition: 'all 0.2s ease',
              fontWeight: isActive ? '600' : '500'
            }}
          >
            <Icon size={20} />
            {link.name}
          </Link>
        );
      })}
    </aside>
  );
}
