import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, SlidersHorizontal, Building2, ChevronLeft, ChevronRight } from 'lucide-react';
import { getPropertiesApi, deletePropertyApi, approvePropertyApi } from '../../api/properties';
import { useAuth } from '../../context/AuthContext';
import { Button, Spinner, EmptyState, Modal, Alert, ConfirmDialog } from '../../components/ui';
import PropertyCard from '../../components/property/PropertyCard';
import PropertyDetail from '../../components/property/PropertyDetail';
import PropertyForm from '../../components/property/PropertyForm';
import toast from 'react-hot-toast';

const TYPES = ['apartment', 'house', 'villa', 'plot', 'commercial', 'office'];
const STATUSES = ['sale', 'rent', 'sold', 'rented'];

export default function Properties() {
  const { user } = useAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [viewProp, setViewProp] = useState(null);
  const [editProp, setEditProp] = useState(null);
  const [deleteProp, setDeleteProp] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [filters, setFilters] = useState({
    search: '', type: '', status: '', city: '', minPrice: '', maxPrice: '',
    bedrooms: '', furnished: '', sortBy: 'createdAt', order: 'desc',
  });
  const [applied, setApplied] = useState(filters);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12, ...Object.fromEntries(Object.entries(applied).filter(([, v]) => v)) };
      const { data } = await getPropertiesApi(params);
      setProperties(data.data);
      setTotal(data.total);
      setPages(data.pages);
    } catch (e) {
      toast.error('Failed to load properties');
    }
    setLoading(false);
  }, [page, applied]);

  useEffect(() => { fetchProperties(); }, [fetchProperties]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deletePropertyApi(deleteProp._id);
      toast.success('Property deleted');
      setDeleteProp(null);
      fetchProperties();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Delete failed');
    }
    setDeleting(false);
  };

  const handleApprove = async (id) => {
    try {
      await approvePropertyApi(id);
      toast.success('Property approved!');
      fetchProperties();
    } catch (e) {
      toast.error('Approval failed');
    }
  };

  const applyFilters = () => { setApplied(filters); setPage(1); setShowFilters(false); };
  const resetFilters = () => { const f = { search: '', type: '', status: '', city: '', minPrice: '', maxPrice: '', bedrooms: '', furnished: '', sortBy: 'createdAt', order: 'desc' }; setFilters(f); setApplied(f); setPage(1); };
  const setF = (k) => (e) => setFilters(f => ({ ...f, [k]: e.target.value }));

  const canCreate = user?.role === 'admin' || user?.role === 'agent';

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Properties</h1>
          <p className="text-sm text-gray-500 mt-0.5">{total} listings found</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" icon={SlidersHorizontal} onClick={() => setShowFilters(true)}>Filters</Button>
          {canCreate && <Button icon={Plus} onClick={() => setShowCreate(true)}>List Property</Button>}
        </div>
      </div>

      {/* Quick search */}
      <div className="relative mb-6">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          className="input pl-10 pr-4 py-3"
          placeholder="Search by title, location..."
          value={filters.search}
          onChange={setF('search')}
          onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
        />
        <button onClick={applyFilters} className="absolute right-3 top-1/2 -translate-y-1/2 btn-primary btn-sm px-3 py-1.5 rounded-lg text-xs">Search</button>
      </div>

      {/* Active filter tags */}
      {Object.entries(applied).some(([k, v]) => v && !['sortBy', 'order'].includes(k)) && (
        <div className="flex flex-wrap gap-2 mb-4">
          {Object.entries(applied).filter(([k, v]) => v && !['sortBy', 'order'].includes(k)).map(([k, v]) => (
            <span key={k} className="inline-flex items-center gap-1 bg-primary-50 text-primary-700 text-xs font-medium px-3 py-1 rounded-full border border-primary-200">
              {k}: {v}
              <button onClick={() => { setFilters(f => ({ ...f, [k]: '' })); setApplied(a => ({ ...a, [k]: '' })); }} className="ml-1 hover:text-primary-900">×</button>
            </span>
          ))}
          <button onClick={resetFilters} className="text-xs text-gray-400 hover:text-gray-600 px-2">Clear all</button>
        </div>
      )}

      {/* Grid */}
      {loading ? <Spinner /> : properties.length === 0 ? (
        <EmptyState icon={Building2} title="No properties found" description="Try adjusting your filters or search terms." action={canCreate && <Button icon={Plus} onClick={() => setShowCreate(true)}>List a Property</Button>} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {properties.map(p => (
              <PropertyCard
                key={p._id} property={p}
                onView={setViewProp} onEdit={setEditProp}
                onDelete={setDeleteProp} onApprove={handleApprove}
              />
            ))}
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: Math.min(pages, 7) }, (_, i) => {
                const p = pages <= 7 ? i + 1 : page <= 4 ? i + 1 : page >= pages - 3 ? pages - 6 + i : page - 3 + i;
                return (
                  <button key={p} onClick={() => setPage(p)}
                    className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${page === p ? 'bg-primary-600 text-white' : 'border border-gray-200 hover:bg-gray-50 text-gray-700'}`}
                  >{p}</button>
                );
              })}
              <button disabled={page === pages} onClick={() => setPage(p => p + 1)} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}

      {/* Filter Drawer */}
      <Modal open={showFilters} onClose={() => setShowFilters(false)} title="Filter Properties" size="sm">
        <div className="space-y-3">
          <div>
            <label className="label">Property Type</label>
            <select className="input" value={filters.type} onChange={setF('type')}>
              <option value="">All Types</option>
              {TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={filters.status} onChange={setF('status')}>
              <option value="">All</option>
              {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
          </div>
          <div>
            <label className="label">City</label>
            <input className="input" placeholder="e.g. Mumbai" value={filters.city} onChange={setF('city')} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Min Price (₹)</label>
              <input className="input" type="number" placeholder="0" value={filters.minPrice} onChange={setF('minPrice')} />
            </div>
            <div>
              <label className="label">Max Price (₹)</label>
              <input className="input" type="number" placeholder="Any" value={filters.maxPrice} onChange={setF('maxPrice')} />
            </div>
          </div>
          <div>
            <label className="label">Bedrooms</label>
            <select className="input" value={filters.bedrooms} onChange={setF('bedrooms')}>
              <option value="">Any</option>
              {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}+</option>)}
            </select>
          </div>
          <div>
            <label className="label">Furnished</label>
            <select className="input" value={filters.furnished} onChange={setF('furnished')}>
              <option value="">Any</option>
              {['unfurnished', 'semi-furnished', 'fully-furnished'].map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Sort By</label>
              <select className="input" value={filters.sortBy} onChange={setF('sortBy')}>
                <option value="createdAt">Date</option>
                <option value="price">Price</option>
                <option value="area">Area</option>
                <option value="views">Views</option>
              </select>
            </div>
            <div>
              <label className="label">Order</label>
              <select className="input" value={filters.order} onChange={setF('order')}>
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1 justify-center" onClick={resetFilters}>Reset</Button>
            <Button className="flex-1 justify-center" onClick={applyFilters}>Apply Filters</Button>
          </div>
        </div>
      </Modal>

      {/* Property Detail */}
      <PropertyDetail property={viewProp} onClose={() => setViewProp(null)} onApproved={fetchProperties} />

      {/* Create Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="List New Property" size="lg">
        <PropertyForm onSuccess={() => { setShowCreate(false); fetchProperties(); }} onClose={() => setShowCreate(false)} />
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!editProp} onClose={() => setEditProp(null)} title="Edit Property" size="lg">
        {editProp && <PropertyForm property={editProp} onSuccess={() => { setEditProp(null); fetchProperties(); }} onClose={() => setEditProp(null)} />}
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteProp}
        onClose={() => setDeleteProp(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Property"
        message={`Are you sure you want to delete "${deleteProp?.title}"? This action cannot be undone.`}
      />
    </div>
  );
}
