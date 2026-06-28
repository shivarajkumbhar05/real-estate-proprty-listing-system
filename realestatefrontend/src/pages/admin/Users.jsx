import { useEffect, useState, useCallback } from 'react';
import { Plus, Users, Search, Edit2, Trash2, Shield } from 'lucide-react';
import { getUsersApi, createUserApi, updateUserApi, deleteUserApi } from '../../api/admin';
import { Spinner, Badge, Button, Modal, Input, Select, EmptyState, ConfirmDialog, Alert } from '../../components/ui';
import { formatDate, roleColors } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterRole, setFilterRole] = useState('');
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [deleteUser, setDeleteUser] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'buyer', phone: '' });
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterRole) params.role = filterRole;
      const { data } = await getUsersApi(params);
      setUsers(data.data);
    } catch {
      toast.error('Failed to load users');
    }
    setLoading(false);
  }, [filterRole]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError(''); setCreating(true);
    try {
      await createUserApi(newUser);
      toast.success('User created!');
      setShowCreate(false);
      setNewUser({ name: '', email: '', password: '', role: 'buyer', phone: '' });
      fetchUsers();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Creation failed');
    }
    setCreating(false);
  };

  const handleRoleChange = async (id, role) => {
    try {
      await updateUserApi(id, { role });
      toast.success('Role updated');
      fetchUsers();
    } catch {
      toast.error('Failed to update role');
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteUserApi(deleteUser._id);
      toast.success('User deactivated');
      setDeleteUser(null);
      fetchUsers();
    } catch {
      toast.error('Failed to deactivate user');
    }
    setDeleting(false);
  };

  const setN = (k) => (e) => setNewUser(u => ({ ...u, [k]: e.target.value }));

  const filtered = users.filter(u =>
    !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          <p className="text-sm text-gray-500 mt-0.5">{users.length} total users</p>
        </div>
        <Button icon={Plus} onClick={() => setShowCreate(true)}>Add User</Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="input pl-9" placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input sm:w-36" value={filterRole} onChange={e => setFilterRole(e.target.value)}>
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="agent">Agent</option>
          <option value="buyer">Buyer</option>
        </select>
      </div>

      {loading ? <Spinner /> : filtered.length === 0 ? (
        <EmptyState icon={Users} title="No users found" description="Try a different search or role filter." />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['User', 'Email', 'Phone', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(u => (
                  <tr key={u._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {u.name?.[0]?.toUpperCase()}
                        </div>
                        <span className="font-medium text-gray-900">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{u.email}</td>
                    <td className="px-4 py-3 text-gray-400">{u.phone || '—'}</td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        onChange={e => handleRoleChange(u._id, e.target.value)}
                        className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                      >
                        <option value="admin">admin</option>
                        <option value="agent">agent</option>
                        <option value="buyer">buyer</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <Badge color={u.isActive ? 'green' : 'red'}>{u.isActive ? 'Active' : 'Inactive'}</Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-400">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {u.isActive && (
                          <button onClick={() => setDeleteUser(u)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors" title="Deactivate">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {filtered.map(u => (
              <div key={u._id} className="card p-4 flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold shrink-0">
                  {u.name?.[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-gray-900">{u.name}</p>
                    <Badge color={u.role === 'admin' ? 'red' : u.role === 'agent' ? 'purple' : 'blue'}>{u.role}</Badge>
                    <Badge color={u.isActive ? 'green' : 'red'}>{u.isActive ? 'Active' : 'Inactive'}</Badge>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{u.email}</p>
                  <p className="text-xs text-gray-400 mt-0.5">Joined {formatDate(u.createdAt)}</p>
                </div>
                {u.isActive && (
                  <button onClick={() => setDeleteUser(u)} className="p-1.5 text-gray-400 hover:text-red-500">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Create User Modal */}
      <Modal open={showCreate} onClose={() => { setShowCreate(false); setFormError(''); }} title="Create User" size="sm">
        <form onSubmit={handleCreate}>
          <Alert message={formError} onClose={() => setFormError('')} className="mb-4" />
          <Input label="Full Name" value={newUser.name} onChange={setN('name')} required placeholder="John Doe" />
          <Input label="Email" type="email" value={newUser.email} onChange={setN('email')} required placeholder="john@example.com" />
          <Input label="Password" type="password" value={newUser.password} onChange={setN('password')} required placeholder="Min 6 characters" />
          <Input label="Phone" value={newUser.phone} onChange={setN('phone')} placeholder="9876543210" />
          <Select label="Role" value={newUser.role} onChange={setN('role')}>
            <option value="buyer">Buyer</option>
            <option value="agent">Agent</option>
            <option value="admin">Admin</option>
          </Select>
          <div className="flex gap-3 justify-end mt-2">
            <Button type="button" variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button type="submit" loading={creating}>Create User</Button>
          </div>
        </form>
      </Modal>

      {/* Deactivate Confirm */}
      <ConfirmDialog
        open={!!deleteUser}
        onClose={() => setDeleteUser(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Deactivate User"
        message={`Deactivate "${deleteUser?.name}"? They will no longer be able to log in.`}
        confirmLabel="Deactivate"
      />
    </div>
  );
}
