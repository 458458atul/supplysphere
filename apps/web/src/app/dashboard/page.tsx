'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Form states
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [supplierForm, setSupplierForm] = useState({ code: '', name: '', email: '' });
  
  const [showItemForm, setShowItemForm] = useState(false);
  const [itemForm, setItemForm] = useState({ code: '', name: '', type: 'RAW_MATERIAL' });

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const fetchData = async () => {
    if (!token) return;
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const [supplierRes, itemRes] = await Promise.all([
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/suppliers`, config),
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/items`, config)
      ]);
      setSuppliers(supplierRes.data);
      setItems(itemRes.data);
    } catch (err) {
      console.error("Failed to fetch data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (!token || !userStr) {
      router.push('/login');
      return;
    }
    setUser(JSON.parse(userStr));
    fetchData();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const submitSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/suppliers`, supplierForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowSupplierForm(false);
      setSupplierForm({ code: '', name: '', email: '' });
      fetchData(); 
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to add supplier');
    }
  };

  const submitItem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...itemForm,
        baseUnitId: '550e8400-e29b-41d4-a716-446655440000',
        reorderPoint: 10
      };
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/items`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowItemForm(false);
      setItemForm({ code: '', name: '', type: 'RAW_MATERIAL' });
      fetchData(); 
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to add item');
    }
  };

  // Delete functions (Sirf Admin ke liye)
  const deleteSupplier = async (id: string) => {
    if (!confirm('Are you sure you want to delete this supplier?')) return;
    try {
      await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/suppliers/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete supplier');
    }
  };

  if (!user) return <div className="p-8 text-center">Loading...</div>;

  // Role Based Access Logic
  const canManageSuppliers = ['ADMIN', 'PROCUREMENT'].includes(user.role);
  const canManageItems = ['ADMIN', 'WAREHOUSE'].includes(user.role);
  const isAdmin = user.role === 'ADMIN';

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <h1 className="text-xl font-bold text-gray-800">SupplySphere</h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">Welcome, {user.fullName} ({user.role})</span>
              <button onClick={handleLogout} className="text-sm text-red-600 font-medium">Logout</button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="mb-6 px-4 sm:px-0 flex gap-4">
          <button 
            onClick={() => router.push('/purchase-orders')}
            className="bg-indigo-600 text-white px-6 py-2 rounded shadow hover:bg-indigo-700 font-medium"
          >
            View Purchase Orders &rarr;
          </button>
        </div>

        <div className="px-4 py-6 sm:px-0 grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Suppliers Section */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">Suppliers</h3>
              {canManageSuppliers && (
                <button 
                  onClick={() => setShowSupplierForm(!showSupplierForm)}
                  className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                >
                  + Add Supplier
                </button>
              )}
            </div>
            
            {showSupplierForm && canManageSuppliers && (
              <form onSubmit={submitSupplier} className="p-4 bg-gray-50 border-b border-gray-200 space-y-2">
                <input type="text" placeholder="Code (e.g. SUP-002)" required className="w-full p-2 border rounded text-sm"
                  value={supplierForm.code} onChange={e => setSupplierForm({...supplierForm, code: e.target.value})} />
                <input type="text" placeholder="Name" required className="w-full p-2 border rounded text-sm"
                  value={supplierForm.name} onChange={e => setSupplierForm({...supplierForm, name: e.target.value})} />
                <input type="email" placeholder="Email" className="w-full p-2 border rounded text-sm"
                  value={supplierForm.email} onChange={e => setSupplierForm({...supplierForm, email: e.target.value})} />
                <button type="submit" className="bg-green-600 text-white px-4 py-1 rounded text-sm">Save</button>
              </form>
            )}

            <ul className="divide-y divide-gray-200 p-4">
              {loading ? <p>Loading...</p> : suppliers.map(sup => (
                <li key={sup.id} className="py-2 flex justify-between items-center">
                  <div>
                    <span className="font-semibold block">{sup.name}</span>
                    <span className="text-gray-500 text-xs">{sup.code}</span>
                  </div>
                  {isAdmin && (
                    <button onClick={() => deleteSupplier(sup.id)} className="text-red-500 text-sm hover:underline">Remove</button>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Items Section */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">Inventory Items</h3>
              {canManageItems && (
                <button 
                  onClick={() => setShowItemForm(!showItemForm)}
                  className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                >
                  + Add Item
                </button>
              )}
            </div>

            {showItemForm && canManageItems && (
              <form onSubmit={submitItem} className="p-4 bg-gray-50 border-b border-gray-200 space-y-2">
                <input type="text" placeholder="Code (e.g. ITEM-002)" required className="w-full p-2 border rounded text-sm"
                  value={itemForm.code} onChange={e => setItemForm({...itemForm, code: e.target.value})} />
                <input type="text" placeholder="Name" required className="w-full p-2 border rounded text-sm"
                  value={itemForm.name} onChange={e => setItemForm({...itemForm, name: e.target.value})} />
                <select className="w-full p-2 border rounded text-sm"
                  value={itemForm.type} onChange={e => setItemForm({...itemForm, type: e.target.value})}>
                  <option value="RAW_MATERIAL">Raw Material</option>
                  <option value="FINISHED_GOOD">Finished Good</option>
                </select>
                <button type="submit" className="bg-green-600 text-white px-4 py-1 rounded text-sm">Save</button>
              </form>
            )}

            <ul className="divide-y divide-gray-200 p-4">
              {loading ? <p>Loading...</p> : items.map(item => (
                <li key={item.id} className="py-2 flex justify-between items-center">
                  <div>
                    <span className="font-semibold block">{item.name}</span>
                    <span className="text-gray-500 text-xs">{item.code}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

        </div>
      </main>
    </div>
  );
}