import { Card } from '@/components/ui/Card';
import { Users, Pill, Briefcase, DollarSign } from 'lucide-react';
import dbConnect from '@/lib/mongodb';
import Medicine from '@/models/Medicine';
import Sale from '@/models/Sale';
import Customer from '@/models/Customer';
import Employee from '@/models/Employee';

export default async function Dashboard() {
  await dbConnect();

  const totalMedicines = await Medicine.countDocuments();
  const totalCustomers = await Customer.countDocuments();
  const activeEmployees = await Employee.countDocuments({ status: 'Active' });
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const salesToday = await Sale.aggregate([
    { $match: { date: { $gte: today } } },
    { $group: { _id: null, totalRevenue: { $sum: "$total" } } }
  ]);

  const totalRevenue = salesToday.length > 0 ? salesToday[0].totalRevenue : 0;

  const stats = [
    { title: 'Total Customers', value: totalCustomers.toLocaleString(), icon: Users, color: 'var(--primary)' },
    { title: 'Medicines in Stock', value: totalMedicines.toLocaleString(), icon: Pill, color: 'var(--accent)' },
    { title: 'Active Employees', value: activeEmployees.toString(), icon: Briefcase, color: 'var(--warning)' },
    { title: 'Revenue Today', value: `৳ ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: DollarSign, color: 'var(--danger)' },
  ];

  return (
    <div>
      <h1 style={{ marginBottom: '24px' }}>Dashboard Overview</h1>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '24px',
        marginBottom: '32px'
      }}>
        {stats.map((stat, i) => (
          <Card key={i} style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{
              width: '56px', height: '56px', borderRadius: '14px',
              background: `${stat.color}20`, display: 'flex',
              alignItems: 'center', justifyContent: 'center'
            }}>
              <stat.icon size={28} color={stat.color} />
            </div>
            <div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '4px' }}>{stat.title}</div>
              <div style={{ fontSize: '1.8rem', fontWeight: '700' }}>{stat.value}</div>
            </div>
          </Card>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <Card title="Recent Activity">
          <div style={{ padding: '20px 0', color: 'var(--text-muted)' }}>
            No recent activity to show yet. Check back later.
          </div>
        </Card>
        <Card title="System Alerts">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="glass-panel" style={{ padding: '12px', borderLeft: '4px solid var(--warning)' }}>
              Paracetamol stock is running low (15 units left).
            </div>
            <div className="glass-panel" style={{ padding: '12px', borderLeft: '4px solid var(--danger)' }}>
              License renewal due in 15 days.
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
