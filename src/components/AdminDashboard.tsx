import React, { useState } from "react";
import { Ad, PricingPackage, User, EmailLog } from "../types";
import { 
  Building2, Megaphone, ShieldCheck, Mail, Users, FileLock, DollarSign, Check, X, Edit3, 
  Trash2, Send, PhoneCall, RefreshCw, Key, HelpCircle, Save, Plus, ArrowRight, ShieldAlert,
  CalendarDays, Settings
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AdminDashboardProps {
  token: string;
  user: any;
  ads: Ad[];
  packages: PricingPackage[];
  usersList: User[];
  emailsList: EmailLog[];
  onLogout: () => void;
  onRefreshData: () => Promise<void>;
}

export default function AdminDashboard({ token, user, ads, packages, usersList, emailsList, onLogout, onRefreshData }: AdminDashboardProps) {
  // Tabs: 'manage-ads' | 'pricing-setup' | 'user-registry' | 'system-logs'
  const [adminTab, setAdminTab] = useState<'manage-ads' | 'pricing-setup' | 'user-registry' | 'system-logs'>('manage-ads');

  // Pricing edit state
  const [editingPkgId, setEditingPkgId] = useState<string>("pkg_std");
  const [pkgName, setPkgName] = useState("");
  const [pkgPrice, setPkgPrice] = useState<number>(0);
  const [pkgDuration, setPkgDuration] = useState<number>(7);
  const [pkgDesc, setPkgDesc] = useState("");
  const [pkgFeaturesString, setPkgFeaturesString] = useState("");

  // Rejection state
  const [rejectionAdId, setRejectionAdId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  // Force reset state
  const [forceResetUserId, setForceResetUserId] = useState<string>("");
  const [forceResetPassword, setForceResetPassword] = useState("");

  // Standard action states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Pre-load package into form editor state
  React.useEffect(() => {
    const pkg = packages.find(p => p.id === editingPkgId);
    if (pkg) {
      setPkgName(pkg.name);
      setPkgPrice(pkg.price);
      setPkgDuration(pkg.durationDays);
      setPkgDesc(pkg.description);
      setPkgFeaturesString(pkg.features.join(", "));
    }
  }, [editingPkgId, packages]);

  // Handle Ads Action: Approve Ad
  const handleApproveAd = async (adId: string) => {
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch(`/api/ads/${adId}/approve`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      setSuccess(`Ad approved! Email dispatched to owner regarding live status.`);
      await onRefreshData();

    } catch (err: any) {
      setError(err.message || "Failed to approve ad campaign.");
    } finally {
      setLoading(false);
    }
  };

  // Handle Ads Action: Open rejection input
  const initiateRejectAd = (adId: string) => {
    setRejectionAdId(adId);
    setRejectionReason("");
    setError("");
  };

  // Handle Ads Action: Submit Rejection campaign
  const handleSubmitRejection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectionAdId || !rejectionReason) return;

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch(`/api/ads/${rejectionAdId}/reject`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` 
        },
        body: JSON.stringify({ reason: rejectionReason })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      setSuccess("Rejection published. Advertiser notified.");
      setRejectionAdId(null);
      setRejectionReason("");
      await onRefreshData();

    } catch (err: any) {
      setError(err.message || "Failed to publish rejection status.");
    } finally {
      setLoading(false);
    }
  };

  // Submit revised pricing values for chosen plan structure
  const handleUpdatePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const parsedFeatures = pkgFeaturesString
        .split(",")
        .map(f => f.trim())
        .filter(f => f.length > 0);

      const response = await fetch("/api/pricing", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          id: editingPkgId,
          name: pkgName,
          price: pkgPrice,
          description: pkgDesc,
          durationDays: pkgDuration,
          features: parsedFeatures
        })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      setSuccess(`Pricing rules updated! Notice sent to yusifinuwa684@gmail.com.`);
      await onRefreshData();

    } catch (err: any) {
      setError(err.message || "Failed to alter pricing configuration.");
    } finally {
      setLoading(false);
    }
  };

  // Admin Direct Force Password Reset
  const handleForceResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forceResetUserId || !forceResetPassword) {
      setError("Please click a user below or provide user ID, and enter their new password.");
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/reset-password-force", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: forceResetUserId,
          newPassword: forceResetPassword
        })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      setSuccess(data.message);
      setForceResetUserId("");
      setForceResetPassword("");
      await onRefreshData();

    } catch (err: any) {
      setError(err.message || "Manual override password reset failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Admin Identity Badge */}
      <div className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600 text-white p-2.5 rounded-xl flex items-center justify-center shadow">
              <ShieldCheck className="h-5.5 w-5.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold tracking-tight font-display">CHAIRMAN ROOT OVERRIDE TERMINAL</h2>
                <div className="bg-emerald-500/20 text-emerald-400 text-xxs font-mono font-bold px-1.5 py-0.5 rounded border border-emerald-500/20 animate-pulse">
                  Alhaji Yusif Maitama Mode
                </div>
              </div>
              <p className="text-xxs text-slate-400 font-mono">Owner Account: yusifinuwa684@gmail.com • Root Level Guard</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={async () => {
                setLoading(true);
                await onRefreshData();
                setLoading(false);
              }}
              className="p-2 bg-slate-800 border border-slate-700/60 rounded-lg text-slate-300 hover:text-emerald-400 transition"
              title="Sync Data"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onLogout}
              className="bg-slate-800 hover:bg-slate-750 text-white text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-700/60 transition flex items-center gap-1.5"
            >
              Secure Signout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Admin Navigation Options */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-1">
            <button
              onClick={() => { setAdminTab('manage-ads'); setError(""); setSuccess(""); }}
              className={`w-full flex items-center gap-2.5 text-left text-sm px-4 py-2.5 rounded-xl font-medium transition-colors ${
                adminTab === 'manage-ads'
                  ? "bg-slate-900 text-white"
                  : "hover:bg-slate-50 text-slate-600"
              }`}
            >
              <Megaphone className="h-4 w-4 text-emerald-500" />
              Manage Ads
              <span className="ml-auto text-xxs font-mono px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                {ads.length}
              </span>
            </button>

            <button
              onClick={() => { setAdminTab('pricing-setup'); setError(""); setSuccess(""); }}
              className={`w-full flex items-center gap-2.5 text-left text-sm px-4 py-2.5 rounded-xl font-medium transition-colors ${
                adminTab === 'pricing-setup'
                  ? "bg-slate-900 text-white"
                  : "hover:bg-slate-50 text-slate-600"
              }`}
            >
              <DollarSign className="h-4 w-4 text-emerald-500" />
              Pricing Plans Control
            </button>

            <button
              onClick={() => { setAdminTab('user-registry'); setError(""); setSuccess(""); }}
              className={`w-full flex items-center gap-2.5 text-left text-sm px-4 py-2.5 rounded-xl font-medium transition-colors ${
                adminTab === 'user-registry'
                  ? "bg-slate-900 text-white"
                  : "hover:bg-slate-50 text-slate-600"
              }`}
            >
              <Users className="h-4 w-4 text-emerald-500" />
              Registered Advertisers
              <span className="ml-auto text-xxs font-mono px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                {usersList.length}
              </span>
            </button>

            <button
              onClick={() => { setAdminTab('system-logs'); setError(""); setSuccess(""); }}
              className={`w-full flex items-center gap-2.5 text-left text-sm px-4 py-2.5 rounded-xl font-medium transition-colors ${
                adminTab === 'system-logs'
                  ? "bg-slate-900 text-white"
                  : "hover:bg-slate-50 text-slate-600"
              }`}
            >
              <Mail className="h-4 w-4 text-emerald-500" />
              Email Forward Outbox
              <span className="ml-auto text-xxs font-mono px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                {emailsList.length}
              </span>
            </button>
          </div>

          {/* Quick Stats Summary */}
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4 text-white">
            <h4 className="text-xs font-bold text-emerald-400 font-mono tracking-wider">PLATFORM METRICS</h4>
            <div className="space-y-3 font-mono text-xxs leading-relaxed">
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span className="text-slate-400">Paid Campaigns:</span>
                <span className="text-white font-bold">₦ {ads.reduce((acc, current) => acc + (current.status !== 'pending_payment' ? current.price : 0), 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span className="text-slate-400">Total Ads:</span>
                <span className="text-white font-bold">{ads.length} items</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Verification Pending:</span>
                <span className="text-amber-400 font-bold">{ads.filter(ad => ad.status === 'pending_approval').length} items</span>
              </div>
            </div>
          </div>
        </div>

        {/* Workspace Operations Panel */}
        <div className="lg:col-span-3">
          
          {error && (
            <div className="bg-red-50 text-red-700 font-medium text-xs px-4 py-3 rounded-xl border border-red-100 mb-6 font-sans">
              ⚠️ {error}
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 text-emerald-800 font-semibold text-xs px-4 py-3 rounded-xl border border-emerald-100 mb-6 flex items-center gap-1.5 animate-pulse font-sans">
              <Check className="h-4 w-4 text-emerald-600" />
              {success}
            </div>
          )}

          <AnimatePresence mode="wait">
            {/* Tab 1: Manage Ads */}
            {adminTab === 'manage-ads' && (
              <motion.div
                key="manage-ads"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="space-y-6"
              >
              <div className="flex justify-between items-center col-span-2">
                <h3 className="text-lg font-bold text-slate-900 font-display">Manage Advertisements</h3>
                <p className="text-xs text-slate-500 font-mono">Verify and publish campaigns</p>
              </div>

              {ads.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center shadow-xs">
                  <Megaphone className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                  <h4 className="text-sm font-semibold text-slate-700">No advertisements registered across the portal</h4>
                </div>
              ) : (
                <div className="space-y-4">
                  {ads.map(ad => {
                    let statusColor = "bg-slate-150 text-slate-700 border-slate-300";
                    if (ad.status === 'pending_payment') statusColor = "bg-amber-100 text-amber-800 border-amber-200";
                    if (ad.status === 'pending_approval') statusColor = "bg-blue-100 text-blue-800 border-blue-200 animate-pulse";
                    if (ad.status === 'active') statusColor = "bg-emerald-100 text-emerald-800 border-emerald-200";
                    if (ad.status === 'rejected') statusColor = "bg-rose-100 text-rose-800 border-rose-200";

                    return (
                      <div key={ad.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-50 pb-2.5">
                          <div>
                            <span className="text-xxs font-mono font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-700 uppercase">
                              {ad.category}
                            </span>
                            <span className="text-xxs text-slate-400 font-mono ml-2">UID: {ad.id}</span>
                          </div>
                          
                          <span className={`text-xxs font-bold px-2 py-0.5 rounded border uppercase ${statusColor}`}>
                            {ad.status === 'pending_payment' ? 'Draft Awaiting Payment' : ad.status === 'pending_approval' ? 'Awaiting Verification' : ad.status}
                          </span>
                        </div>

                        <div>
                          <h4 className="font-bold text-slate-900 tracking-tight text-base font-display">"{ad.title}"</h4>
                          <p className="text-xs text-slate-600 mt-1">{ad.description}</p>
                          
                          {ad.websiteUrl && (
                            <p className="text-xxs font-mono text-emerald-700 mt-2">
                              🔗 Link: <a href={ad.websiteUrl} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className="underline">{ad.websiteUrl}</a>
                            </p>
                          )}
                        </div>

                        {/* Payment metadata */}
                        {ad.paymentRef && (
                          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 grid grid-cols-2 lg:grid-cols-3 gap-3 font-mono text-xxs text-slate-500">
                            <div>
                              <p className="text-slate-400">PAYMENT REFERENCE Code:</p>
                              <p className="font-bold text-slate-700">{ad.paymentRef}</p>
                            </div>
                            <div>
                              <p className="text-slate-400 font-sans">Payment Date:</p>
                              <p className="font-bold text-slate-700">{ad.paymentDate ? new Date(ad.paymentDate).toLocaleDateString() : 'N/A'}</p>
                            </div>
                            <div>
                              <p className="text-slate-400">Card Mask Code:</p>
                              <p className="font-bold text-slate-700">{ad.paymentCardMask}</p>
                            </div>
                          </div>
                        )}

                        {rejectionAdId === ad.id && (
                          <form onSubmit={handleSubmitRejection} className="bg-rose-50 border border-rose-100 p-4 rounded-xl space-y-3 col-span-2">
                            <label className="text-xxs font-bold text-rose-800 uppercase block">Revision Feedback instructions for the user:</label>
                            <input
                              type="text"
                              required
                              className="w-full border border-rose-200 bg-white px-3 py-1.5 rounded-lg text-xs"
                              placeholder="e.g., Please clarify your pricing structures or change content details."
                              value={rejectionReason}
                              onChange={(e) => setRejectionReason(e.target.value)}
                            />
                            <div className="flex gap-2 justify-end">
                              <button
                                type="button"
                                onClick={() => setRejectionAdId(null)}
                                className="text-xs text-slate-600 hover:underline px-2"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                              >
                                Publish Suspension
                              </button>
                            </div>
                          </form>
                        )}

                        {/* Actions block */}
                        <div className="flex flex-wrap items-center justify-between gap-4 pt-3.5 border-t border-slate-50 font-mono text-xs">
                          <div className="space-y-0.5">
                            <p className="font-bold text-slate-800">Issuer: {ad.userName}</p>
                            <p className="text-xxs text-slate-500 font-sans flex items-center gap-1">📞 Contact: {ad.userPhone}</p>
                          </div>

                          <div className="flex items-center gap-2">
                            {ad.status === 'pending_approval' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => initiateRejectAd(ad.id)}
                                  className="border border-rose-200 text-rose-700 hover:bg-rose-50 bg-white font-bold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 transition"
                                >
                                  <X className="h-3 w-3" />
                                  Suspend / Reject
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleApproveAd(ad.id)}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 transition shadow-sm"
                                >
                                  <Check className="h-3 w-3" />
                                  Verify & Publish
                                </button>
                              </>
                            )}
                            
                            {ad.status === 'active' && ad.expiresAt && (
                              <p className="text-xxs text-emerald-800 bg-emerald-50 border border-emerald-100 px-2 py-1 rounded">
                                Expires: {new Date(ad.expiresAt).toLocaleDateString()}
                              </p>
                            )}

                            {ad.status === 'rejected' && (
                              <p className="text-xxs text-rose-800 bg-rose-50 border border-rose-100 px-2 py-1 rounded italic max-w-xs">
                                Suspended: "{ad.rejectionReason}"
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              </motion.div>
            )}

            {/* Tab 2: Pricing Setup */}
            {adminTab === 'pricing-setup' && (
              <motion.div
                key="pricing-setup"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="space-y-6"
              >
              <div className="flex justify-between items-center col-span-2">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 font-display">Pricing Packages Master Control</h3>
                  <p className="text-xs text-slate-500">Edit, raise, or restructure active advertising package prices anytime</p>
                </div>
              </div>

              {/* Package selector */}
              <div className="grid grid-cols-3 gap-3">
                {packages.map(pkg => (
                  <button
                    key={pkg.id}
                    onClick={() => setEditingPkgId(pkg.id)}
                    className={`p-4 rounded-2xl border text-left transition ${
                      editingPkgId === pkg.id
                        ? "bg-slate-900 border-slate-900 shadow text-white"
                        : "hover:bg-slate-100 bg-white border-slate-200 text-slate-800"
                    }`}
                  >
                    <p className="text-xxs font-mono font-bold tracking-wider uppercase opacity-80">{pkg.name}</p>
                    <p className={`text-xl font-extrabold tracking-tight mt-1 ${editingPkgId === pkg.id ? 'text-emerald-400' : 'text-emerald-700'}`}>
                      ₦ {pkg.price.toLocaleString()}
                    </p>
                    <p className="text-xxs font-mono opacity-80 mt-1">Duration: {pkg.durationDays} Active Days</p>
                  </button>
                ))}
              </div>

              {/* Editor form */}
              <form onSubmit={handleUpdatePricing} className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm space-y-5">
                <span className="text-xxs font-mono font-bold tracking-widest text-emerald-700 uppercase">EDIT PLAN STRUCTURES</span>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Package Name</label>
                      <input
                        type="text"
                        required
                        className="w-full border border-slate-200 px-3 py-2 rounded-xl text-sm"
                        value={pkgName}
                        onChange={(e) => setPkgName(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Price Rate (Naira - ₦)</label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-2 py-0.5 text-sm font-semibold text-slate-400">₦</span>
                        <input
                          type="number"
                          required
                          className="w-full pl-8 pr-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold font-mono"
                          value={pkgPrice}
                          onChange={(e) => setPkgPrice(parseInt(e.target.value))}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Campaign Duration Period (Days)</label>
                      <input
                        type="number"
                        required
                        className="w-full border border-slate-200 px-3 py-2 rounded-xl text-sm font-mono"
                        value={pkgDuration}
                        onChange={(e) => setPkgDuration(parseInt(e.target.value))}
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Package Core Description</label>
                      <textarea
                        required
                        rows={3}
                        className="w-full border border-slate-200 p-3 rounded-xl text-xs"
                        value={pkgDesc}
                        onChange={(e) => setPkgDesc(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Featured Perks (separate with commas)</label>
                      <textarea
                        required
                        rows={3}
                        className="w-full border border-slate-200 p-3 rounded-xl text-xxs font-mono"
                        placeholder="Shows in public list, prioritized, etc."
                        value={pkgFeaturesString}
                        onChange={(e) => setPkgFeaturesString(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-5 flex justify-between items-center text-xxs leading-normal max-w-md text-slate-400">
                  <p>🛡️ All alterations directly adjust billing parameters on advertiser dashboards instantly.</p>
                  <button
                    type="submit"
                    className="bg-slate-900 text-white hover:bg-emerald-800 font-bold text-xs px-5 py-2 rounded-xl transition"
                  >
                    Save Structure & Push live
                  </button>
                </div>
              </form>
              </motion.div>
            )}

            {/* Tab 3: User Registry */}
            {adminTab === 'user-registry' && (
              <motion.div
                key="user-registry"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="space-y-6"
              >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 font-display">Registered Advertisers Registry</h3>
                  <p className="text-xs text-slate-500">Monitor and audit all users on YA ADVERTISING</p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono border-collapse">
                    <thead className="bg-slate-900 text-slate-400 uppercase tracking-widest text-xxs">
                      <tr>
                        <th className="p-4">👤 Advertiser Name</th>
                        <th className="p-4">✉️ Email Coordinate</th>
                        <th className="p-4">📞 Phone Number</th>
                        <th className="p-4">🕒 Signup Date</th>
                        <th className="p-4 text-center">Security</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {usersList.map(u => (
                        <tr key={u.id} className="hover:bg-slate-50/50">
                          <td className="p-4 font-sans font-bold text-slate-900">{u.name}</td>
                          <td className="p-4 text-slate-600 select-all">{u.email}</td>
                          <td className="p-4 select-all">{u.phone}</td>
                          <td className="p-4 text-slate-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                          <td className="p-4 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                setForceResetUserId(u.id);
                                setForceResetPassword(`KanoReset-${Math.floor(100+Math.random()*900)}`);
                                setError("");
                                setSuccess("");
                              }}
                              className="text-xxs text-emerald-700 font-bold hover:underline bg-emerald-50 px-2 py-1 rounded border border-emerald-100"
                            >
                              Reset
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Force reset override terminal */}
              {forceResetUserId && (
                <form onSubmit={handleForceResetPassword} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4 max-w-md">
                  <h4 className="text-xs font-bold font-display text-slate-900 flex items-center gap-1">
                    <Key className="h-4 w-4 text-emerald-600" />
                    Secure Manual Password Override
                  </h4>
                  <p className="text-xxs text-slate-500">
                    Alhaji Yusif Maitama is authorized to forcefully re-encrypt user passwords directly.
                  </p>

                  <div className="space-y-3 font-mono text-xs">
                    <div>
                      <p className="text-slate-400 text-xxs">TARGET USER ID:</p>
                      <p className="font-bold text-slate-800">{forceResetUserId}</p>
                    </div>

                    <div>
                      <label className="text-slate-400 text-xxs block mb-1">GENERATE NEW TEMPORARY PASSWORD:</label>
                      <input
                        type="text"
                        required
                        className="w-full border border-slate-200 px-3 py-1.5 rounded-lg font-bold"
                        value={forceResetPassword}
                        onChange={(e) => setForceResetPassword(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setForceResetUserId("")}
                      className="text-xs text-slate-500 hover:underline"
                    >
                      Cancel Overrides
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="bg-emerald-600 text-white font-bold text-xxs px-4 py-2 rounded-lg"
                    >
                      Write Overwrite Passwords
                    </button>
                  </div>
                </form>
              )}
              </motion.div>
            )}

            {/* Tab 4: Outbox Logs */}
            {adminTab === 'system-logs' && (
              <motion.div
                key="system-logs"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="space-y-6"
              >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 font-display">System Automated Email Logs</h3>
                  <p className="text-xs text-slate-500">Every single registration and reset is automatically recorded and archived here</p>
                </div>
              </div>

              {emailsList.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center shadow-xs">
                  <Mail className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                  <h4 className="text-sm font-semibold text-slate-700">No dispatch outbox records currently on server memory</h4>
                </div>
              ) : (
                <div className="space-y-4">
                  {emailsList.map(item => (
                    <div key={item.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs font-mono text-xxs space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 text-slate-500">
                        <div className="flex items-center gap-2">
                          <span className="bg-slate-900 text-white px-2 py-0.5 rounded text-xxs">OUTBOX MSG</span>
                          <span>UID: {item.id}</span>
                        </div>
                        <span>Sent Date Term: {new Date(item.sentAt).toLocaleString()}</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-100 font-mono">
                        <div>
                          <p className="text-xxs text-slate-400">EMAIL RECIPIENT TO:</p>
                          <p className="font-bold text-slate-950">{item.to}</p>
                        </div>
                        <div>
                          <p className="text-xxs text-slate-400">SUBJECT HEADLINE:</p>
                          <p className="font-bold text-emerald-900">{item.subject}</p>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <p className="text-xxs text-slate-400">SECURE RECORDED MAIL CONTENT:</p>
                        <pre className="bg-slate-900 text-emerald-400 p-4 rounded-xl text-xxxs overflow-x-auto select-all leading-relaxed whitespace-pre-wrap font-mono select-none">
                          {item.body}
                        </pre>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>
    </div>
  );
}
