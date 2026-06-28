export const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const getImageUrl = (path) =>
  path ? `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'}${path}` : null;

export const statusColors = {
  sale: 'bg-blue-100 text-blue-700',
  rent: 'bg-purple-100 text-purple-700',
  sold: 'bg-gray-100 text-gray-600',
  rented: 'bg-gray-100 text-gray-600',
};

export const typeColors = {
  apartment: 'bg-sky-100 text-sky-700',
  house: 'bg-green-100 text-green-700',
  villa: 'bg-amber-100 text-amber-700',
  plot: 'bg-orange-100 text-orange-700',
  commercial: 'bg-red-100 text-red-700',
  office: 'bg-indigo-100 text-indigo-700',
};

export const roleColors = {
  admin: 'bg-red-100 text-red-700',
  agent: 'bg-purple-100 text-purple-700',
  buyer: 'bg-blue-100 text-blue-700',
};
