import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { ShieldCheck, Activity, TrendingUp } from 'lucide-react';

export default function Home() {
  return (
    <main>
      <Navbar />
      
      <div style={{
        minHeight: 'calc(100vh - var(--navbar-height))',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        textAlign: 'center'
      }}>
        
        <div style={{
          background: 'rgba(14, 165, 233, 0.1)',
          border: '1px solid var(--primary)',
          padding: '8px 16px',
          borderRadius: '30px',
          color: 'var(--primary)',
          fontSize: '0.85rem',
          fontWeight: '600',
          marginBottom: '24px',
          letterSpacing: '0.05em',
          textTransform: 'uppercase'
        }}>
          Next-Gen Pharma Management
        </div>

        <h1 style={{
          fontSize: '4rem',
          lineHeight: '1.1',
          marginBottom: '24px',
          maxWidth: '800px',
          background: 'linear-gradient(to right, #fff, #94a3b8)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          Elevate Your Pharmacy Operations
        </h1>
        
        <p style={{
          fontSize: '1.2rem',
          color: 'var(--text-muted)',
          maxWidth: '600px',
          marginBottom: '40px',
          lineHeight: '1.6'
        }}>
          A complete ecosystem for inventory, billing, employees, and customers.
          Designed for performance and aesthetics.
        </p>

        <div style={{ display: 'flex', gap: '16px', marginBottom: '80px' }}>
          <Link href="/signup" className="btn btn-primary" style={{ padding: '14px 28px', fontSize: '1.1rem' }}>
            Get Started
          </Link>
          <Link href="/login" className="btn btn-outline" style={{ padding: '14px 28px', fontSize: '1.1rem' }}>
            Login to Dashboard
          </Link>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '24px',
          width: '100%',
          maxWidth: '1000px'
        }}>
          {[
            { icon: ShieldCheck, title: 'Secure & Reliable', desc: 'Enterprise-grade security for your pharmaceutical data.' },
            { icon: Activity, title: 'Real-time Tracking', desc: 'Monitor inventory levels and API-driven product catalogs.' },
            { icon: TrendingUp, title: 'Smart Analytics', desc: 'Gain insights into billing, customers, and overall performance.' }
          ].map((feature, i) => (
            <div key={i} className="glass-panel" style={{ padding: '32px', textAlign: 'left' }}>
              <div style={{
                width: '48px', height: '48px', borderRadius: '12px',
                background: 'rgba(14, 165, 233, 0.2)', display: 'flex',
                alignItems: 'center', justifyContent: 'center', marginBottom: '20px'
              }}>
                <feature.icon size={24} color="var(--primary)" />
              </div>
              <h3 style={{ marginBottom: '12px', fontSize: '1.25rem' }}>{feature.title}</h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: '1.5' }}>{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
