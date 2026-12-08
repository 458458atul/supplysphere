'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function PurchaseOrdersPage() {
  const [user, setUser] = useState<any>(null);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [pos, setPos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  // Form State
  const [formData, setFormData] = useState({
    supplierId: '',
    itemId: '',
    quantity: 1,
    unitPrice: 100,
  });

  const fetchData = async () => {
    if (!token) return;
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const [supRes, itemRes, poRes] = await Promise.all([
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/suppliers`, config),
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/items`, config),
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/purchase-orders`, config)
      ]);
      setSuppliers(supRes.data);
      setItems(itemRes.data);
      setPos(poRes.data);
    } catch (err) {
      console.error(err);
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

  const createPO = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.supplierId || !formData.itemId) return alert("Select supplier and item");

    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const payload = {
        supplierId: formData.supplierId,
        plantId: '550e8400-e29b-41d4-a716-446655440001', 
        expectedDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        lines: [{
          itemId: formData.itemId,
          quantity: Number(formData.quantity),
          unitId: '550e8400-e29b-41d4-a716-446655440000',
          unitPrice: Number(formData.unitPrice)
        }]
      };

      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/purchase-orders`, payload, config);
      alert('Purchase Order Created Successfully!');
      fetchData(); 
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to create PO');
    }
  };

  if (!user) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm mb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-4">
              <button onClick={() => router.push('/dashboard')} className="text-blue-600 hover:underline font-medium">&larr; Back to Dashboard</button>
              <h1 className="text-xl font-bold text-gray-800">Purchase Orders</h1>
            </div>
            <button onClick={handleLogout} className="text-sm text-red-600 font-medium">Logout</button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Create PO Form */}
          <div className="bg-white p-6 rounded-lg shadow h-fit">
            <h2 className="text-lg font-bold mb-4">Create New PO</h2>
            <form onSubmit={createPO} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Supplier</label>
                <select required className="w-full p-2 border rounded"
                  value={formData.supplierId} onChange={e => setFormData({...formData, supplierId: e.target.value})}>
                  <option value="">Select Supplier</option>
                  {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Item</label>
                <select required className="w-full p-2 border rounded"
                  value={formData.itemId} onChange={e => setFormData({...formData, itemId: e.target.value})}>
                  <option value="">Select Item</option>
                  {items.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Quantity</label>
                <input type="number" required min="1" className="w-full p-2 border rounded"
                  value={formData.quantity} onChange={e => setFormData({...formData, quantity: Number(e.target.value)})} />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Unit Price (₹)</label>
                <input type="number" required min="1" className="w-full p-2 border rounded"
                  value={formData.unitPrice} onChange={e => setFormData({...formData, unitPrice: Number(e.target.value)})} />
              </div>

              <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
                Create PO
              </button>
            </form>
          </div>

          {/* PO List */}
          <div className="md:col-span-2 bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-bold mb-4">Existing Purchase Orders</h2>
            {loading ? <p>Loading...</p> : pos.length === 0 ? <p className="text-gray-500">No POs found.</p> : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">PO Number</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Supplier</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {pos.map(po => (
                      <tr key={po.id}>
                        <td className="px-4 py-2 text-sm font-medium text-gray-900">{po.poNumber}</td>
                        <td className="px-4 py-2 text-sm text-gray-500">{po.supplier?.name}</td>
                        <td className="px-4 py-2 text-sm text-gray-500">₹{po.totalAmount}</td>
                        <td className="px-4 py-2 text-sm">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            po.status === 'RECEIVED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {po.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}