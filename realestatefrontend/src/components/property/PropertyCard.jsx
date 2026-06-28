import { BedDouble, Bath, Car, Maximize2, MapPin, Eye, Edit, Trash2, CheckCircle } from 'lucide-react';
import { formatPrice, getImageUrl, statusColors, typeColors } from '../../utils/helpers';
import { Badge, Button } from '../ui';
import { useAuth } from '../../context/AuthContext';

export default function PropertyCard({ property, onView, onEdit, onDelete, onApprove }) {
  const { user } = useAuth();
  const img = property.images?.[0];
  const canEdit = user?.role === 'admin' || (user?.role === 'agent' && property.agent?._id === user?._id);

  return (
    <div className="card overflow-hidden group hover:shadow-md transition-all duration-200">
      {/* Image */}
      <div className="relative h-48 bg-gray-100 overflow-hidden">
        {img ? (
          <img
            src={getImageUrl(img.path)}
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => { e.target.src = ''; e.target.parentElement.classList.add('flex','items-center','justify-center'); }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          <Badge color={property.status === 'sale' ? 'blue' : property.status === 'rent' ? 'purple' : 'gray'}>
            For {property.status}
          </Badge>
          <Badge color={typeColors[property.type] ? property.type === 'house' ? 'green' : property.type === 'villa' ? 'amber' : property.type === 'plot' ? 'orange' : property.type === 'commercial' ? 'red' : property.type === 'office' ? 'indigo' : 'sky' : 'gray'}>
            {property.type}
          </Badge>
        </div>
        {!property.isApproved && (
          <div className="absolute top-2.5 right-2.5">
            <Badge color="yellow">Pending</Badge>
          </div>
        )}
        {property.images?.length > 1 && (
          <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full">
            +{property.images.length - 1} photos
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-1 line-clamp-1">{property.title}</h3>
        <p className="text-xs text-gray-500 flex items-center gap-1 mb-3">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          {property.location?.city}, {property.location?.state}
        </p>

        <div className="flex flex-wrap gap-3 mb-3 text-xs text-gray-500">
          {property.bedrooms > 0 && (
            <span className="flex items-center gap-1"><BedDouble className="w-3.5 h-3.5" />{property.bedrooms} Beds</span>
          )}
          {property.bathrooms > 0 && (
            <span className="flex items-center gap-1"><Bath className="w-3.5 h-3.5" />{property.bathrooms} Baths</span>
          )}
          {property.parking && (
            <span className="flex items-center gap-1"><Car className="w-3.5 h-3.5" />Parking</span>
          )}
          <span className="flex items-center gap-1"><Maximize2 className="w-3.5 h-3.5" />{property.area} {property.areaUnit}</span>
        </div>

        <div className="flex items-center justify-between">
          <p className="text-lg font-bold text-primary-600">{formatPrice(property.price)}</p>
          <div className="flex gap-1.5">
            <button
              onClick={() => onView(property)}
              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
              title="View"
            >
              <Eye className="w-4 h-4" />
            </button>
            {canEdit && (
              <>
                <button onClick={() => onEdit(property)} className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors" title="Edit">
                  <Edit className="w-4 h-4" />
                </button>
                <button onClick={() => onDelete(property)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors" title="Delete">
                  <Trash2 className="w-4 h-4" />
                </button>
              </>
            )}
            {user?.role === 'admin' && !property.isApproved && (
              <button onClick={() => onApprove(property._id)} className="p-1.5 rounded-lg hover:bg-green-50 text-gray-400 hover:text-green-600 transition-colors" title="Approve">
                <CheckCircle className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
