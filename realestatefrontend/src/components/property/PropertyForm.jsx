import { useState } from 'react';
import { Input, Select, Textarea, Button, Alert } from '../ui';
import { createPropertyApi, updatePropertyApi } from '../../api/properties';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';

const PROPERTY_TYPES = ['apartment', 'house', 'villa', 'plot', 'commercial', 'office'];
const STATUSES = ['sale', 'rent', 'sold', 'rented'];
const AREA_UNITS = ['sqft', 'sqmt', 'acre', 'bigha'];
const FURNISHED = ['unfurnished', 'semi-furnished', 'fully-furnished'];

export default function PropertyForm({ property, onSuccess, onClose }) {
  const isEdit = !!property;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [images, setImages] = useState([]);
  const [docs, setDocs] = useState([]);

  const [form, setForm] = useState({
    title: property?.title || '',
    description: property?.description || '',
    type: property?.type || 'apartment',
    status: property?.status || 'sale',
    price: property?.price || '',
    area: property?.area || '',
    areaUnit: property?.areaUnit || 'sqft',
    bedrooms: property?.bedrooms ?? 0,
    bathrooms: property?.bathrooms ?? 0,
    floors: property?.floors ?? 1,
    parking: property?.parking ?? false,
    furnished: property?.furnished || 'unfurnished',
    address: property?.location?.address || '',
    city: property?.location?.city || '',
    state: property?.location?.state || '',
    pincode: property?.location?.pincode || '',
    lat: property?.location?.lat || '',
    lng: property?.location?.lng || '',
    amenities: property?.amenities?.join(', ') || '',
  });

  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      images.forEach((f) => fd.append('images', f));
      docs.forEach((f) => fd.append('documents', f));

      if (isEdit) {
        await updatePropertyApi(property._id, fd);
        toast.success('Property updated!');
      } else {
        await createPropertyApi(fd);
        toast.success('Property listed successfully!');
      }
      onSuccess();
    } catch (e) {
      setError(e.response?.data?.message || 'Something went wrong');
    }
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <Alert message={error} onClose={() => setError('')} className="mb-4" />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
        <div className="sm:col-span-2">
          <Input label="Title *" value={form.title} onChange={set('title')} placeholder="3 BHK Apartment in Bandra" required />
        </div>

        <Select label="Property Type *" value={form.type} onChange={set('type')}>
          {PROPERTY_TYPES.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
        </Select>

        <Select label="Status *" value={form.status} onChange={set('status')}>
          {STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </Select>

        <Input label="Price (₹) *" type="number" min="0" value={form.price} onChange={set('price')} placeholder="5000000" required />

        <div className="flex gap-2 items-end mb-4">
          <div className="flex-1">
            <label className="label">Area *</label>
            <input type="number" className="input" value={form.area} onChange={set('area')} placeholder="1200" required min="0" />
          </div>
          <div className="w-28">
            <select className="input" value={form.areaUnit} onChange={set('areaUnit')}>
              {AREA_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>

        <Input label="Bedrooms" type="number" min="0" value={form.bedrooms} onChange={set('bedrooms')} />
        <Input label="Bathrooms" type="number" min="0" value={form.bathrooms} onChange={set('bathrooms')} />
        <Input label="Floors" type="number" min="1" value={form.floors} onChange={set('floors')} />

        <Select label="Furnished" value={form.furnished} onChange={set('furnished')}>
          {FURNISHED.map((f) => <option key={f} value={f}>{f}</option>)}
        </Select>

        <div className="sm:col-span-2 mb-4 flex items-center gap-3">
          <input
            type="checkbox" id="parking" checked={form.parking} onChange={set('parking')}
            className="w-4 h-4 rounded accent-primary-600"
          />
          <label htmlFor="parking" className="text-sm font-medium text-gray-700 cursor-pointer">Parking Available</label>
        </div>
      </div>

      <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3 mt-1">Location</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
        <div className="sm:col-span-2">
          <Input label="Address *" value={form.address} onChange={set('address')} placeholder="Street / Colony / Building" required />
        </div>
        <Input label="City *" value={form.city} onChange={set('city')} placeholder="Mumbai" required />
        <Input label="State *" value={form.state} onChange={set('state')} placeholder="Maharashtra" required />
        <Input label="Pincode" value={form.pincode} onChange={set('pincode')} placeholder="400001" />
        <div className="flex gap-2">
          <Input label="Latitude" value={form.lat} onChange={set('lat')} placeholder="19.076" className="flex-1 mb-4" />
          <Input label="Longitude" value={form.lng} onChange={set('lng')} placeholder="72.877" className="flex-1 mb-4" />
        </div>
      </div>

      <div className="sm:col-span-2">
        <Textarea label="Description *" value={form.description} onChange={set('description')} placeholder="Describe the property..." rows={3} required />
      </div>

      <Input label="Amenities (comma-separated)" value={form.amenities} onChange={set('amenities')} placeholder="Swimming Pool, Gym, Club House, Security" />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 mt-2">
        <div className="mb-4">
          <label className="label">Images (max 10, 5MB each)</label>
          <input type="file" multiple accept="image/*" onChange={(e) => setImages([...e.target.files])}
            className="w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 cursor-pointer"
          />
          {images.length > 0 && <p className="text-xs text-gray-400 mt-1">{images.length} file(s) selected</p>}
        </div>
        <div className="mb-4">
          <label className="label">Documents (max 5, 10MB each)</label>
          <input type="file" multiple accept=".pdf,.doc,.docx" onChange={(e) => setDocs([...e.target.files])}
            className="w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-gray-50 file:text-gray-700 hover:file:bg-gray-100 cursor-pointer"
          />
          {docs.length > 0 && <p className="text-xs text-gray-400 mt-1">{docs.length} file(s) selected</p>}
        </div>
      </div>

      {/* Existing images (edit mode) */}
      {isEdit && property.images?.length > 0 && (
        <div className="mb-4">
          <p className="label">Current Images</p>
          <div className="flex flex-wrap gap-2">
            {property.images.map((img) => (
              <div key={img.filename} className="relative w-16 h-16 rounded-lg overflow-hidden border border-gray-200">
                <img src={`${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'}${img.path}`}
                  alt="" className="w-full h-full object-cover" onError={() => {}} />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-3 justify-end pt-4 border-t border-gray-100 mt-2">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={saving}>{isEdit ? 'Save Changes' : 'List Property'}</Button>
      </div>
    </form>
  );
}
