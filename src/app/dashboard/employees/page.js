'use client';
import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Plus, X } from 'lucide-react';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newEmployee, setNewEmployee] = useState({ 
    name: '', 
    role: '', 
    shift: 'Morning', 
    status: 'Active',
    phone: '',
    email: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await fetch('/api/employees');
      const data = await res.json();
      setEmployees(data.data || []);
    } catch (error) {
      console.error('Failed to fetch employees:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEmployee),
      });
      const data = await res.json();
      if (res.ok) {
        setEmployees([data.data, ...employees]);
        setNewEmployee({ 
          name: '', 
          role: '', 
          shift: 'Morning', 
          status: 'Active',
          phone: '',
          email: ''
        });
        setShowForm(false);
      } else {
        alert(data.error || 'Failed to add employee');
      }
    } catch (error) {
      console.error('Error adding employee:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await fetch(`/api/employees/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setEmployees(employees.map(emp => 
          emp._id === id ? { ...emp, status: newStatus } : emp
        ));
      } else {
        alert('Failed to update status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>Employee Details</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? <X size={18} /> : <Plus size={18} />}
          {showForm ? ' Cancel' : ' Add Employee'}
        </Button>
      </div>

      {showForm && (
        <Card className="glass-panel" style={{ marginBottom: '24px' }}>
          <form onSubmit={handleAddEmployee} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', alignItems: 'flex-end' }}>
            <Input 
              label="Full Name" 
              placeholder="e.g. Robert Fox" 
              value={newEmployee.name}
              onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
              required
            />
            <Input 
              label="Role" 
              placeholder="e.g. Pharmacist" 
              value={newEmployee.role}
              onChange={(e) => setNewEmployee({ ...newEmployee, role: e.target.value })}
              required
            />
            <div style={{ marginBottom: '16px' }}>
              <label className="label">Shift</label>
              <select 
                className="input-field" 
                value={newEmployee.shift}
                onChange={(e) => setNewEmployee({ ...newEmployee, shift: e.target.value })}
                required
              >
                <option value="Morning">Morning</option>
                <option value="Evening">Evening</option>
                <option value="Night">Night</option>
              </select>
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label className="label">Status</label>
              <select 
                className="input-field" 
                value={newEmployee.status}
                onChange={(e) => setNewEmployee({ ...newEmployee, status: e.target.value })}
                required
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div style={{ marginBottom: '16px' }}>
              <Button type="submit" disabled={isSubmitting} style={{ width: '100%' }}>
                {isSubmitting ? 'Adding...' : 'Save Employee'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        {isLoading ? (
          <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading employees...</div>
        ) : (
          <Table headers={['Name', 'Role', 'Shift', 'Status', 'Action']}>
            {employees.map((e) => (
              <tr key={e._id}>
                <td style={{ fontWeight: '500', color: 'white' }}>{e.name}</td>
                <td>{e.role}</td>
                <td>{e.shift}</td>
                <td>
                  <select 
                    value={e.status}
                    onChange={(evt) => handleStatusChange(e._id, evt.target.value)}
                    style={{ 
                      padding: '4px 12px', 
                      fontSize: '0.85rem', 
                      width: 'auto',
                      border: '1px solid var(--glass-border)',
                      background: '#1e293b',
                      color: e.status === 'Active' ? '#10b981' : e.status === 'On Leave' ? '#f59e0b' : '#ef4444',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: '500',
                      outline: 'none'
                    }}
                  >
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </td>
                <td>
                  <Button variant="outline" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Edit Details</Button>
                </td>
              </tr>
            ))}
            {employees.length === 0 && (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No employees found.</td>
              </tr>
            )}
          </Table>
        )}
      </Card>
    </div>
  );
}
