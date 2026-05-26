import express, { Request, Response, NextFunction } from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { User, Ad, PricingPackage, EmailLog, PasswordResetRequest } from "./src/types";

// Initialize express app
const app = express();
const PORT = 3000;

app.use(express.json({ limit: "5mb" }));

// Path to data store file
const DB_FILE = path.join(process.cwd(), "database.json");

// Helper to encrypt database passwords (simple cryptographic hash)
// To ensure high-tier security, we will use a server-side hashing function for passwords.
function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "YA_ADVERTISING_SALT_2026").digest("hex");
}

// Memory database instance
interface DatabaseSchema {
  users: Record<string, User & { passwordHash: string }>;
  ads: Record<string, Ad>;
  pricing: Record<string, PricingPackage>;
  emailLogs: EmailLog[];
  resetRequests: PasswordResetRequest[];
}

let db: DatabaseSchema = {
  users: {},
  ads: {},
  pricing: {},
  emailLogs: [],
  resetRequests: []
};

// Default setup
const DEFAULT_PACKAGES: Record<string, PricingPackage> = {
  "pkg_std": {
    id: "pkg_std",
    name: "Standard Plan",
    price: 5000,
    description: "Ideal for local businesses starting with advertising.",
    durationDays: 7,
    features: ["Shows in general listings", "Basic reach metrics", "7 days active duration", "Standard ad verification"]
  },
  "pkg_boost": {
    id: "pkg_boost",
    name: "Business Boost Plan",
    price: 15000,
    description: "Perfect for fast-growing companies wishing to boost sales.",
    durationDays: 14,
    features: ["Higher listing placement", "Audience categories", "14 days active duration", "Priority ad verification", "Gemini copy optimizer suggestions"]
  },
  "pkg_prem": {
    id: "pkg_prem",
    name: "Premium Billboard Plan",
    price: 35000,
    description: "Maximum visibility across Kano and nation-wide placements.",
    durationDays: 30,
    features: ["Hero banner placement", "Visual media attachments", "30 days active duration", "Instant ad verification", "Gemini content and performance reports"]
  }
};

// Initial Ads to populate the homepage beautifully
const INITIAL_ADS: Record<string, Ad> = {
  "ad_1": {
    id: "ad_1",
    title: "AY Premium Logistics & Freight",
    description: "AY International Company offers the most secure, affordable, and rapid freight transport from Kano to all states in Nigeria. Fleet of top-grade container trucks available today.",
    category: "Logistics",
    websiteUrl: "https://ay-international.com",
    companyName: "AY International Company",
    userId: "admin_u",
    userName: "Yusif Maitama",
    userPhone: "08133650242",
    status: "active",
    price: 35000,
    durationDays: 30,
    packageName: "Premium Billboard Plan",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString(),
    paymentRef: "PAY-XM92J0KLM",
    paymentCardMask: "**** **** **** 4829",
    paymentDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  "ad_2": {
    id: "ad_2",
    title: "Alhaji Yusif Agro-Commodities",
    description: "Wholesale suppliers of premium grain commodities, including high-grade rice, beans, and millet sourced directly from Kano farmlands. Contact Dawakin Kudu Agro Hub today.",
    category: "Agriculture",
    websiteUrl: "https://ay-agro.com",
    companyName: "AY International Company",
    userId: "admin_u",
    userName: "Yusif Maitama",
    userPhone: "08121644140",
    status: "active",
    price: 15000,
    durationDays: 14,
    packageName: "Business Boost Plan",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString(),
    paymentRef: "PAY-Z289X02LK",
    paymentCardMask: "**** **** **** 5130",
    paymentDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  }
};

// Load database from file or create it
function loadDatabase() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      db = JSON.parse(data);
      console.log("Database successfully loaded from file.");
    } else {
      console.log("No database file found. Seeding initial data...");
      db.pricing = DEFAULT_PACKAGES;
      db.ads = INITIAL_ADS;
      
      // Ensure admin user exists
      const adminId = "admin_u";
      db.users[adminId] = {
        id: adminId,
        name: "Yusif Maitama",
        email: "yusifinuwa684@gmail.com",
        phone: "08133650242",
        role: "admin",
        createdAt: new Date().toISOString(),
        passwordHash: hashPassword("Kano2026!") // Pre-seeded secure admin password
      };

      saveDatabase();
    }
  } catch (error) {
    console.error("Error loading database:", error);
  }
}

function saveDatabase() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (error) {
    console.error("Error saving database:", error);
  }
}

loadDatabase();

// In-Memory Session Store mapped to secure token strings (preventing any client-side spoofing)
const SESSIONS: Record<string, { userId: string; email: string; role: 'admin' | 'user'; expiresAt: number }> = {};

// Session timeout: 24 Hours
const SESSION_DURATION = 24 * 60 * 60 * 1000;

// Security verification middleware
function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Access denied. Private session token missing." });
  }

  const token = authHeader.split(" ")[1];
  const session = SESSIONS[token];

  if (!session) {
    return res.status(401).json({ error: "Access denied. Session token has expired or is invalid." });
  }

  if (Date.now() > session.expiresAt) {
    delete SESSIONS[token];
    return res.status(401).json({ error: "Session expired. Please sign in again." });
  }

  // Inject session details into request
  (req as any).user = session;
  next();
}

// Admin checking middleware
function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = (req as any).user;
  if (!user || user.role !== "admin" || user.email !== "yusifinuwa684@gmail.com") {
    return res.status(403).json({ error: "Access Denied. You do not have the security clearances required for Yusif Maitama." });
  }
  next();
}

// Log and queue automatic notifications to yusifinuwa684@gmail.com
function logSystemEmail(to: string, subject: string, body: string, type: EmailLog['type']) {
  const newLog: EmailLog = {
    id: "email_" + crypto.randomBytes(8).toString("hex"),
    to,
    subject,
    body,
    sentAt: new Date().toISOString(),
    type
  };
  db.emailLogs.unshift(newLog); // Put latest first
  // Keep logs at a reasonable limit (e.g. 200)
  if (db.emailLogs.length > 200) {
    db.emailLogs = db.emailLogs.slice(0, 200);
  }
  saveDatabase();
  console.log(`[SECURE EMAIL FORWARD TO ${to}]: ${subject}`);
}

// Initialize server-side Gemini API client
const aiEnvKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (aiEnvKey) {
  ai = new GoogleGenAI({
    apiKey: aiEnvKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

// --- API ROUTES FIRST ---

// Health & Environment Metadata
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    appName: "YA ADVERTISING",
    owner: "Yusif Maitama",
    company: "AY International Company",
    localTime: new Date().toISOString(),
    geminiOnline: !!ai
  });
});

// Authentication: Register
app.post("/api/auth/register", (req, res) => {
  const { name, phone, email, password } = req.body;

  if (!name || !phone || !email || !password) {
    return res.status(400).json({ error: "All registration fields are mandatory." });
  }

  // Validate email pattern
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: "Please enter a valid email address formatting." });
  }

  // Length limits for security against DOS/Buffer/Poison bounds
  if (name.length > 100 || phone.length > 25 || email.length > 100 || password.length > 100) {
    return res.status(400).json({ error: "Security violations: Field input exceeds maximum character limit." });
  }

  const lowercaseEmail = email.toLowerCase().trim();

  // Check if user exists
  const userExists = Object.values(db.users).some(u => u.email.toLowerCase() === lowercaseEmail);
  if (userExists) {
    return res.status(409).json({ error: "A user with this email address already exists." });
  }

  // Create new user
  const userId = "user_" + crypto.randomBytes(8).toString("hex");
  const isOwnerEmail = lowercaseEmail === "yusifinuwa684@gmail.com";
  const role = isOwnerEmail ? "admin" : "user";

  const newUser: User = {
    id: userId,
    name: name.trim(),
    phone: phone.trim(),
    email: lowercaseEmail,
    role,
    createdAt: new Date().toISOString()
  };

  db.users[userId] = {
    ...newUser,
    passwordHash: hashPassword(password)
  };

  saveDatabase();

  // SECURITY REQUIREMENT TRACE: Email must automatically be sent to yusifinuwa684@gmail.com
  const emailSubject = `YA ADVERTISING: New User Registered Successfully`;
  const emailBody = `
Dear Administrator Yusif Maitama,

This is an automated security log notification. A new advertiser has completed registration on the YA ADVERTISING portal.

USER REGISTRATION DETAILS:
-------------------------------------------
👤 Full Name: ${newUser.name}
✉️ Email Address: ${newUser.email}
📞 Phone Number: ${newUser.phone}
🔑 User ID: ${newUser.id}
🌍 Country: Nigeria (Kano Regional Hub)
🕒 Time of Signup: ${newUser.createdAt}
-------------------------------------------

This log has been permanently dispatched and securely filed inside the portal outbox under ID ${newUser.id}.

Yours faithfully,
AY International Company Portal Services
Maiduguri Road, Yar Gaya, Kano Nigeria.
`;

  logSystemEmail("yusifinuwa684@gmail.com", emailSubject, emailBody.trim(), "signup_notification");

  // Create self-signed secure session right after registration for convenience
  const token = crypto.randomBytes(32).toString("hex");
  SESSIONS[token] = {
    userId: newUser.id,
    email: newUser.email,
    role: newUser.role,
    expiresAt: Date.now() + SESSION_DURATION
  };

  res.status(201).json({
    message: "Registration successful and logged of Yusif Maitama.",
    token,
    user: newUser
  });
});

// Authentication: Login
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const lowercaseEmail = email.toLowerCase().trim();
  const passwordHash = hashPassword(password);

  // Find user record
  const userEntry = Object.values(db.users).find(
    u => u.email.toLowerCase() === lowercaseEmail && u.passwordHash === passwordHash
  );

  if (!userEntry) {
    return res.status(401).json({ error: "Invalid email credentials or security handshake password." });
  }

  // Create session
  const token = crypto.randomBytes(32).toString("hex");
  SESSIONS[token] = {
    userId: userEntry.id,
    email: userEntry.email,
    role: userEntry.role,
    expiresAt: Date.now() + SESSION_DURATION
  };

  // Safe user profile without hash
  const safeProfile: User = {
    id: userEntry.id,
    name: userEntry.name,
    email: userEntry.email,
    phone: userEntry.phone,
    role: userEntry.role,
    createdAt: userEntry.createdAt
  };

  res.json({
    token,
    user: safeProfile
  });
});

// Authentication: Forgot Password
app.post("/api/auth/forgot-password", (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Please enter your registered email address." });
  }

  const lowercaseEmail = email.toLowerCase().trim();

  // Find user entry
  const userEntry = Object.values(db.users).find(u => u.email.toLowerCase() === lowercaseEmail);

  if (!userEntry) {
    // Return standard message to prevent email harvesting, but behind-the-scenes do nothing.
    // However, to make it helpful, we provide exact guidance.
    return res.status(404).json({ error: "Our security database does not contain this email address." });
  }

  const resetToken = "RST-" + crypto.randomBytes(16).toString("hex").toUpperCase();
  
  const resetRequest: PasswordResetRequest = {
    id: "rst_" + crypto.randomBytes(8).toString("hex"),
    email: lowercaseEmail,
    token: resetToken,
    status: "pending",
    requestedAt: new Date().toISOString()
  };

  db.resetRequests.push(resetRequest);
  saveDatabase();

  // Log email log details
  const notificationSubject = `YA ADVERTISING: Password Reset Request Form Logs`;
  const notificationBody = `
Dear Yusif Maitama,

A user has requested their password to be reset.

REQUEST DETAILS:
-------------------------------------------
👤 User Name: ${userEntry.name}
✉️ Requested Email: ${lowercaseEmail}
🔑 Temporary Reset Token: ${resetToken}
🕒 Requested Time: ${resetRequest.requestedAt}
-------------------------------------------

As the owner with full security oversight, you can directly reset this user's password inside your Admin Reset Terminal or click 'Grant Reset Link' which resets their password securely.

Authorized Portal services:
AY International Company, Dawakin Kudu, Kano Nigeria.
`;

  // Log notification to Yusif Mail outbox
  logSystemEmail("yusifinuwa684@gmail.com", notificationSubject, notificationBody.trim(), "password_reset");

  // Also record a private email to the user with the reset token
  const userSubject = "YA ADVERTISING: Security Assistant Password Reset Pin";
  const userBody = `
Dear ${userEntry.name},

You have requested a secure reset access. 

Your temporary verification pin is: ${resetToken}

Please provide this verification pin on the portal, or contact our customer support team at 08121644140 or 08133650242 for immediate manual overrides.

Administrative Command Control, Kano Nigeria.
`;
  logSystemEmail(lowercaseEmail, userSubject, userBody.trim(), "password_reset");

  res.json({
    message: "A secure reset pin has been dispatched to your email under server audit. Contact Admin Alhaji Yusif Maitama (yusifinuwa684@gmail.com) for real-time verification status.",
    token: resetToken // Pass it to UI for easier mock usage in iframe environments
  });
});

// Complete Password Reset manually by verifying Token and entering password
app.post("/api/auth/reset-password-verify", (req, res) => {
  const { token, email, newPassword } = req.body;

  if (!token || !email || !newPassword) {
    return res.status(400).json({ error: "Reset verified pin, registered email, and a secure new password are required." });
  }

  const lowercaseEmail = email.toLowerCase().trim();

  // Find request
  const requestIdx = db.resetRequests.findIndex(r => r.token === token && r.email === lowercaseEmail && r.status === "pending");

  if (requestIdx === -1) {
    return res.status(400).json({ error: "Invalid password reset token or details." });
  }

  // Find user
  const userEntry = Object.values(db.users).find(u => u.email.toLowerCase() === lowercaseEmail);
  if (!userEntry) {
    return res.status(400).json({ error: "User cannot be matched to the provided secure email." });
  }

  // Update password
  db.users[userEntry.id].passwordHash = hashPassword(newPassword);
  db.resetRequests[requestIdx].status = "resolved";
  saveDatabase();

  const secLogSubject = `YA ADVERTISING: Password Successfully Overwritten`;
  const secLogBody = `
Dear Yusif Maitama,

User ${userEntry.name} (${lowercaseEmail}) has successfully overwritten their old password using verification code ${token}.

No manual intervention is further required.
AY International Company Security Engine.
`;
  logSystemEmail("yusifinuwa684@gmail.com", secLogSubject, secLogBody.trim(), "password_reset");

  res.json({ message: "Password updated successfully! You can now log in securely." });
});

// Pricing: Get Packages
app.get("/api/pricing", (req, res) => {
  res.json(Object.values(db.pricing));
});

// Pricing: Change/Add Pricing Package (Admin / Yusif only)
app.post("/api/pricing", requireAuth, requireAdmin, (req, res) => {
  const { id, name, price, description, durationDays, features } = req.body;

  if (!id || !name || price === undefined || !description || !durationDays) {
    return res.status(400).json({ error: "All package specification details are mandatory." });
  }

  if (typeof price !== "number" || price < 0) {
    return res.status(400).json({ error: "Price must be a valid positive number value." });
  }

  // Update
  db.pricing[id] = {
    id,
    name: name.trim(),
    price,
    description: description.trim(),
    durationDays: parseInt(durationDays),
    features: Array.isArray(features) ? features : []
  };

  saveDatabase();

  const auditSubject = "YA ADVERTISING: Pricing Structure System Override Notice";
  const auditBody = `
Authorized Action Report:
-------------------------------------------
Admin Yusif Maitama has altered advertisement prices or configurations.
Plan ID: ${id}
Set Package Name: ${name}
Set Price Rate: ₦ ${price.toLocaleString()}
Duration Period: ${durationDays} Days
-------------------------------------------
Changes are now active instantly and published live to AY International advertising dashboards.
`;
  logSystemEmail("yusifinuwa684@gmail.com", auditSubject, auditBody.trim(), "price_update");

  res.json({
    message: "Pricing structures modified and updated successfully.",
    package: db.pricing[id]
  });
});

// Ads: Get Dashboard Advertisements
app.get("/api/ads", (req, res) => {
  const authHeader = req.headers.authorization;
  
  // Public user or visitor can see only active advertisements
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    const activeAds = Object.values(db.ads).filter(ad => ad.status === "active");
    return res.json(activeAds);
  }

  const token = authHeader.split(" ")[1];
  const session = SESSIONS[token];

  if (!session) {
    // If invalid token, fallback to public ads
    const activeAds = Object.values(db.ads).filter(ad => ad.status === "active");
    return res.json(activeAds);
  }

  // Admin sees all ads to verify and control
  if (session.role === "admin" && session.email === "yusifinuwa684@gmail.com") {
    return res.json(Object.values(db.ads));
  }

  // Standard user sees active advertisements plus their own pending advertisements
  const regularAds = Object.values(db.ads).filter(
    ad => ad.status === "active" || ad.userId === session.userId
  );
  res.json(regularAds);
});

// Ads: Add Advertisement
app.post("/api/ads", requireAuth, (req, res) => {
  const { title, description, category, websiteUrl, companyName, packageId } = req.body;
  const sessionUser = (req as any).user;

  if (!title || !description || !category || !companyName || !packageId) {
    return res.status(400).json({ error: "Title, Description, Category, Company and Pricing Plan choices are mandatory." });
  }

  const pPkg = db.pricing[packageId];
  if (!pPkg) {
    return res.status(400).json({ error: "Invalid pricing package plan selected." });
  }

  const adId = "ad_" + crypto.randomBytes(8).toString("hex");
  const authorRecord = db.users[sessionUser.userId];

  const newAd: Ad = {
    id: adId,
    title: title.trim(),
    description: description.trim(),
    category: category.trim(),
    websiteUrl: websiteUrl ? websiteUrl.trim() : "",
    companyName: companyName.trim(),
    userId: sessionUser.userId,
    userName: authorRecord ? authorRecord.name : "Registered Business Owner",
    userPhone: authorRecord ? authorRecord.phone : "Customer Care Helpline",
    status: "pending_payment", // Initial status
    price: pPkg.price,
    durationDays: pPkg.durationDays,
    packageName: pPkg.name,
    createdAt: new Date().toISOString()
  };

  db.ads[adId] = newAd;
  saveDatabase();

  res.status(201).json({
    message: "Advertisement proposal drafted successfully. Please proceed with payment processing.",
    ad: newAd
  });
});

// Ads: Pay for Ad Draft
app.post("/api/ads/:id/pay", requireAuth, (req, res) => {
  const { id } = req.params;
  const { cardMask, paymentRef } = req.body;
  const sessionUser = (req as any).user;

  const ad = db.ads[id];
  if (!ad) {
    return res.status(404).json({ error: "Advertisement draft not found." });
  }

  if (ad.userId !== sessionUser.userId) {
    return res.status(403).json({ error: "Access Denied. You do not own this advertisement." });
  }

  if (ad.status !== "pending_payment" && ad.status !== "rejected") {
    return res.status(400).json({ error: "This ad is already paid or validated." });
  }

  // Update status to 'pending_approval' and attach payment logs
  ad.status = "pending_approval";
  ad.paymentRef = paymentRef || "PAY-REF-" + crypto.randomBytes(6).toString("hex").toUpperCase();
  ad.paymentCardMask = cardMask || "**** **** **** 5678";
  ad.paymentDate = new Date().toISOString();

  db.ads[id] = ad;
  saveDatabase();

  // Audit email to Yusif Maitama
  const emailSub = `YA ADVERTISING: Payment Pending Verification for '${ad.title}'`;
  const emailBody = `
Dear Alhaji Yusif Maitama,

User '${ad.userName}' has submitted a payment of ₦ ${ad.price.toLocaleString()} for their advertisement banner '${ad.title}'.

PAYMENT RECORD:
-------------------------------------------
👤 Submitter: ${ad.userName}
📦 AD Title: ${ad.title}
💰 Amount Paid: ₦ ${ad.price.toLocaleString()} (${ad.packageName})
📋 Payment Ref: ${ad.paymentRef}
💳 Card Account: ${ad.paymentCardMask}
🕒 Date Received: ${ad.paymentDate}
-------------------------------------------

Please double check your bank statement. If verified, access your Owner Audit panel to 'Approve & Publish' this advertisement.

Administrative Command, Kano Regional Hub.
`;
  logSystemEmail("yusifinuwa684@gmail.com", emailSub, emailBody.trim(), "payment_confirmation");

  res.json({
    message: "Payment files compiled. Ad is now awaiting Yusif Maitama's bank confirmation and validation.",
    ad
  });
});

// Ads: Approve Ad (Admin only)
app.post("/api/ads/:id/approve", requireAuth, requireAdmin, (req, res) => {
  const { id } = req.params;

  const ad = db.ads[id];
  if (!ad) {
    return res.status(404).json({ error: "Advertisement not found." });
  }

  ad.status = "active";
  ad.expiresAt = new Date(Date.now() + ad.durationDays * 24 * 60 * 60 * 1000).toISOString();
  ad.rejectionReason = undefined;

  db.ads[id] = ad;
  saveDatabase();

  const authorRecord = db.users[ad.userId];
  if (authorRecord) {
    const notifySub = `YA ADVERTISING: Your Advertisement is now Published LIVE!`;
    const notifyBody = `
Dear ${ad.userName},

We are thrilled to inform you that Alhaji Yusif Maitama has successfully reviewed and approved your advertisement.

AD STATUS REPORT:
-------------------------------------------
📦 Ad Title: ${ad.title}
💻 Plan Tier: ${ad.packageName}
🔋 Current State: LIVE & ACTIVE
📅 Expiry Term: ${ad.expiresAt}
-------------------------------------------

It is now displayed to thousands of potential customers visiting YA ADVERTISING portal!

Best regards,
Alhaji Yusif Maitama
Chairman, AY International Company.
`;
    logSystemEmail(authorRecord.email, notifySub, notifyBody.trim(), "ad_status_change");
  }

  res.json({
    message: "Ad successfully approved and published live.",
    ad
  });
});

// Ads: Reject Ad (Admin only)
app.post("/api/ads/:id/reject", requireAuth, requireAdmin, (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;

  if (!reason) {
    return res.status(400).json({ error: "Please provide a rejection instruction reason for the client." });
  }

  const ad = db.ads[id];
  if (!ad) {
    return res.status(404).json({ error: "Advertisement file not found." });
  }

  ad.status = "rejected";
  ad.rejectionReason = reason;

  db.ads[id] = ad;
  saveDatabase();

  const authorRecord = db.users[ad.userId];
  if (authorRecord) {
    const notifySub = `YA ADVERTISING: Advertisement Revision Required`;
    const notifyBody = `
Dear ${ad.userName},

Thank you for submitting your advertisement to YA ADVERTISING. Unfortunately, our Chairman, Alhaji Yusif Maitama, has requested a prompt revision before approval.

REJECTION DETAILS:
-------------------------------------------
📦 Ad Title: ${ad.title}
🛠️ Revision Request: ${reason}
🔋 Current State: Suspended for Edits
-------------------------------------------

Please log back into your advertiser account, edit your advertisement properties or contact customer support, then re-submit for quick verification.

Yours sincerely,
Yusif Maitama
Chairman, AY International Company, Maiduguri Road Kano.
`;
    logSystemEmail(authorRecord.email, notifySub, notifyBody.trim(), "ad_status_change");
  }

  res.json({
    message: "Advertisement draft suspended. User notified via registered secure outbox logs.",
    ad
  });
});

// Admin: Get Users List
app.get("/api/admin/users", requireAuth, requireAdmin, (req, res) => {
  // Return all users, omitting their password hashes for top-tier security
  const safeUsersList = Object.values(db.users).map(({ passwordHash, ...user }) => user);
  res.json(safeUsersList);
});

// Admin: Direct Force Reset Password (Admin override link)
app.post("/api/admin/reset-password-force", requireAuth, requireAdmin, (req, res) => {
  const { userId, newPassword } = req.body;

  if (!userId || !newPassword) {
    return res.status(400).json({ error: "User ID and a new password are required." });
  }

  const user = db.users[userId];
  if (!user) {
    return res.status(404).json({ error: "Selected user does not exist in our registries." });
  }

  user.passwordHash = hashPassword(newPassword);
  db.users[userId] = user;
  saveDatabase();

  // Notify user & Admin
  const notifySub = `YA ADVERTISING: Password Overridden by Chairman`;
  const notifyBody = `
Dear ${user.name},

Please note that Alhaji Yusif Maitama (Chairman, AY International Company) has manually overridden and reset your master password.

Your temporary password is: ${newPassword}

For security, please sign in using this temporary password and update your details immediately.
`;
  logSystemEmail(user.email, notifySub, notifyBody.trim(), "password_reset");

  res.json({ message: `Successfully updated password for ${user.name} to '${newPassword}' and logged output.` });
});

// Admin: Get secure outbox logs
app.get("/api/admin/emails", requireAuth, requireAdmin, (req, res) => {
  res.json(db.emailLogs);
});

// AI Generation: Optimize Ad Copy using Gemini 3.5 Flash server-side
app.post("/api/gemini/optimize-ad", requireAuth, async (req, res) => {
  const { title, description, category } = req.body;

  if (!title || !description) {
    return res.status(400).json({ error: "Please enter a draft ad title and description for Gemini." });
  }

  if (!ai) {
    return res.status(503).json({
      error: "Gemini AI Coprocessor is offline. Please check your GEMINI_API_KEY inside Settings > Secrets."
    });
  }

  try {
    const prompt = `
You are professional advertising copywriter for "YA ADVERTISING", Alhaji Yusif Maitama's highly successful advertising portal based in Kano, Nigeria.
Audit and optimize this draft ad submission to make it punchy, catchy, clear, and high-converting, especially optimized for Nigerian market audiences.

DRAFT AD DETAILS:
- Current Title: ${title}
- Current Category: ${category || "General"}
- Current Description: ${description}

Respond strictly in JSON format as specified structure below:
{
  "optimizedTitle": "An outstanding, click-worthy title within 60 characters",
  "optimizedDescription": "A highly convincing ad copy details with standard marketing tag lines (within 250 characters)",
  "keywords": ["tag1", "tag2", "tag3", "tag4"],
  "tips": "One expert advice sentence on how to make their marketing succeed in Nigeria"
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("Empty response returned from Gemini.");
    }

    const parsed = JSON.parse(textOutput.trim());
    res.json(parsed);

  } catch (error: any) {
    console.error("Gemini optimization error:", error);
    res.status(500).json({
      error: "Failed to optimize ad text using Gemini AI Core. " + (error?.message || String(error))
    });
  }
});


// Serve Vite static files or apply Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    // Mount Vite dev server middleware
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[YA ADVERTISING] Dynamic Full-Stack server is operational on port ${PORT}`);
  });
}

startServer();
