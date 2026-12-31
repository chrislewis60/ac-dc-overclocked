import { createContext, lazy, Suspense, useContext, useEffect, useState } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router';
import './admin.css';
import { ApiError, getAdminSession } from '../api/client.js';
import { AdminLayout } from './AdminLayout.js';
import { SignInPage } from './SignInPage.js';

const DashboardPage = lazy(() => import('./DashboardPage.js'));
const ContentPage = lazy(() => import('./content/ContentPage.js'));
const PeoplePage = lazy(() => import('./PeoplePage.js'));

interface AdminIdentity {
  email: string;
}

const AdminContext = createContext<AdminIdentity | null>(null);

export function useAdminIdentity(): AdminIdentity {
  const identity = useContext(AdminContext);
  if (!identity) {
    throw new Error('Admin identity is not available');
  }
  return identity;
}

function RequireAdmin() {
  const location = useLocation();
  const [identity, setIdentity] = useState<AdminIdentity | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadSession() {
    setLoading(true);
    setError('');
    try {
      setIdentity(await getAdminSession());
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) {
        setIdentity(null);
      } else {
        setError(cause instanceof Error ? cause.message : 'Could not verify the admin session.');
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadSession();
  }, []);

  if (loading) {
    return (
      <main className="admin-status" aria-live="polite">
        Checking admin session…
      </main>
    );
  }
  if (error) {
    return (
      <main className="admin-status">
        <p className="admin-error" role="alert">
          {error}
        </p>
        <button type="button" className="button" onClick={() => void loadSession()}>
          Try again
        </button>
      </main>
    );
  }
  if (!identity) {
    return <Navigate to="/admin/sign-in" replace state={{ from: location.pathname }} />;
  }

  return (
    <AdminContext.Provider value={identity}>
      <Outlet />
    </AdminContext.Provider>
  );
}

function AuthenticatedAdminLayout() {
  const identity = useAdminIdentity();
  return <AdminLayout email={identity.email} />;
}

function AdminNotFound() {
  return (
    <main id="admin-main" className="admin-content">
      <h1>Admin page not found</h1>
      <p>Choose a section from the admin navigation.</p>
    </main>
  );
}

export default function AdminApp() {
  return (
    <Suspense
      fallback={
        <main className="admin-status" aria-live="polite">
          Loading admin…
        </main>
      }
    >
      <Routes>
        <Route path="sign-in" element={<SignInPage />} />
        <Route element={<RequireAdmin />}>
          <Route element={<AuthenticatedAdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="content/:collection" element={<ContentPage />} />
            <Route path="people" element={<PeoplePage />} />
            <Route path="*" element={<AdminNotFound />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
