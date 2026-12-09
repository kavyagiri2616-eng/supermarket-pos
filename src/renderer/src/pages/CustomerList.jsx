import React, { useState, useEffect } from 'react';
import CustomerForm from '../components/CustomerForm';
import LoyaltyPoints from '../components/LoyaltyPoints';

export default function CustomerList() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);

  useEffect(() => { loadCustomers(); }, []);

  const loadCustomers = async () => {
    try {
      const data = await window.api.invoke('getCustomers');
      setCustomers(data || []);
    } catch (err) {
      console.error(err);
      setCustomers([]);
    }
  };

  return (
    <div className="page-container">
      <div className="glass-panel header-panel">
        <h2>Customers</h2>
        <div className="actions">
          <input className="glass-input" placeholder="Search by name or phone..." value={search} onChange={e => setSearch(e.target.value)} />
          <button className="glass-button" onClick={() => { setEditingCustomer(null); setIsFormOpen(true); }}>+ Add Customer</button>
        </div>
      </div>
      <div className="glass-panel table-panel">
        <table className="glass-table">
          <thead><tr><th>Name</th><th>Phone</th><th>Loyalty Points</th><th>Actions</th></tr></thead>
          <tbody>
            {customers.filter(c => (c.name || '').toLowerCase().includes((search || '').toLowerCase()) || (c.phone || '').includes(search)).map(c => (
              <tr key={c.id}>
                <td>{c.name}</td><td>{c.phone}</td><td><LoyaltyPoints points={c.points} /></td>
                <td><button className="glass-button small" onClick={() => { setEditingCustomer(c); setIsFormOpen(true); }}>Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {isFormOpen && <CustomerForm customer={editingCustomer} onClose={() => setIsFormOpen(false)} onSave={loadCustomers} />}
    </div>
  );
}
