'use client';
import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Plus, X } from 'lucide-react';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', email: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const res = await fetch('/api/customers');
      const data = await res.json();
      setCustomers(data.data || []);
    } catch (error) {
      console.error('Failed to fetch customers:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCustomer = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCustomer),
      });
      const data = await res.json();
      if (res.ok) {
        setCustomers([data.data, ...customers]);
        setNewCustomer({ name: '', phone: '', email: '' });
        setShowForm(false);
      } else {
        alert(data.error || 'Failed to add customer');
      }
    } catch (error) {
      console.error('Error adding customer:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>Customers</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? <X size={18} /> : <Plus size={18} />}
          {showForm ? ' Cancel' : ' Add Customer'}
        </Button>
      </div>

      {showForm && (
        <Card className="glass-panel" style={{ marginBottom: '24px' }}>
          <form onSubmit={handleAddCustomer} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', alignItems: 'flex-end' }}>
            <Input 
              label="Full Name" 
              placeholder="e.g. Rahim Ahmed" 
              value={newCustomer.name}
              onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
              required
            />
            <Input 
              label="Phone Number" 
              placeholder="e.g. 017xxxxxxxx" 
              value={newCustomer.phone}
              onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
              required
            />
            <Input 
              label="Email Address" 
              placeholder="e.g. rahim@example.com" 
              value={newCustomer.email}
              onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
            />
            <div style={{ marginBottom: '16px' }}>
              <Button type="submit" disabled={isSubmitting} style={{ width: '100%' }}>
                {isSubmitting ? 'Adding...' : 'Save Customer'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        {isLoading ? (
          <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading customers...</div>
        ) : (
          <Table headers={['Name', 'Phone', 'Email', 'Last Visit', 'Action']}>
            {customers.map((c) => (
              <tr key={c._id}>
                <td style={{ fontWeight: '500', color: 'white' }}>{c.name}</td>
                <td>{c.phone}</td>
                <td>{c.email || 'N/A'}</td>
                <td>{new Date(c.lastVisit).toLocaleDateString()}</td>
                <td>
                  <Button variant="outline" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>View History</Button>
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No customers found.</td>
              </tr>
            )}
          </Table>
        )}
      </Card>
    </div>
  );
}
