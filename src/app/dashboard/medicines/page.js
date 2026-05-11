"use client";
import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';

export default function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/bd-medicines')
      .then(res => res.json())
      .then(resData => {
        setMedicines(resData.data || []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch medicines:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>Medicine Brands</h1>
      </div>

      <Card>
        {loading ? (
          <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading medicines data...</div>
        ) : (
          <div>
            <Table headers={['Brand Name', 'Generic Name', 'Dosage', 'Strength', 'Manufacturer', 'Unit Price']}>
              {medicines.map((m) => (
                <tr key={m.id}>
                  <td style={{ fontWeight: '500', color: 'white' }}>{m.brand_name}</td>
                  <td>{m.generic}</td>
                  <td>{m.dosage_form}</td>
                  <td>{m.strength}</td>
                  <td>{m.manufacturer}</td>
                  <td>৳ {m.price}</td>
                </tr>
              ))}
            </Table>
            <div style={{ padding: '16px 24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Showing 50 items. More items are available via API pagination.
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
