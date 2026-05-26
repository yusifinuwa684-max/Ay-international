import React, { useState, useEffect } from "react";
import { User, Ad, PricingPackage, EmailLog } from "./types";
import PublicAdsBoard from "./components/PublicAdsBoard";
import LoginSignup from "./components/LoginSignup";
import AdvertiserDashboard from "./components/AdvertiserDashboard";
import AdminDashboard from "./components/AdminDashboard";
import { Loader2 } from "lucide-react";

export default function App() {
  // Navigation: 'landing' | 'auth'
  const [view, setView] = useState<'landing' | 'auth'>('landing');
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'signup' | 'forgot'>('login');

  // Authenticated states
  const [token, setToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // App-wide data states
  const [ads, setAds] = useState<Ad[]>([]);
  const [packages, setPackages] = useState<PricingPackage[]>([]);
  
  // Admin-only specific records
  const [adminUsers, setAdminUsers] = useState<User[]>([]);
  const [adminEmails, setAdminEmails] = useState<EmailLog[]>([]);

  // Platform loading states
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  // Fetch all basic campaign details on initial mount
  const fetchPublicData = async () => {
    try {
      // 1. Fetch Pricing Package Structures defined on the server
      const pkgRes = await fetch("/api/pricing");
      const pkgData = await pkgRes.json();
      if (pkgRes.ok) {
        setPackages(pkgData);
      }

      // 2. Fetch Board Catalog active Ads
      const adsRes = await fetch("/api/ads");
      const adsData = await adsRes.json();
      if (adsRes.ok) {
        setAds(adsData);
      }
    } catch (err) {
      console.error("Initial catalog fetching error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Synchronize and load advanced logs/users if token belongs to Alhaji Yusif Maitama (Admin)
  const syncPrivateUserData = async (activeToken: string, activeUser: User) => {
    setIsSyncing(true);
    try {
      // Fetch user specific dynamic advertisements list
      const adsRes = await fetch("/api/ads", {
        headers: { "Authorization": `Bearer ${activeToken}` }
      });
      const adsData = await adsRes.json();
      if (adsRes.ok) {
        setAds(adsData);
      }

      // If user holds Chairman status, synchronize monitoring data maps
      if (activeUser.role === "admin" && activeUser.email === "yusifinuwa684@gmail.com") {
        const usersRes = await fetch("/api/admin/users", {
          headers: { "Authorization": `Bearer ${activeToken}` }
        });
        const usersData = await usersRes.json();
        if (usersRes.ok) {
          setAdminUsers(usersData);
        }

        const emailLogsRes = await fetch("/api/admin/emails", {
          headers: { "Authorization": `Bearer ${activeToken}` }
        });
        const emailsData = await emailLogsRes.json();
        if (emailLogsRes.ok) {
          setAdminEmails(emailsData);
        }
      }
    } catch (err) {
      console.error("Advanced secure synchronizations failed:", err);
    } finally {
      setIsSyncing(false);
    }
  };

  // On page load
  useEffect(() => {
    fetchPublicData();
    
    // Auto restore session if available in client sessionStorage
    const savedToken = sessionStorage.getItem("ya_auth_token");
    const savedUserJson = sessionStorage.getItem("ya_user_profile");
    if (savedToken && savedUserJson) {
      try {
        const parsedUser = JSON.parse(savedUserJson);
        setToken(savedToken);
        setCurrentUser(parsedUser);
        syncPrivateUserData(savedToken, parsedUser);
      } catch (e) {
        sessionStorage.clear();
      }
    }
  }, []);

  // Triggered when a login/signup completes successfully
  const handleLoginSuccess = (newToken: string, profile: User) => {
    setToken(newToken);
    setCurrentUser(profile);
    
    // Persist session to survive short iframe re-renders
    sessionStorage.setItem("ya_auth_token", newToken);
    sessionStorage.setItem("ya_user_profile", JSON.stringify(profile));

    setView('landing'); // Standard flow: enter primary panel view
    syncPrivateUserData(newToken, profile);
  };

  // Terminate authorized sessions securely
  const handleLogout = () => {
    setToken(null);
    setCurrentUser(null);
    setAdminUsers([]);
    setAdminEmails([]);
    sessionStorage.clear();
    setView('landing');
    fetchPublicData(); // Reload clean public catalogs
  };

  // Allow sub-dashboards to trigger automated syncing sequences
  const handleRequestRefresh = async () => {
    if (token && currentUser) {
      await syncPrivateUserData(token, currentUser);
    } else {
      await fetchPublicData();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white gap-4 font-mono select-none">
        <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
        <div className="text-center">
          <p className="text-sm font-bold tracking-widest text-emerald-400">YA ADVERTISING</p>
          <p className="text-xxs text-slate-500">Establishing Multi-Layer Secure Handshake Protocol...</p>
        </div>
      </div>
    );
  }

  // Authentication Flow Panels
  if (view === 'auth') {
    return (
      <LoginSignup
        initialMode={authInitialMode}
        onLoginSuccess={handleLoginSuccess}
        onBackToClientBoard={() => setView('landing')}
      />
    );
  }

  // Dashboard Area: Admin Alhaji Yusif Maitama View
  if (currentUser && currentUser.role === "admin" && currentUser.email === "yusifinuwa684@gmail.com") {
    return (
      <AdminDashboard
        token={token!}
        user={currentUser}
        ads={ads}
        packages={packages}
        usersList={adminUsers}
        emailsList={adminEmails}
        onLogout={handleLogout}
        onRefreshData={handleRequestRefresh}
      />
    );
  }

  // Dashboard Area: Regular Advertiser Profile Dashboard
  if (currentUser) {
    return (
      <AdvertiserDashboard
        token={token!}
        user={currentUser}
        ads={ads}
        packages={packages}
        onLogout={handleLogout}
        onRefreshData={handleRequestRefresh}
      />
    );
  }

  // Public Landing view: Classified Board Listings
  return (
    <PublicAdsBoard
      ads={ads}
      packages={packages}
      onNavigateToLogin={() => {
        setAuthInitialMode('login');
        setView('auth');
      }}
      onNavigateToSignup={() => {
        setAuthInitialMode('signup');
        setView('auth');
      }}
    />
  );
}
