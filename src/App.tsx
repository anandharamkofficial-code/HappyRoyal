import {useCallback, useEffect, useState} from 'react';
import {AdminDashboard} from './components/admin/AdminDashboard';
import {AdminLogin} from './components/admin/AdminLogin';
import {PublicSite} from './components/PublicSite';
import defaultContent from './data/defaultContent';
import {isSupabaseConfigured, supabase} from './lib/supabase';
import {fetchPublicDataset, verifyAdminRecord} from './services/contentService';
import type {AdminUser, HappyRoyalDataset} from './types/content';

type RoutePath = '/' | '/admin';

function readRouteFromLocation(): RoutePath {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  return path === '/admin' ? '/admin' : '/';
}

export default function App() {
  const [route, setRoute] = useState<RoutePath>(() => readRouteFromLocation());
  const [dataset, setDataset] = useState<HappyRoyalDataset>(defaultContent);
  const [loadingPublic, setLoadingPublic] = useState(true);
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(isSupabaseConfigured);

  const navigate = useCallback((next: RoutePath) => {
    if (window.location.pathname !== next) {
      window.history.pushState({}, '', next);
    }
    setRoute(next);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(readRouteFromLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const refreshPublicSite = useCallback(async () => {
    setLoadingPublic(true);
    const result = await fetchPublicDataset();
    setDataset(result.data);
    setLoadingPublic(false);
  }, []);

  useEffect(() => {
    void refreshPublicSite();
  }, [refreshPublicSite]);

  useEffect(() => {
    const client = supabase;
    if (!isSupabaseConfigured || !client) {
      setCheckingAuth(false);
      return;
    }

    let active = true;
    let deferredTimer: number | undefined;

    client.auth
      .getSession()
      .then(async ({data}) => {
        if (!active) return;
        const userId = data.session?.user?.id;
        if (!userId) {
          setAdmin(null);
          setCheckingAuth(false);
          return;
        }
        try {
          const verified = await verifyAdminRecord(userId);
          if (!active) return;
          if (!verified) {
            await client.auth.signOut();
            setAdmin(null);
          } else {
            setAdmin(verified);
          }
        } catch {
          if (active) setAdmin(null);
        } finally {
          if (active) setCheckingAuth(false);
        }
      })
      .catch(() => {
        if (active) {
          setAdmin(null);
          setCheckingAuth(false);
        }
      });

    const {data: subscription} = client.auth.onAuthStateChange((_event, session) => {
      if (deferredTimer !== undefined) {
        window.clearTimeout(deferredTimer);
      }
      if (!session?.user) {
        setAdmin(null);
        return;
      }
      const userId = session.user.id;
      deferredTimer = window.setTimeout(() => {
        if (!active) return;
        void verifyAdminRecord(userId)
          .then((verified) => {
            if (!active) return;
            setAdmin(verified);
          })
          .catch(() => {
            if (active) setAdmin(null);
          });
      }, 0);
    });

    return () => {
      active = false;
      if (deferredTimer !== undefined) {
        window.clearTimeout(deferredTimer);
      }
      subscription.subscription.unsubscribe();
    };
  }, []);

  if (route === '/admin') {
    if (checkingAuth) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#09090B] text-sm text-[#A8A49C]">
          Verifying administrator session...
        </div>
      );
    }

    if (!admin) {
      return (
        <AdminLogin
          onSuccess={(verifiedAdmin) => setAdmin(verifiedAdmin)}
          onBackToSite={() => navigate('/')}
        />
      );
    }

    return (
      <AdminDashboard
        admin={admin}
        onSignOut={() => setAdmin(null)}
        onBackToSite={() => {
          void refreshPublicSite();
          navigate('/');
        }}
        onPublicDataChanged={setDataset}
      />
    );
  }

  return (
    <PublicSite
      dataset={dataset}
      loading={loadingPublic}
      onNavigateAdmin={() => navigate('/admin')}
    />
  );
}
