import { useEffect, useState, useCallback } from 'react';
import { Clock, CheckCircle } from 'lucide-react';
import { getPendingPropertiesApi } from '../../api/admin';
import { approvePropertyApi } from '../../api/properties';
import { Spinner, EmptyState, Modal } from '../../components/ui';
import PropertyCard from '../../components/property/PropertyCard';
import PropertyDetail from '../../components/property/PropertyDetail';
import toast from 'react-hot-toast';
import { useOutletContext } from 'react-router-dom';

export default function Pending() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewProp, setViewProp] = useState(null);
  const { refreshPending } = useOutletContext() || {};

  const fetchPending = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getPendingPropertiesApi();
      setProperties(data.data);
    } catch {
      toast.error('Failed to load pending properties');
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchPending(); }, [fetchPending]);

  const handleApprove = async (id) => {
    try {
      await approvePropertyApi(id);
      toast.success('Property approved!');
      fetchPending();
      refreshPending?.();
    } catch (e) {
      toast.error('Approval failed');
    }
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pending Approvals</h1>
          <p className="text-sm text-gray-500 mt-0.5">{properties.length} properties awaiting review</p>
        </div>
        {properties.length > 0 && (
          <span className="ml-auto bg-amber-100 text-amber-700 text-sm font-bold px-3 py-1 rounded-full">
            {properties.length} pending
          </span>
        )}
      </div>

      {loading ? <Spinner /> : properties.length === 0 ? (
        <EmptyState
          icon={CheckCircle}
          title="All caught up!"
          description="No properties are awaiting approval right now."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {properties.map(p => (
            <PropertyCard
              key={p._id} property={p}
              onView={setViewProp}
              onEdit={() => {}}
              onDelete={() => {}}
              onApprove={handleApprove}
            />
          ))}
        </div>
      )}

      <PropertyDetail property={viewProp} onClose={() => setViewProp(null)} onApproved={() => { fetchPending(); refreshPending?.(); }} />
    </div>
  );
}
