import type * as React from 'react';
import { useState } from 'react';
import { Shield, UserPlus } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { createId } from '../../data/constants';
import type { AppUser, UserRole } from '../../types';

export const UserManagementView: React.FC = () => {
  const { users, permissions, saveUser, notify } = usePortal();
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newDept, setNewDept] = useState('Media & Communications');
  const [newRole, setNewRole] = useState<UserRole>('MEDIA_TEAM');

  if (!permissions.canManageUsers) {
    return (
      <div className="bg-white rounded-2xl border border-[#C5CEDB] p-8 text-center">
        <Shield className="w-8 h-8 text-[#0754C8] mx-auto mb-2" />
        <h3 className="text-base font-bold text-[#06133D]">Administrator Access Required</h3>
        <p className="text-xs text-slate-600 mt-1">
          Only Administrators can view and manage portal user roles.
        </p>
      </div>
    );
  }

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim() || !newName.trim()) return;
    const record: AppUser = {
      uid: createId('usr'),
      email: newEmail.trim(),
      displayName: newName.trim(),
      department: newDept.trim(),
      role: newRole,
      active: true,
      createdAt: new Date().toISOString(),
    };
    await saveUser(record);
    setNewEmail('');
    setNewName('');
    notify({
      type: 'success',
      title: 'Team member profile added',
      description: `${record.displayName} (${record.role})`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#C5CEDB] p-5 shadow-xs">
        <h2 className="text-lg font-bold text-[#06133D]">User Roles &amp; Access Control</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Assign roles enforced by Firestore &amp; Storage security rules: <strong>ADMIN</strong>{' '}
          (full control), <strong>MEDIA_TEAM</strong> (create/edit own designs), and{' '}
          <strong>VIEWER</strong> (read &amp; download approved designs).
        </p>

        <form onSubmit={handleAddUser} className="mt-4 grid grid-cols-1 sm:grid-cols-5 gap-2.5">
          <input
            type="text"
            required
            placeholder="Full Name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#C5CEDB] text-xs"
          />
          <input
            type="email"
            required
            placeholder="Email Address"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#C5CEDB] text-xs"
          />
          <input
            type="text"
            placeholder="Department"
            value={newDept}
            onChange={(e) => setNewDept(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#C5CEDB] text-xs"
          />
          <select
            value={newRole}
            onChange={(e) => setNewRole(e.target.value as UserRole)}
            className="px-3 py-2 rounded-xl border border-[#C5CEDB] text-xs font-semibold text-[#071B57]"
          >
            <option value="ADMIN">ADMIN</option>
            <option value="MEDIA_TEAM">MEDIA TEAM</option>
            <option value="VIEWER">VIEWER</option>
          </select>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#0754C8] hover:bg-[#071B57] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add User</span>
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl border border-[#C5CEDB] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#EAF3FF]/70 border-b border-[#C5CEDB] text-[11px] font-bold uppercase tracking-wider text-[#071B57]">
                <th className="py-3 px-4">Member</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {users.map((u) => (
                <tr key={u.uid} className="hover:bg-[#F8FAFF]">
                  <td className="py-3 px-4">
                    <p className="font-bold text-[#06133D]">{u.displayName}</p>
                    <p className="text-[11px] text-slate-500">{u.email}</p>
                  </td>
                  <td className="py-3 px-4 text-slate-600">{u.department || 'General'}</td>
                  <td className="py-3 px-4">
                    <select
                      value={u.role}
                      onChange={(e) =>
                        saveUser({ ...u, role: e.target.value as UserRole })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-[#C5CEDB] bg-white text-xs font-bold text-[#0754C8]"
                    >
                      <option value="ADMIN">ADMIN</option>
                      <option value="MEDIA_TEAM">MEDIA TEAM</option>
                      <option value="VIEWER">VIEWER</option>
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => saveUser({ ...u, active: !u.active })}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                        u.active
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      {u.active ? 'Active' : 'Suspended'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
