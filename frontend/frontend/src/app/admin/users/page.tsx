'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import type { AdminUser } from '@/lib/adminApi';

export default function AdminUsersPage() {
  const { token } = useAuthStore();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [message, setMessage] = useState('');

  const loadUsers = () => {
    if (!token) return;
    api<{ data: AdminUser[] }>('/admin/users', { token }).then((r) => setUsers(r.data)).catch(console.error);
  };

  useEffect(() => {
    loadUsers();
  }, [token]);

  const updateRole = async (id: string, role: string) => {
    if (!token) return;
    await api(`/admin/users/${id}/role`, { method: 'PUT', token, body: JSON.stringify({ role }) });
    setMessage('Role updated');
    loadUsers();
  };

  const toggleStatus = async (id: string, isActive: boolean) => {
    if (!token) return;
    await api(`/admin/users/${id}/status`, { method: 'PUT', token, body: JSON.stringify({ isActive }) });
    setMessage(isActive ? 'User activated' : 'User deactivated');
    loadUsers();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Users</h1>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Manage roles and account status.</p>
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-900/20">{message}</p>}

      <div className="card mt-8 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left dark:border-gray-700">
              <th className="pb-3 pr-4 font-semibold">Name</th>
              <th className="pb-3 pr-4 font-semibold">Email</th>
              <th className="pb-3 pr-4 font-semibold">Role</th>
              <th className="pb-3 pr-4 font-semibold">Status</th>
              <th className="pb-3 font-semibold">Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-3 pr-4">{u.name}</td>
                <td className="py-3 pr-4 text-gray-600 dark:text-gray-400">{u.email}</td>
                <td className="py-3 pr-4">
                  <select
                    value={u.role}
                    onChange={(e) => updateRole(u._id, e.target.value)}
                    className="rounded border border-gray-300 bg-white px-2 py-1 text-xs dark:border-gray-700 dark:bg-gray-900"
                  >
                    <option value="user">user</option>
                    <option value="moderator">moderator</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td className="py-3 pr-4">
                  <button
                    onClick={() => toggleStatus(u._id, !u.isActive)}
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {u.isActive ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td className="py-3 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
