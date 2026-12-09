import React, { useState } from 'react';
import '../styles/admin.css';

export default function UserManagement() {
  const [users, setUsers] = useState([
    { id: 1, name: 'Admin User', role: 'Admin', email: 'admin@store.local' },
    { id: 2, name: 'John Doe', role: 'Cashier', email: 'john@store.local' }
  ]);
  const [showModal, setShowModal] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', role: 'Cashier', email: '' });

  const handleAddUser = () => {
    setUsers([...users, { ...newUser, id: Date.now() }]);
    setShowModal(false);
    setNewUser({ name: '', role: 'Cashier', email: '' });
  };

  const handleDelete = (id) => {
    setUsers(users.filter(u => u.id !== id));
  };

  return (
    <div className="glass-container">
      <div className="flex-row">
        <h1 className="page-title" style={{ marginBottom: 0 }}>User Management</h1>
        <button className="btn" onClick={() => setShowModal(true)}>+ Add User</button>
      </div>

      <table className="table" style={{ marginTop: '20px' }}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user.id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>
                <button className="btn secondary" style={{ marginRight: '10px', padding: '6px 12px' }}>Edit</button>
                <button className="btn danger" style={{ padding: '6px 12px' }} onClick={() => handleDelete(user.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-container" style={{ width: '400px' }}>
            <h2>Add New User</h2>
            <div className="form-group">
              <label>Name</label>
              <input type="text" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Role</label>
              <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}>
                <option>Admin</option>
                <option>Manager</option>
                <option>Cashier</option>
                <option>Stockist</option>
              </select>
            </div>
            <div className="flex-row" style={{ marginTop: '20px', marginBottom: 0 }}>
              <button className="btn secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn" onClick={handleAddUser}>Save User</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
