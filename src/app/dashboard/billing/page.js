'use client';
import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Trash2, Printer, Search } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function Billing() {
  const [items, setItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [customer, setCustomer] = useState('');
  const [phone, setPhone] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const searchRef = useRef(null);

  // Customer lookup by phone
  useEffect(() => {
    if (!phone || phone.length < 11) {
      if (phone.length === 0) setCustomer('');
      return;
    }

    const lookupCustomer = async () => {
      try {
        const res = await fetch(`/api/customers?phone=${encodeURIComponent(phone)}`);
        const data = await res.json();
        if (data.data) {
          setCustomer(data.data.name);
        }
      } catch (err) {
        console.error('Failed to lookup customer:', err);
      }
    };

    const timeoutId = setTimeout(lookupCustomer, 500);
    return () => clearTimeout(timeoutId);
  }, [phone]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/bd-medicines/search?q=${encodeURIComponent(searchQuery)}`);
        const data = await res.json();
        setSearchResults(data.data || []);
        setShowDropdown(true);
      } catch (err) {
        console.error('Failed to search medicines:', err);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const total = items.reduce((acc, curr) => {
    const price = parseFloat(curr.price) || 0;
    return acc + (curr.qty * price);
  }, 0);

  const addMedicineToCart = (medicine) => {
    setItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === medicine.id);
      if (existingItem) {
        // Increase quantity if already in cart
        return prevItems.map(item => 
          item.id === medicine.id 
            ? { ...item, qty: item.qty + 1 }
            : item
        );
      } else {
        // Add new item
        return [...prevItems, { 
          id: medicine.id, 
          name: `${medicine.brand_name} ${medicine.strength || ''}`.trim(), 
          qty: 1, 
          price: medicine.price === 'N/A' ? '0.00' : medicine.price 
        }];
      }
    });
    
    // Clear search after adding
    setSearchQuery('');
    setShowDropdown(false);
  };

  const removeItem = (id) => {
    setItems(items.filter(item => item.id !== id));
  };

  const updateQuantity = (id, newQty) => {
    if (newQty < 1) return;
    setItems(items.map(item => item.id === id ? { ...item, qty: newQty } : item));
  };

  const handleCompleteOrder = async () => {
    if (items.length === 0) return;
    setIsProcessing(true);

    try {
      // 1. Save to MongoDB
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: customer || 'Guest',
          items: items,
          total: total
        })
      });

      if (!res.ok) throw new Error('Failed to save sale');

      // 2. Generate PDF
      const doc = new jsPDF();
      doc.text('Pharmacy POS - Receipt', 14, 20);
      doc.setFontSize(10);
      doc.text(`Date: ${new Date().toLocaleString()}`, 14, 30);
      doc.text(`Customer: ${customer || 'Guest'}`, 14, 36);

      const tableData = items.map(item => [
        item.name,
        item.qty.toString(),
        `BDT ${parseFloat(item.price).toFixed(2)}`,
        `BDT ${(item.qty * parseFloat(item.price)).toFixed(2)}`
      ]);

      autoTable(doc, {
        startY: 45,
        head: [['Item', 'Qty', 'Unit Price', 'Total']],
        body: tableData,
        foot: [['', '', 'Grand Total', `BDT ${total.toFixed(2)}`]],
        theme: 'striped',
        headStyles: { fillColor: [30, 41, 59] }
      });

      doc.save(`receipt-${Date.now()}.pdf`);

      // 3. Clear Cart
      setItems([]);
      setCustomer('');
      
    } catch (err) {
      console.error('Checkout error:', err);
      alert('Failed to complete order. Check console.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div>
      <h1 style={{ marginBottom: '24px' }}>Billing & POS</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        
        {/* Left Side: Items List */}
        <Card className="glass-panel">
          <div style={{ position: 'relative', marginBottom: '24px' }} ref={searchRef}>
            <div style={{ position: 'relative' }}>
               <Search size={20} style={{ position: 'absolute', left: '12px', top: '38px', color: 'var(--text-muted)' }} />
               <Input 
                 label="Search Product" 
                 placeholder="Type brand name (e.g. Napa, Seclo)..." 
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 onFocus={() => { if (searchResults.length > 0) setShowDropdown(true); }}
                 style={{ paddingLeft: '40px' }}
               />
            </div>
            
            {/* Autocomplete Dropdown */}
            {showDropdown && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                background: '#1e293b', /* Solid concrete/slate background */
                border: '1px solid var(--glass-border)',
                borderRadius: '8px',
                maxHeight: '300px',
                overflowY: 'auto',
                zIndex: 10,
                boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
                marginTop: '4px'
              }}>
                {isSearching ? (
                   <div style={{ padding: '12px', textAlign: 'center', color: 'var(--text-muted)' }}>Searching...</div>
                ) : searchResults.length > 0 ? (
                  searchResults.map(med => (
                    <div 
                      key={med.id}
                      onClick={() => addMedicineToCart(med)}
                      style={{ 
                        padding: '12px 16px', 
                        borderBottom: '1px solid rgba(255,255,255,0.05)',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        transition: 'background 0.2s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <div>
                        <div style={{ fontWeight: '600', color: 'white' }}>{med.brand_name} <span style={{ fontSize: '0.85em', color: 'var(--text-muted)' }}>{med.strength}</span></div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{med.generic} • {med.dosage_form}</div>
                      </div>
                      <div style={{ fontWeight: '600', color: 'var(--accent)' }}>
                        ৳ {med.price}
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ padding: '12px', textAlign: 'center', color: 'var(--text-muted)' }}>No medicines found.</div>
                )}
              </div>
            )}
          </div>

          <Table headers={['Product', 'Qty', 'Unit Price', 'Total', '']}>
            {items.map((item) => (
              <tr key={item.id}>
                <td style={{ fontWeight: '500', color: 'white' }}>{item.name}</td>
                <td>
                  <input 
                    type="number" 
                    value={item.qty} 
                    onChange={(e) => updateQuantity(item.id, parseInt(e.target.value) || 1)}
                    className="input-field" 
                    style={{ width: '60px', padding: '6px' }}
                    min="1"
                  />
                </td>
                <td>৳ {parseFloat(item.price).toFixed(2)}</td>
                <td>৳ {(item.qty * parseFloat(item.price)).toFixed(2)}</td>
                <td>
                  <button onClick={() => removeItem(item.id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}>
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No items added to the bill.</td>
              </tr>
            )}
          </Table>
        </Card>

        {/* Right Side: Summary */}
        <Card className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '24px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px' }}>Order Summary</h3>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
            <span>৳ {total.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px', paddingTop: '12px', borderTop: '1px solid var(--glass-border)', fontSize: '1.25rem', fontWeight: '700', color: 'var(--accent)' }}>
            <span>Total <span style={{ fontSize: '0.75rem', fontWeight: '400', color: 'var(--text-muted)', marginLeft: '8px' }}>(Tax incl.)</span></span>
            <span>৳ {total.toFixed(2)}</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input 
              label="Phone Number" 
              placeholder="e.g. 017xxxxxxxx" 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Input 
              label="Customer Name" 
              placeholder="Auto-filled or manual" 
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
            />
          </div>

          <div style={{ marginTop: 'auto', paddingTop: '24px', display: 'flex', gap: '12px' }}>
            <Button variant="outline" style={{ flex: 1 }}><Printer size={18} /> Print</Button>
            <Button 
              variant="primary" 
              style={{ flex: 2 }}
              onClick={handleCompleteOrder}
              disabled={items.length === 0 || isProcessing}
            >
              {isProcessing ? 'Processing...' : 'Complete Order'}
            </Button>
          </div>
        </Card>

      </div>
    </div>
  );
}
