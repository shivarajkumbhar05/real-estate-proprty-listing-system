import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useState, useEffect } from 'react';
import { getPendingPropertiesApi } from '../../api/admin';
import { useAuth } from '../../context/AuthContext';

export default function AppLayout() {
  const { isAdmin } = useAuth();
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (!isAdmin) return;
    getPendingPropertiesApi()
      .then(({ data }) => setPendingCount(data.data?.length || 0))
      .catch(() => {});
  }, [isAdmin]);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar pendingCount={pendingCount} />
      <main className="flex-1 lg:ml-60 min-h-screen">
        <div className="p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
          <Outlet context={{ refreshPending: () => {
            if (isAdmin) getPendingPropertiesApi().then(({ data }) => setPendingCount(data.data?.length || 0)).catch(() => {});
          }}} />
        </div>
      </main>
    </div>
  );
}
