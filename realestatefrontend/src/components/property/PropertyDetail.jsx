import { useState } from 'react';
import { Modal, Badge, Button } from '../ui';
import { MapPin, BedDouble, Bath, Car, Maximize2, Layers, Sofa, Eye, CheckCircle, User } from 'lucide-react';
import { formatPrice, formatDate, getImageUrl, statusColors, typeColors } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';
import { approvePropertyApi } from '../../api/properties';
import toast from 'react-hot-toast';

export default function PropertyDetail({ property, onClose, onApproved }) {
  const { user } = useAuth();
  const [imgIdx, setImgIdx] = useState(0);
  const [approving, setApproving] = useState(false);

  if (!property) return null;

  const handleApprove = async () => {
    setApproving(true);
    try {
      await approvePropertyApi(property._id);
      toast.success('Property approved!');
      onApproved?.();
      onClose();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to approve');
    }
    setApproving(false);
  };

  const details = [
    { icon: Layers, label: 'Type', value: property.type },
    { icon: Sofa, label: 'Furnished', value: property.furnished },
    { icon: BedDouble, label: 'Bedrooms', value: property.bedrooms },
    { icon: Bath, label: 'Bathrooms', value: property.bathrooms },
    { icon: Layers, label: 'Floors', value: property.floors },
    { icon: Car, label: 'Parking', value: property.parking ? 'Yes' : 'No' },
    { icon: Maximize2, label: 'Area', value: `${property.area} ${property.areaUnit}` },
    { icon: Eye, label: 'Views', value: property.views },
  ];

  return (
    <Modal open={!!property} onClose={onClose} title={property.title} size="lg">
      {/* Image gallery */}
      {property.images?.length > 0 ? (
        <div className="mb-5">
          <div className="h-56 sm:h-72 bg-gray-100 rounded-xl overflow-hidden mb-2">
            <img
              src={getImageUrl(property.images[imgIdx]?.path)}
              alt=""
              className="w-full h-full object-cover"
              onError={(e) => e.target.style.display = 'none'}
            />
          </div>
          {property.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {property.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setImgIdx(i)}
                  className={`shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 transition-all ${i === imgIdx ? 'border-primary-500' : 'border-transparent'}`}
                >
                  <img src={getImageUrl(img.path)} alt="" className="w-full h-full object-cover" onError={() => {}} />
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* Status badges + price */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <Badge color={property.status === 'sale' ? 'blue' : property.status === 'rent' ? 'purple' : 'gray'}>
          For {property.status}
        </Badge>
        <Badge color="sky">{property.type}</Badge>
        {!property.isApproved && <Badge color="yellow">Pending Approval</Badge>}
        {property.isApproved && <Badge color="green">Approved</Badge>}
        <span className="ml-auto text-xl font-bold text-primary-600">{formatPrice(property.price)}</span>
      </div>

      {/* Location */}
      <div className="flex items-start gap-2 mb-4 text-sm text-gray-600">
        <MapPin className="w-4 h-4 mt-0.5 text-gray-400 shrink-0" />
        <span>
          {property.location?.address}, {property.location?.city}, {property.location?.state}
          {property.location?.pincode ? ` - ${property.location.pincode}` : ''}
        </span>
      </div>

      {/* Detail grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {details.map(({ icon: Icon, label, value }) => (
          <div key={label} className="bg-gray-50 rounded-xl p-3">
            <p className="text-xs text-gray-400 mb-1">{label}</p>
            <p className="text-sm font-semibold text-gray-800 capitalize">{value}</p>
          </div>
        ))}
      </div>

      {/* Description */}
      {property.description && (
        <div className="mb-4">
          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Description</h4>
          <p className="text-sm text-gray-600 leading-relaxed">{property.description}</p>
        </div>
      )}

      {/* Amenities */}
      {property.amenities?.length > 0 && (
        <div className="mb-4">
          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Amenities</h4>
          <div className="flex flex-wrap gap-2">
            {property.amenities.map((a, i) => <Badge key={i} color="sky">{a}</Badge>)}
          </div>
        </div>
      )}

      {/* Agent */}
      {property.agent && (
        <div className="bg-blue-50 rounded-xl p-4 flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
            {property.agent?.name?.[0]?.toUpperCase() || 'A'}
          </div>
          <div>
            <p className="text-sm font-semibold text-primary-800">{property.agent?.name}</p>
            <p className="text-xs text-primary-600">{property.agent?.email}</p>
            {property.agent?.phone && <p className="text-xs text-primary-600">{property.agent?.phone}</p>}
          </div>
          <Badge color="blue" className="ml-auto">Agent</Badge>
        </div>
      )}

      <p className="text-xs text-gray-400 mb-4">Listed on {formatDate(property.createdAt)}</p>

      {/* Admin approve */}
      {user?.role === 'admin' && !property.isApproved && (
        <div className="flex justify-end">
          <Button variant="success" icon={CheckCircle} loading={approving} onClick={handleApprove}>
            Approve Listing
          </Button>
        </div>
      )}
    </Modal>
  );
}
