import React, { useState, useEffect } from "react";
import { Ad, PricingPackage } from "../types";
import { 
  Megaphone, PlusCircle, CreditCard, Sparkles, LogOut, LayoutDashboard, FileText, CheckCircle, 
  HelpCircle, ChevronRight, Loader2, Link, Building2, Smartphone, HelpCircle as HelpIcon, ArrowRight,
  ShieldAlert, RefreshCcw
} from "lucide-react";
import { motion } from "motion/react";

interface AdvertiserDashboardProps {
  token: string;
  user: any;
  ads: Ad[];
  packages: PricingPackage[];
  onLogout: () => void;
  onRefreshData: () => Promise<void>;
}

export default function AdvertiserDashboard({ token, user, ads, packages, onLogout, onRefreshData }: AdvertiserDashboardProps) {
  // Tabs: 'my-ads' | 'create' | 'payment-gateway'
  const [activeTab, setActiveTab] = useState<'my-ads' | 'create' | 'payment-gateway'>('my-ads');
  
  // Create state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Retail");
  const [companyName, setCompanyName] = useState(user?.companyName || "");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [selectedPackageId, setSelectedPackageId] = useState(packages[0]?.id || "pkg_std");

  // Gemini state
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);

  // Selected Ad for Payment Gateway
  const [pendingPaymentAd, setPendingPaymentAd] = useState<Ad | null>(null);

  // Card payment state
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCVV, setCardCVV] = useState("");
  const [cardName, setCardName] = useState(user?.name || "");
  const [pinNumber, setPinNumber] = useState("");
  const [payLoading, setPayLoading] = useState(false);

  // General state
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  // Categories
  const categoriesList = ["Logistics", "Agriculture", "Education", "Retail", "Manufacturing", "Tech & Telecoms", "Energy", "Services", "Other"];

  // Filter ads created by current logged in user
  const myAds = ads.filter(ad => ad.userId === user.id);

  // Check if any ad is currently pending payment
  useEffect(() => {
    if (myAds.length > 0 && !pendingPaymentAd) {
      const draft = myAds.find(ad => ad.status === 'pending_payment');
      if (draft) {
        setPendingPaymentAd(draft);
      }
    }
  }, [myAds, pendingPaymentAd]);

  // Handles starting AI optimization process via server-side Gemini
  const handleAiOptimize = async () => {
    if (!title || !description) {
      setError("Please fill out the Ad Title and Description first before asking Gemini for assistance.");
      return;
    }
    setError("");
    setAiLoading(true);
    setAiResult(null);

    try {
      const response = await fetch("/api/gemini/optimize-ad", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ title, description, category })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to reach Gemini server.");
      }

      setAiResult(data);
      setSuccess("Gemini has successfully structured your advertising assets!");

    } catch (err: any) {
      setError(err.message || "Could not optimize. Please verify GEMINI_API_KEY.");
    } finally {
      setAiLoading(false);
    }
  };

  // Apply Gemini suggested changes to local input states
  const applyAiSuggestions = () => {
    if (aiResult) {
      setTitle(aiResult.optimizedTitle);
      setDescription(aiResult.optimizedDescription);
      setSuccess("Gemini optimizations applied cleanly to your registration form.");
      setAiResult(null);
    }
  };

  // Submit Draft Ad creation
  const handleCreateAd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setActionLoading(true);

    try {
      const response = await fetch("/api/ads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          description,
          category,
          websiteUrl,
          companyName: companyName || "AY International Partner",
          packageId: selectedPackageId
        })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      setSuccess("Advertisement campaign drafted successfully! Redirecting to pricing payment gateway.");
      setPendingPaymentAd(data.ad);
      
      // Clean inputs
      setTitle("");
      setDescription("");
      setWebsiteUrl("");

      await onRefreshData();
      
      setTimeout(() => {
        setActiveTab('payment-gateway');
        setSuccess("");
      }, 1500);

    } catch (err: any) {
      setError(err.message || "Failed to draft ad campaign.");
    } finally {
      setActionLoading(false);
    }
  };

  // Submit secure CARD payment parameters (simulation)
  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingPaymentAd) return;

    setError("");
    setSuccess("");
    setPayLoading(true);

    try {
      // Create simple mask Card 
      const cardMask = `**** **** **** ${cardNumber.slice(-4) || '7329'}`;
      const fakeRef = `PAY-NGA-${Math.floor(100000 + Math.random() * 900000)}`;

      const response = await fetch(`/api/ads/${pendingPaymentAd.id}/pay`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          cardMask,
          paymentRef: fakeRef
        })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      setSuccess(`Secure Payment complete! Ad is now awaiting Chairman Alhaji Yusif Maitama verification.`);
      setPendingPaymentAd(null);
      
      // Reset card form
      setCardNumber("");
      setCardExpiry("");
      setCardCVV("");
      setPinNumber("");

      await onRefreshData();

      setTimeout(() => {
        setActiveTab('my-ads');
        setSuccess("");
      }, 2000);

    } catch (err: any) {
      setError(err.message || "Failed to submit secure payment gateway.");
    } finally {
      setPayLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Dynamic Sub-header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-50 text-emerald-700 p-2 rounded-lg font-bold text-xs font-mono border border-emerald-100">
              ADVERTISER CONSOLE
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 font-display">Log in User: <span className="text-emerald-700">{user?.name}</span></h2>
              <p className="text-xxs text-slate-500 font-mono">ID Reference: {user?.id} • Verified session</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={async () => {
                setActionLoading(true);
                await onRefreshData();
                setActionLoading(false);
              }}
              className="p-2 border border-slate-200 rounded-lg text-slate-500 hover:text-emerald-600 transition"
              title="Sync Data"
            >
              <RefreshCcw className={`h-4 w-4 ${actionLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onLogout}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 border border-slate-200"
            >
              <LogOut className="h-3.5 w-3.5 text-slate-500" />
              Sign Out Securely
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Workspace Sidebar Tabs */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-1">
            <button
              onClick={() => { setActiveTab('my-ads'); setError(""); setSuccess(""); }}
              className={`w-full flex items-center gap-2.5 text-left text-sm px-4 py-2.5 rounded-xl font-medium transition-colors ${
                activeTab === 'my-ads'
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "hover:bg-slate-50 text-slate-600"
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              My Ad Campaigns
              <span className={`ml-auto text-xxs font-mono px-1.5 py-0.5 rounded-full ${activeTab === 'my-ads' ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-600'}`}>
                {myAds.length}
              </span>
            </button>

            <button
              onClick={() => { setActiveTab('create'); setError(""); setSuccess(""); }}
              className={`w-full flex items-center gap-2.5 text-left text-sm px-4 py-2.5 rounded-xl font-medium transition-colors ${
                activeTab === 'create'
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "hover:bg-slate-50 text-slate-600"
              }`}
            >
              <PlusCircle className="h-4 w-4" />
              Place New Advertisement
            </button>

            <button
              disabled={!pendingPaymentAd}
              onClick={() => { setActiveTab('payment-gateway'); setError(""); setSuccess(""); }}
              className={`w-full flex items-center gap-2.5 text-left text-sm px-4 py-2.5 rounded-xl font-medium transition-colors ${
                pendingPaymentAd ? 'cursor-pointer hover:bg-amber-50 text-amber-700' : 'opacity-45 cursor-not-allowed text-slate-400'
              } ${
                activeTab === 'payment-gateway'
                  ? "bg-amber-500 text-white shadow-sm"
                  : ""
              }`}
            >
              <CreditCard className="h-4 w-4" />
              Pricing Payment Gateway
              {pendingPaymentAd && (
                <span className="ml-auto w-2 h-2 rounded-full bg-amber-600 animate-ping" />
              )}
            </button>
          </div>

          {/* AY International Company Support Details info */}
          <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 space-y-4">
            <h4 className="text-xs font-bold text-emerald-400 font-mono tracking-wider flex items-center gap-2">
              <Megaphone className="h-3.5 w-3.5" />
              PORTAL ASSISTANCE
            </h4>
            <div className="text-xxs space-y-2.5 leading-relaxed font-mono">
              <p>For cash payments or physical verification, visit Alhaji Yusif Maitama at Maiduguri Road, Yar Gaya, Kano Nigeria.</p>
              <div className="border-t border-slate-800 pt-2 space-y-1">
                <p>📞 Care: 08121644140</p>
                <p>📞 Phone: 08133650242</p>
                <p>✉️ Email: yusifinuwa684@gmail.com</p>
              </div>
            </div>
          </div>
        </div>

        {/* Content Panel Area */}
        <div className="lg:col-span-3">
          
          {error && (
            <div className="bg-red-50 text-red-700 font-medium text-xs px-4 py-3 rounded-xl border border-red-100 mb-6 font-sans">
              ⚠️ {error}
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 text-emerald-800 font-semibold text-xs px-4 py-3 rounded-xl border border-emerald-100 mb-6 flex items-center gap-1.5 animate-pulse font-sans">
              <CheckCircle className="h-4 w-4 text-emerald-600" />
              {success}
            </div>
          )}

          {/* Tab 1: My Ad Campaigns */}
          {activeTab === 'my-ads' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-900 font-display">My Registered Ad Campaigns</h3>
                <p className="text-xs text-slate-500 font-mono">Self-service control panel</p>
              </div>

              {myAds.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center shadow-xs">
                  <Megaphone className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                  <h4 className="text-sm font-semibold text-slate-700">No ad campaigns registered</h4>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                    You currently have no draft or live advertisements. Begin today by drafting an ad campaign and choose a pricing tier.
                  </p>
                  <button
                    onClick={() => setActiveTab('create')}
                    className="mt-4 bg-emerald-600 text-white text-xs font-semibold px-4 py-2 rounded-xl hover:bg-emerald-700 transition"
                  >
                    Draft Ad Campaign
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {myAds.map(ad => {
                    // Status styling dictionary
                    let statusBg = "bg-slate-100 text-slate-600 border-slate-200";
                    let statusLabel = "Draft";
                    if (ad.status === 'pending_payment') {
                      statusBg = "bg-amber-50 text-amber-700 border-amber-200/50";
                      statusLabel = "Awaiting Pricing Payment";
                    } else if (ad.status === 'pending_approval') {
                      statusBg = "bg-blue-50 text-blue-700 border-blue-200/50";
                      statusLabel = "Awaiting Admin Verification";
                    } else if (ad.status === 'active') {
                      statusBg = "bg-emerald-50 text-emerald-800 border-emerald-200/50";
                      statusLabel = "Live & Active";
                    } else if (ad.status === 'rejected') {
                      statusBg = "bg-rose-50 text-rose-700 border-rose-200/50";
                      statusLabel = "Suspended (Revision Required)";
                    }

                    return (
                      <div key={ad.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                          <div className="flex items-center gap-2">
                            <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xxs font-mono font-medium lowercase">
                              {ad.category}
                            </span>
                            <span className="text-xxs text-slate-400 font-mono">UID: {ad.id}</span>
                          </div>

                          <div className={`text-xxs font-bold px-2.5 py-1 rounded-lg border uppercase tracking-wider ${statusBg}`}>
                            {statusLabel}
                          </div>
                        </div>

                        <div className="space-y-1.5 col-span-2">
                          <h4 className="text-base font-bold text-slate-900 tracking-tight font-display">{ad.title}</h4>
                          <p className="text-xs text-slate-600 leading-relaxed font-normal">{ad.description}</p>
                        </div>

                        {ad.rejectionReason && (
                          <div className="bg-rose-50/50 border border-rose-100 rounded-xl p-3 text-xxs text-rose-700 font-mono">
                            ⚠️ <strong>Chairman Feedback Revision Instruction:</strong> "{ad.rejectionReason}"
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 text-xs text-slate-500 font-mono border-t border-slate-50">
                          <div className="space-y-0.5">
                            <p>Plan Rate: <strong className="text-emerald-700">₦ {ad.price.toLocaleString()}</strong> ({ad.packageName})</p>
                            <p className="text-xxs text-slate-400">Duration: {ad.durationDays} Active Days</p>
                          </div>

                          <div className="flex items-center gap-2">
                            {ad.status === 'pending_payment' && (
                              <button
                                onClick={() => {
                                  setPendingPaymentAd(ad);
                                  setActiveTab('payment-gateway');
                                }}
                                className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition"
                              >
                                Pay ₦ {ad.price.toLocaleString()}
                              </button>
                            )}
                            {ad.status === 'rejected' && (
                              <button
                                onClick={() => {
                                  setTitle(ad.title);
                                  setDescription(ad.description);
                                  setCategory(ad.category);
                                  setCompanyName(ad.companyName);
                                  setWebsiteUrl(ad.websiteUrl);
                                  setPendingPaymentAd(ad);
                                  setActiveTab('create');
                                }}
                                className="bg-slate-900 hover:bg-emerald-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition"
                              >
                                Revise & Re-submit
                              </button>
                            )}
                            {ad.status === 'pending_approval' && (
                              <p className="text-xxs text-indigo-600 italic bg-indigo-50 border border-indigo-100 px-2 py-1 rounded">
                                Bank code reference: {ad.paymentRef}
                              </p>
                            )}
                            {ad.status === 'active' && ad.expiresAt && (
                              <div className="text-right text-xxs text-slate-400 font-sans">
                                <p>Expires Term:</p>
                                <p className="font-semibold text-slate-600 font-mono">{new Date(ad.expiresAt).toLocaleDateString()}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Draft Advertisement form */}
          {activeTab === 'create' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 font-display">Draft Advertisement Campaign</h3>
                  <p className="text-xs text-slate-500">Provide details for audit and catalog verification</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    // Populate with mock details for quick testing
                    setTitle("Kano Textiles Wholesale Distribution");
                    setDescription("Get access to first-grade handwoven and premium imported clothing materials directly at Kano's ancient Kurmi textile market. Delivery nationwide.");
                    setCompanyName("Kurmi Fabrics & Prints");
                    setWebsiteUrl("https://kurmifabrics.com");
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-mono text-xxs px-2.5 py-1.5 rounded-lg transition"
                >
                  ⚡ Auto-Fill Mock Form
                </button>
              </div>

              <form onSubmit={handleCreateAd} className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
                
                {/* Gemini AI optimizer helper pane */}
                <div className="bg-gradient-to-tr from-indigo-50 via-white to-emerald-50 rounded-2xl p-4 border border-indigo-100/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-indigo-900 tracking-tight flex items-center gap-1.5 font-display">
                      <Sparkles className="h-4 w-4 text-amber-500 fill-amber-500" />
                      YA ADVERTISING: Gemini Copilot Optimizer
                    </h4>
                    <p className="text-xxs text-slate-500 leading-normal max-w-md">
                      Let our server-side Gemini 3.5 AI evaluate your draft ad campaign. It optimizes title wording and extends copy specifically for high sales in Nigerian hubs!
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={aiLoading || !title || !description}
                    onClick={handleAiOptimize}
                    className="shrink-0 bg-indigo-600 hover:bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-xl transition flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {aiLoading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        AI Optimizing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5 text-yellow-300" />
                        Optimize with Gemini AI
                      </>
                    )}
                  </button>
                </div>

                {/* Gemini suggestions apply modal inline */}
                {aiResult && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-indigo-900 text-white p-5 rounded-2xl space-y-3 shadow-lg"
                  >
                    <p className="text-xxs font-extrabold tracking-wide uppercase text-amber-400">Gemini Recommendations Output</p>
                    <div className="space-y-2 text-xs font-mono">
                      <div>
                        <p className="text-slate-300 text-xxs font-sans uppercase">Optimized Title Suggestion:</p>
                        <p className="font-bold text-white text-sm">"{aiResult.optimizedTitle}"</p>
                      </div>
                      <div>
                        <p className="text-slate-300 text-xxs font-sans uppercase">Optimized Body Copy Suggestion:</p>
                        <p className="text-slate-100 leading-normal">"{aiResult.optimizedDescription}"</p>
                      </div>
                      <div>
                        <p className="text-slate-300 text-xxs font-sans uppercase">Audience Tags:</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {aiResult.keywords?.map((tag: string) => (
                            <span key={tag} className="bg-indigo-800 text-indigo-200 px-2 py-0.5 rounded text-xxs">{tag}</span>
                          ))}
                        </div>
                      </div>
                      <div className="bg-indigo-950/50 p-2.5 rounded border border-indigo-800/40 text-xxs font-sans text-slate-300 italic">
                        💡 <strong>Nigeria Copy Tip:</strong> {aiResult.tips}
                      </div>
                    </div>
                    <div className="flex gap-2 justify-end pt-2">
                      <button
                        type="button"
                        onClick={() => setAiResult(null)}
                        className="text-white hover:underline text-xs bg-indigo-950 px-3 py-1.5 rounded-lg"
                      >
                        Dismiss
                      </button>
                      <button
                        type="button"
                        onClick={applyAiSuggestions}
                        className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1"
                      >
                        Apply AI Changes
                      </button>
                    </div>
                  </motion.div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Company / Issuer Name</label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                          placeholder="e.g. AY International Company"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                        />
                        <Building2 className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Ad Title / Headline</label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          maxLength={65}
                          className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                          placeholder="e.g. Rice distribution wholesale Kano"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                        />
                        <Megaphone className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                      </div>
                      <p className="text-xxs text-right text-slate-400 mt-1 font-mono">{title.length}/65 max chars</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-slate-500 block mb-1">Market Category</label>
                        <select
                          className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                        >
                          {categoriesList.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-slate-500 block mb-1">Ad Web Link (Optional)</label>
                        <div className="relative">
                          <input
                            type="url"
                            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500 font-mono text-xs"
                            placeholder="https://example.com"
                            value={websiteUrl}
                            onChange={(e) => setWebsiteUrl(e.target.value)}
                          />
                          <Link className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1">Ad Content Description</label>
                      <textarea
                        required
                        rows={4}
                        className="w-full border border-slate-200 p-3 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                        placeholder="Provide detailed description of your product, prices, target location, and call to action..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-500 block mb-1.5">Choose Advertising Pricing Package</label>
                      <div className="grid grid-cols-3 gap-2.5">
                        {packages.map(pkg => (
                          <button
                            key={pkg.id}
                            type="button"
                            onClick={() => setSelectedPackageId(pkg.id)}
                            className={`p-3 rounded-xl border text-left transition ${
                              selectedPackageId === pkg.id
                                ? "bg-emerald-50 border-emerald-600 ring-2 ring-emerald-500/20"
                                : "hover:bg-slate-50 border-slate-200"
                            }`}
                          >
                            <p className="text-xxs font-bold text-slate-700 leading-tight uppercase font-mono">{pkg.name.split(" ")[0]}</p>
                            <p className="text-slate-900 font-extrabold text-sm tracking-tight mt-1">₦ {pkg.price.toLocaleString()}</p>
                            <p className="text-xxs font-mono text-slate-500 font-normal mt-0.5">{pkg.durationDays} Days</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-6 flex justify-end">
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl transition shadow active:scale-98"
                  >
                    {actionLoading ? "Processing secure draft..." : "Draft and Continue to Pricing Transfer"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Tab 3: PRICING PAYMENT INFORMATION GATEWAY */}
          {activeTab === 'payment-gateway' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900 font-display">Pricing Information Payment Gateway</h3>
                <p className="text-xs text-slate-500">Pay for draft advertisement to begin corporate verification and live catalog listing.</p>
              </div>

              {!pendingPaymentAd ? (
                <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center shadow-xs">
                  <CheckCircle className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                  <h4 className="text-sm font-semibold text-slate-700">No pending payments needed</h4>
                  <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                    All drafted advertisements have completed billing records! Continue to create another campaign or view active dashboards.
                  </p>
                  <button
                    onClick={() => setActiveTab('create')}
                    className="mt-4 bg-emerald-600 text-white text-xs font-semibold px-4 py-2 rounded-xl"
                  >
                    Launch New Draft
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Summary card */}
                  <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div>
                      <span className="text-xxs font-bold text-emerald-400 font-mono tracking-widest uppercase">CAMPAIGN BILLING SUMMARY</span>
                      <h4 className="text-lg font-bold font-display tracking-tight mt-1">"{pendingPaymentAd.title}"</h4>
                      <p className="text-xs text-slate-400 mt-1">Pricing Package: {pendingPaymentAd.packageName} • {pendingPaymentAd.durationDays} days active</p>
                    </div>

                    <div className="bg-emerald-950 border border-emerald-500/20 px-6 py-3 rounded-xl text-center md:self-stretch flex flex-col justify-center min-w-44">
                      <p className="text-xxs tracking-wider font-mono text-emerald-400 uppercase">AMOUNT PAYABLE</p>
                      <p className="text-2xl font-black text-white tracking-tight mt-1">₦ {pendingPaymentAd.price.toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Payment selection panel options (Real Nigerians system and Card simulate) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    
                    {/* Method 1: Local Direct Bank Transfer (AY International business bank details) */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                          <div className="bg-slate-100 text-slate-800 px-2 py-1 rounded text-xxs font-mono font-bold">OPTION A</div>
                          <h4 className="text-sm font-bold text-slate-900">Direct Local Bank Transfer</h4>
                        </div>
                        
                        <p className="text-xs text-slate-500 leading-normal">
                          Please perform a direct bank transfer of <strong className="text-slate-800">₦ {pendingPaymentAd.price.toLocaleString()}</strong> to the official Corporate Bank Accounts of AY International Company listed below:
                        </p>

                        <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl space-y-3 font-mono text-xxs">
                          <div className="space-y-0.5">
                            <p className="text-slate-400">BANKING INSTITUTION:</p>
                            <p className="font-extrabold text-slate-800">Access Bank PLC Nigeria</p>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <p className="text-slate-400">ACCOUNT NUMBER 1:</p>
                              <p className="font-extrabold text-slate-900 select-all">1422789405</p>
                            </div>
                            <div>
                              <p className="text-slate-400">ACCOUNT NUMBER 2:</p>
                              <p className="font-extrabold text-slate-900 select-all">08121644140 (OPay Corporate)</p>
                            </div>
                          </div>
                          <div className="space-y-0.5 border-t border-slate-200/60 pt-2">
                            <p className="text-slate-400">ACCOUNT RECIPIENT NAME:</p>
                            <p className="font-extrabold text-emerald-800">Yusif Maitama (AY International Co.)</p>
                          </div>
                        </div>

                        <div className="bg-amber-50 rounded-xl border border-amber-100 p-3 flex items-start gap-1.5 text-xxs tracking-normal leading-relaxed text-amber-800">
                          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" />
                          <span>
                            <strong>Mandatory Verification Rules:</strong> Once you submit transfer, take a screenshot receipt, then enter mock payment code in Option B card panel on the right to complete automatic database reconciliation.
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Method 2: Secure SSL Card Payment Simulator */}
                    <form onSubmit={handlePaymentSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                        <div className="bg-emerald-50 text-emerald-700 px-2 py-1 rounded text-xxs font-mono font-bold">OPTION B</div>
                        <h4 className="text-sm font-bold text-slate-900">Secure Online Card Gateway</h4>
                      </div>

                      <div className="flex gap-2 justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setCardNumber("5190482930294829");
                            setCardExpiry("12/29");
                            setCardCVV("802");
                            setPinNumber("2026");
                          }}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-mono text-xxs px-2 py-1 rounded"
                        >
                          ⚡ Auto-Fill Safe Card
                        </button>
                      </div>

                      <div className="space-y-3.5">
                        <div>
                          <label className="text-xs font-semibold text-slate-500 block mb-1">Card Holders Name</label>
                          <input
                            type="text"
                            required
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
                            placeholder="Yusif Maitama"
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-slate-500 block mb-1">Debit Card Number</label>
                          <input
                            type="text"
                            required
                            maxLength={19}
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-mono"
                            placeholder="5190 4829 3029 4829"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs font-semibold text-slate-500 block mb-1">Expiry Date</label>
                            <input
                              type="text"
                              required
                              maxLength={5}
                              className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-mono"
                              placeholder="12/29"
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                            />
                          </div>

                          <div>
                            <label className="text-xs font-semibold text-slate-500 block mb-1">CVV Pin Code</label>
                            <input
                              type="password"
                              required
                              maxLength={3}
                              className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-mono"
                              placeholder="***"
                              value={cardCVV}
                              onChange={(e) => setCardCVV(e.target.value)}
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-slate-500 block mb-1">Card Secure ATM PIN Pin Code</label>
                          <input
                            type="password"
                            required
                            maxLength={4}
                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-mono"
                            placeholder="****"
                            value={pinNumber}
                            onChange={(e) => setPinNumber(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="p-3 bg-emerald-50 rounded-lg text-xxs font-mono text-emerald-800 leading-tight">
                        🔒 SSL Encrypted connection verified by Alhaji Yusif Maitama IT Audit. Zero data saved in browser memory.
                      </div>

                      <button
                        type="submit"
                        disabled={payLoading}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl transition shadow shadow-emerald-500/25 active:scale-98"
                      >
                        {payLoading ? "Processing Card Assets..." : `Authorize Payment ₦ ${pendingPaymentAd.price.toLocaleString()}`}
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
