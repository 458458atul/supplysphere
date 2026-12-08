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

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (!token || !userStr) {
      router.push('/login');
      return;
    }

    setUser(JSON.parse(userStr));

    // Fetch Data from APIs
    const fetchData = async () => {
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

    fetchData();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  if (!user) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <h1 className="text-xl font-bold text-gray-800">SupplySphere Dashboard</h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">Welcome, {user.fullName} ({user.role})</span>
              <button onClick={handleLogout} className="text-sm text-red-600 hover:text-red-800 font-medium">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0 space-y-6">
          
          {/* Suppliers Card */}
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6 flex justify-between items-center border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Suppliers</h3>
            </div>
            <div className="p-4">
              {loading ? (
                <p className="text-gray-500">Loading suppliers...</p>
              ) : suppliers.length === 0 ? (
                <p className="text-gray-500">No suppliers found.</p>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {suppliers.map((sup) => (
                    <li key={sup.id} className="py-3 flex justify-between">
                      <span className="font-semibold text-gray-800">{sup.name}</span>
                      <span className="text-gray-500 text-sm">{sup.code} | {sup.email}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Items Card */}
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6 flex justify-between items-center border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Inventory Items</h3>
            </div>
            <div className="p-4">
              {loading ? (
                <p className="text-gray-500">Loading items...</p>
              ) : items.length === 0 ? (
                <p className="text-gray-500">No items found.</p>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {items.map((item) => (
                    <li key={item.id} className="py-3 flex justify-between">
                      <span className="font-semibold text-gray-800">{item.name}</span>
                      <span className="text-gray-500 text-sm">{item.code} | Type: {item.type}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}