import { useEffect, useState } from 'react';
import { Building2, Users, Clock, TrendingUp, CheckCircle, Home } from 'lucide-react';
import { getDashboardApi } from '../../api/admin';
import { Spinner, StatCard, Badge } from '../../components/ui';
import { formatPrice, formatDate, roleColors } from '../../utils/helpers';
import toast from 'react-hot-toast';

function MiniBar({ value, max, color = 'bg-primary-500' }) {
  return (
    <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
      <div className={`h-full ${color} rounded-full`} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardApi()
      .then(({ data: d }) => setData(d.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner size="lg" />;
  if (!data) return null;

  const { stats, propertiesByType, propertiesByStatus, recentProperties, recentUsers } = data;
  const maxByType = Math.max(...(propertiesByType?.map(p => p.count) || [1]));
  const maxByStatus = Math.max(...(propertiesByStatus?.map(p => p.count) || [1]));

  const typeColors = { apartment: 'bg-sky-500', house: 'bg-green-500', villa: 'bg-amber-500', plot: 'bg-orange-500', commercial: 'bg-red-500', office: 'bg-indigo-500' };
  const statusColors = { sale: 'bg-blue-500', rent: 'bg-purple-500', sold: 'bg-gray-400', rented: 'bg-gray-400' };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-8">
        <StatCard label="Total Properties" value={stats.totalProperties} icon={Building2} color="blue" />
        <StatCard label="Total Users" value={stats.totalUsers} icon={Users} color="purple" />
        <StatCard label="Pending Approvals" value={stats.pendingApprovals} icon={Clock} color="yellow" />
        <StatCard label="Active Agents" value={stats.totalAgents} icon={Home} color="green" />
        <StatCard label="Buyers" value={stats.totalBuyers} icon={TrendingUp} color="red" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* By type */}
        <div className="card p-5">
          <h3 className="text-sm font-bold text-gray-800 mb-4">Properties by Type</h3>
          <div className="space-y-3">
            {propertiesByType?.map(({ _id, count }) => (
              <div key={_id} className="flex items-center gap-3">
                <span className="text-sm text-gray-600 capitalize w-24 shrink-0">{_id}</span>
                <MiniBar value={count} max={maxByType} color={typeColors[_id] || 'bg-gray-400'} />
                <span className="text-sm font-semibold text-gray-800 ml-auto">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* By status */}
        <div className="card p-5">
          <h3 className="text-sm font-bold text-gray-800 mb-4">Properties by Status</h3>
          <div className="space-y-3">
            {propertiesByStatus?.map(({ _id, count }) => (
              <div key={_id} className="flex items-center gap-3">
                <span className="text-sm text-gray-600 capitalize w-24 shrink-0">{_id}</span>
                <MiniBar value={count} max={maxByStatus} color={statusColors[_id] || 'bg-gray-400'} />
                <span className="text-sm font-semibold text-gray-800 ml-auto">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent rows */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Properties */}
        <div className="card p-5">
          <h3 className="text-sm font-bold text-gray-800 mb-4">Recent Properties</h3>
          <div className="divide-y divide-gray-50">
            {recentProperties?.map(p => (
              <div key={p._id} className="flex items-center gap-3 py-3">
                <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5 text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{p.title}</p>
                  <p className="text-xs text-gray-400">{p.agent?.name} · {p.location?.city}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-primary-600">{formatPrice(p.price)}</p>
                  {!p.isApproved ? <Badge color="yellow">Pending</Badge> : <Badge color="green">Approved</Badge>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Users */}
        <div className="card p-5">
          <h3 className="text-sm font-bold text-gray-800 mb-4">Recent Users</h3>
          <div className="divide-y divide-gray-50">
            {recentUsers?.map(u => (
              <div key={u._id} className="flex items-center gap-3 py-3">
                <div className="w-9 h-9 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                  {u.name?.[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{u.name}</p>
                  <p className="text-xs text-gray-400 truncate">{u.email}</p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <Badge color={u.role === 'admin' ? 'red' : u.role === 'agent' ? 'purple' : 'blue'}>{u.role}</Badge>
                  <span className="text-xs text-gray-400">{formatDate(u.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
