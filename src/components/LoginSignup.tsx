import React, { useState } from "react";
import { LogIn, UserPlus, HelpCircle, Lock, Mail, Phone, User, ArrowLeft, Send, ShieldCheck, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";

interface LoginSignupProps {
  onLoginSuccess: (token: string, user: any) => void;
  onBackToClientBoard: () => void;
  initialMode?: 'login' | 'signup' | 'forgot';
}

export default function LoginSignup({ onLoginSuccess, onBackToClientBoard, initialMode = 'login' }: LoginSignupProps) {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot' | 'reset-verify'>(initialMode);
  
  // Registration and inputs state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  
  // Reset password state
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pinSentMessage, setPinSentMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Handles Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Authentication failed.");
      }

      setSuccess("Secure authentication successful! Accessing workspaces...");
      setTimeout(() => {
        onLoginSuccess(data.token, data.user);
      }, 800);

    } catch (err: any) {
      setError(err.message || "Login failed. Please check network connections.");
    } finally {
      setLoading(false);
    }
  };

  // Handles Registration
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, password })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Registration failed.");
      }

      setSuccess("Account registered! Log details forwarded to yusifinuwa684@gmail.com.");
      setTimeout(() => {
        onLoginSuccess(data.token, data.user);
      }, 1500);

    } catch (err: any) {
      setError(err.message || "Signup failed.");
    } finally {
      setLoading(false);
    }
  };

  // Handles Forgot Password Request (Dispatches token server-side)
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setPinSentMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Reset dispatch failed.");
      }

      // We auto-fill the token on screen for premium user ease in sandbox Iframe
      setPinSentMessage(data.message);
      if (data.token) {
        setResetToken(data.token);
      }
      setSuccess("Reset token generated in system log outbox.");
      setTimeout(() => {
        setMode('reset-verify');
      }, 1800);

    } catch (err: any) {
      setError(err.message || "Forgot Password failed.");
    } finally {
      setLoading(false);
    }
  };

  // Verifies pin token and over-writes password
  const handleResetPasswordVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/reset-password-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: resetToken, email, newPassword })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Reset validation failed.");
      }

      setSuccess(data.message + " Redirecting back to Login panel.");
      setTimeout(() => {
        setMode('login');
        setPassword("");
      }, 1500);

    } catch (err: any) {
      setError(err.message || "Reset submission failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="auth-panel-container" className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      {/* Return link */}
      <button
        onClick={onBackToClientBoard}
        className="absolute top-6 left-6 flex items-center gap-2 text-sm text-slate-500 hover:text-emerald-700 transition"
      >
        <ArrowLeft className="h-4 w-4" />
        Return to Classifieds Board
      </button>

      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        {/* Core Identity Panel Title */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white p-6 text-center select-none">
          <div className="bg-emerald-600 w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-2 shadow">
            <ShieldCheck className="h-6 w-6 text-white" />
          </div>
          <h2 className="text-xl font-bold font-display tracking-tight">YA ADVERTISING</h2>
          <p className="text-xs text-emerald-400 font-mono">AY International Company Secure Gateway</p>
        </div>

        {/* Dynamic Panel Forms */}
        <div className="p-8">
          
          {error && (
            <div className="bg-red-50 text-red-700 font-medium text-xs px-4 py-3 rounded-xl border border-red-100 mb-6 font-sans">
              ⚠️ {error}
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 text-emerald-800 font-semibold text-xs px-4 py-3 rounded-xl border border-emerald-100 mb-6 flex items-center gap-1.5 animate-pulse font-sans">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {success}
            </div>
          )}

          {mode === 'login' && (
            <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={handleLogin} className="space-y-5">
              <div className="text-center mb-4">
                <h3 className="text-lg font-bold text-slate-900 font-display">Welcome Back</h3>
                <p className="text-xs text-slate-400">Access your advertiser profile or company panels</p>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-slate-500">Security Password</label>
                  <button
                    type="button"
                    onClick={() => { setMode('forgot'); setError(""); setSuccess(""); }}
                    className="text-xs text-emerald-700 hover:underline font-medium"
                  >
                    Forgot Password Code?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type="password"
                    required
                    className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold py-2.5 rounded-xl transition shadow shadow-emerald-600/10 active:scale-98 flex items-center justify-center gap-1.5"
              >
                <LogIn className="h-4 w-4" />
                {loading ? "Authenticating Securely..." : "Sign In & Enter Dashboard"}
              </button>

              <div className="text-center pt-2">
                <p className="text-xs text-slate-500">
                  New advertiser?{" "}
                  <button
                    type="button"
                    onClick={() => { setMode('signup'); setError(""); setSuccess(""); }}
                    className="text-emerald-700 font-bold hover:underline"
                  >
                    Register Account
                  </button>
                </p>
              </div>

              {/* Secure Preseed Credentials Banners for Yusif Maitama Testing */}
              <div className="mt-8 p-3 bg-emerald-50 border border-emerald-100/50 rounded-xl space-y-1">
                <p className="text-xxs font-extrabold tracking-wide uppercase text-emerald-800 flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3" />
                  Owner Administrator Account Login
                </p>
                <p className="text-xxs text-slate-600 font-mono">
                  Email: <span className="text-slate-900 font-semibold select-all">yusifinuwa684@gmail.com</span><br />
                  Password: <span className="text-slate-900 font-semibold select-all">Kano2026!</span>
                </p>
                <p className="text-xxs text-slate-400 italic">Pre-seeded specifically for Alipay/Yusif manual monitoring checks.</p>
              </div>
            </motion.form>
          )}

          {mode === 'signup' && (
            <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={handleSignup} className="space-y-4">
              <div className="text-center mb-3">
                <h3 className="text-lg font-bold text-slate-900 font-display">Create Advertiser Profile</h3>
                <p className="text-xs text-slate-400">All registered forms are dispatched straight to yusifinuwa684@gmail.com</p>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                    placeholder="Yusif Maitama"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Phone Number (Nigeria)</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                    placeholder="08133650242"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                  <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Security Password</label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                    placeholder="Generate unique password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                </div>
              </div>

              <div className="p-3 bg-slate-50 text-xxs text-slate-500 rounded-xl font-mono leading-tight">
                🔒 Registered account details and email coordinates are securely sent to <strong>yusifinuwa684@gmail.com</strong> for monitoring.
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold py-2.5 rounded-xl transition shadow shadow-emerald-400/10 active:scale-98 flex items-center justify-center gap-1.5"
              >
                <UserPlus className="h-4 w-4" />
                {loading ? "Registering & Dispatching..." : "Submit Registration Security Form"}
              </button>

              <div className="text-center pt-2">
                <p className="text-xs text-slate-500">
                  Already registered?{" "}
                  <button
                    type="button"
                    onClick={() => { setMode('login'); setError(""); setSuccess(""); }}
                    className="text-emerald-700 font-bold hover:underline"
                  >
                    Log In Securely
                  </button>
                </p>
              </div>
            </motion.form>
          )}

          {mode === 'forgot' && (
            <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={handleForgotPassword} className="space-y-5">
              <div className="text-center mb-4">
                <h3 className="text-lg font-bold text-slate-900 font-display">Forgot Security Password</h3>
                <p className="text-xs text-slate-400">Request a verification reset code from Alhaji Yusif Maitama outbox</p>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Enter Your Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold py-2.5 rounded-xl transition flex items-center justify-center gap-1.5"
              >
                <Send className="h-4 w-4 text-emerald-400" />
                {loading ? "Dispatching Security Code..." : "Request Verification Reset Pin"}
              </button>

              <div className="flex justify-between items-center text-xs pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => { setMode('login'); setError(""); setSuccess(""); }}
                  className="text-slate-500 hover:text-slate-700"
                >
                  Back to Login
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('reset-verify'); setError(""); setSuccess(""); }}
                  className="text-emerald-700 font-semibold hover:underline"
                >
                  I already have a Pin
                </button>
              </div>
            </motion.form>
          )}

          {mode === 'reset-verify' && (
            <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={handleResetPasswordVerify} className="space-y-4">
              <div className="text-center mb-3">
                <h3 className="text-lg font-bold text-slate-900 font-display">Verify Code & Reset Password</h3>
                <p className="text-xs text-slate-400 text-emerald-700 bg-emerald-50 max-w-sm rounded-lg py-1 mx-auto font-mono">
                  Check email log outbox or ask Alhaji Yusif
                </p>
              </div>

              {pinSentMessage && (
                <div className="bg-slate-50 border border-emerald-100 text-xxs p-3 rounded-lg text-slate-600 italic">
                  ℹ️ {pinSentMessage}
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                    placeholder="Confirm registered email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Reset Verification Pin</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-sm font-mono tracking-wider focus:outline-none focus:border-emerald-500"
                    placeholder="RST-...."
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                  />
                  <HelpCircle className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">New Secure Password</label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                    placeholder="Enter new secure password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold py-2.5 rounded-xl transition"
              >
                {loading ? "Re-encrypting Password..." : "Over-write Secure Passwords"}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => { setMode('login'); setError(""); setSuccess(""); }}
                  className="text-xs text-slate-500 hover:text-emerald-700 font-bold hover:underline"
                >
                  Cancel and Enter Login Screen
                </button>
              </div>
            </motion.form>
          )}

        </div>
      </div>
    </div>
  );
}
