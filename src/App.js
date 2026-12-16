import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "./firebase";
import { getApp } from "firebase/app";
import { getFunctions, httpsCallable } from "firebase/functions";
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";
import {
  doc,
  collection,
  onSnapshot,
  addDoc,
  setDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy,
  where,
  getDocs,
  updateDoc
} from "firebase/firestore";
import { Routes, Route, Navigate } from "react-router-dom";
import ClientsPage from "./ClientsPage";
import InvoicesPage from "./InvoicesPage";
import JobsPage from "./JobsPage";
import DashboardPage from "./DashboardPage";
import ReportsPage from "./ReportsPage";
import HelpPage from "./HelpPage";
import Layout from "./components/Layout";
import AuthView from "./components/AuthView";
import LandingPage from "./components/LandingPage";
import Paywall from "./components/Paywall";
import AdminPage from "./components/AdminPage";
import TermsPage from "./components/legal/TermsPage";
import PrivacyPage from "./components/legal/PrivacyPage";
import CookiesPage from "./components/legal/CookiesPage";
import AccessibilityPage from "./components/legal/AccessibilityPage";
import CookieConsent from "./components/CookieConsent";
import { addOfflineAction, getOfflineActions, clearOfflineActions } from './offlineActions';
import { usePwsReminders } from './hooks/usePwsReminders';
// serviceWorkerRegistration.register();




const SettingsView = ({ settings, updateSettings, navigate }) => {
  const [form, setForm] = useState(settings || {});
  const [loadingPortal, setLoadingPortal] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  useEffect(() => { setForm(settings || {}); }, [settings]);

  const handleManageSubscription = async () => {
    setLoadingPortal(true);
    try {
      const functions = getFunctions(getApp(), 'us-central1');
      const functionRef = httpsCallable(functions, 'ext-firestore-stripe-payments-createPortalLink');
      const { data } = await functionRef({ returnUrl: window.location.origin + "/dashboard" });
      if (data && data.url) {
        window.location.assign(data.url);
      } else {
        alert("Could not load Stripe portal.");
      }
    } catch (err) {
      console.error(err);
      alert("Error contacting the billing system. Are you subscribed yet? " + err.message);
    }
    setLoadingPortal(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 md:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Business Details</h2>
            <p className="text-sm text-slate-500 mt-0.5">Shown on your PDF invoices and payment instructions.</p>
          </div>
          <button
            type="button"
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            onClick={() => navigate("/dashboard")}
          >
            &larr; Back to Dashboard
          </button>
        </div>

        <form
          onSubmit={e => {
            e.preventDefault();
            updateSettings(form);
            setSavedNotice(true);
            setTimeout(() => setSavedNotice(false), 3000);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {["ownerName", "address", "town", "county", "postcode", "phone", "email", "vatNumber", "bankAccountName", "sortCode", "accountNumber", "mileageRate", "termsConditions"].map(field => (
              <div key={field} className={field === "termsConditions" || field === "address" ? "sm:col-span-2" : ""}>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  {field.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase())}
                </label>
                {field === "termsConditions" ? (
                  <textarea
                    className="w-full min-h-[300px] resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                    rows={14}
                    value={form[field] || ""}
                    onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                  />
                ) : (
                  <input
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition"
                    value={form[field] || ""}
                    onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100">
            <button
              type="submit"
              className="bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm rounded-xl px-6 py-2.5 shadow-sm transition-colors"
            >
              Save Details
            </button>
            <button
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow-sm transition-colors disabled:opacity-50"
              disabled={loadingPortal}
              type="button"
              onClick={handleManageSubscription}
            >
              {loadingPortal ? "Loading Portal..." : "Manage Subscription"}
            </button>
            {savedNotice && (
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
                Settings saved!
              </span>
            )}
          </div>
        </form>
      </div>

      {/* Statutory Subscription & Compliance Notice (DMCCA 2024 / UK GDPR) */}
      <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm text-xs text-slate-600 space-y-2.5 leading-relaxed">
        <p className="font-bold text-slate-900 text-sm">Subscription &amp; Consumer Protection Notice (DMCCA 2024 / UK GDPR)</p>
        <p>
          <strong className="text-slate-800">The &quot;Same-Channel&quot; Exit:</strong> You may modify or terminate your subscription at any time with a single click using the &quot;Manage Subscription&quot; button above. Cancellations are processed immediately through our secure Stripe customer billing portal with zero retention walls or forced feedback forms.
        </p>
        <p>
          <strong className="text-slate-800">14-Day Cooling-Off Period:</strong> You retain statutory 14-day cooling-off cancellation rights following your initial subscription, transition from a free trial to a paid plan, or any automatic annual renewal. Proportionate refunds are issued for unconsumed periods where applicable.
        </p>
        <p>
          <strong className="text-slate-800">Anti-Drip Pricing:</strong> All displayed subscription prices are inclusive of mandatory fees and applicable taxes. For compliance or Subject Access Requests (SARs), contact our Data Privacy Lead at{" "}
          <a href="mailto:hello@itsmyapp.co.uk" className="text-blue-700 font-semibold underline hover:text-orange-600">
            hello@itsmyapp.co.uk
          </a>.
        </p>
      </div>
    </div>
  );
};


const App = () => {
  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [clients, setClients] = useState([]);
  const [dayItems, setDayItems] = useState([]);
  const [savedInvoices, setSavedInvoices] = useState([]);
  const [settings, setSettings] = useState({});
  const [authError, setAuthError] = useState(null);
  const [authEmail, setAuthEmail] = useState("");
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingSignUp, setPendingSignUp] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [isLoadingPro, setIsLoadingPro] = useState(true);

  // --- Hourly Reminders Hook ---
  usePwsReminders(!!user);

  // --- Reports Page State & Filtering ---
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedClientId, setSelectedClientId] = useState("");

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    if (pendingSignUp && user) {
      setPendingSignUp(false);
    }
  }, [pendingSignUp, user]);

  useEffect(() => {
    if (isOnline && user) {
      (async () => {
        const actions = await getOfflineActions();
        for (const action of actions) {
          try {
            if (action.type === 'startTimer') {
              await addDoc(collection(db, "users", user.uid, "sessions"), {
                jobId: action.jobId,
                startTime: action.timestamp,
                createdAt: serverTimestamp(),
                endTime: null,
                duration: 0
              });
            }
            if (action.type === 'stopTimer') {
              const q = query(
                collection(db, "users", user.uid, "sessions"),
                where("jobId", "==", action.jobId),
                where("endTime", "==", null)
              );
              const snapshot = await getDocs(q);
              if (!snapshot.empty) {
                const sessionDoc = snapshot.docs[0];
                if (sessionDoc.data().startTime)
                  await setDoc(doc(db, "users", user.uid, "sessions", sessionDoc.id), {
                    endTime: action.timestamp,
                    duration: action.duration
                  }, { merge: true });
              }
            }
            if (action.type === 'addJob') {
              await addDoc(collection(db, "users", user.uid, "jobs"), {
                name: action.name,
                hourlyRate: action.rate,
                clientId: action.clientId,
                createdAt: serverTimestamp()
              });
            }
            if (action.type === 'manualEntry') {
              await addDoc(collection(db, "users", user.uid, "sessions"), {
                jobId: action.jobId,
                startTime: action.startTime,
                endTime: action.endTime,
                duration: action.duration,
                description: action.description || "",
                createdAt: serverTimestamp()
              });
            }
            if (action.type === 'updateSession') {
              await updateDoc(doc(db, "users", user.uid, "sessions", action.sessionId), {
                startTime: action.startTime,
                endTime: action.endTime,
                duration: action.duration,
                description: action.description || ""
              });
            }
            if (action.type === 'addClient') {
              await addDoc(collection(db, "users", user.uid, "clients"), {
                ...action.client,
                createdAt: serverTimestamp()
              });
            }
            if (action.type === 'editClient') {
              await setDoc(doc(db, "users", user.uid, "clients", action.clientId), action.client, { merge: true });
              const jobsRef = collection(db, "users", user.uid, "jobs");
              const q = query(jobsRef, where("clientId", "==", action.clientId));
              const snapshot = await getDocs(q);
              for (const docSnap of snapshot.docs) {
                await updateDoc(doc(db, "users", user.uid, "jobs", docSnap.id), { hourlyRate: action.client.hourRate });
              }
            }
            if (action.type === 'editJob') {
              await updateDoc(doc(db, "users", user.uid, "jobs", action.jobId), {
                name: action.job.name,
                hourlyRate: action.job.rate,
                clientId: action.job.clientId
              });
            }
            if (action.type === 'saveInvoice') {
              await addDoc(collection(db, "users", user.uid, "invoices"), action.invoiceData);
            }
            if (action.type === 'updateSettings') {
              await setDoc(doc(db, "users", user.uid, "settings", "userSettings"), action.settings, { merge: true });
            }
            if (action.type === 'deleteSession') {
              await deleteDoc(doc(db, "users", user.uid, "sessions", action.sessionId));
            }
            if (action.type === 'deleteInvoice') {
              await deleteDoc(doc(db, "users", user.uid, "invoices", action.invoiceId));
            }
            if (action.type === 'deleteJob') {
              await deleteDoc(doc(db, "users", user.uid, "jobs", action.jobId));
            }
            if (action.type === 'deleteClient') {
              await deleteDoc(doc(db, "users", user.uid, "clients", action.clientId));
            }
            if (action.type === 'deleteDayItem') {
              await deleteDoc(doc(db, "users", user.uid, "dayItems", action.itemId));
            }
            if (action.type === 'addDayItem') {
              await addDoc(collection(db, "users", user.uid, "dayItems"), {
                jobId: action.jobId,
                date: action.date,
                type: action.itemType,
                miles: action.miles || 0,
                createdAt: serverTimestamp()
              });
            }
          } catch (err) {
            console.error("Error syncing offline action:", action, err);
          }
        }
        await clearOfflineActions();
      })();
    }
  }, [isOnline, user]);

  // Data migration / fix for bad session dates (e.g. year 0026 bug)
  useEffect(() => {
    if (user && isOnline && sessions.length > 0) {
      sessions.forEach(async (s) => {
        // If duration is more than 100 years
        if (s.duration > 1000 * 60 * 60 * 24 * 365 * 100) {
          const startDate = new Date(s.startTime);
          if (startDate.getFullYear() < 100) {
            startDate.setFullYear(startDate.getFullYear() + 2000);
            const newStartTime = startDate.getTime();
            const newDuration = Math.ceil((s.endTime - newStartTime) / 60000 / 15) * 15 * 60000;
            if (newDuration >= 0) {
              try {
                await setDoc(doc(db, "users", user.uid, "sessions", s.id), { startTime: newStartTime, duration: newDuration }, { merge: true });
              } catch (e) {
                console.error("Failed to fix session", e);
              }
            }
          }
        }
      });
    }
  }, [user, isOnline, sessions]);

  const navigate = useNavigate();
  useEffect(() => {
    let unsubscribeSettings = () => { };
    let unsubSub = () => { };
    let unsubUserDoc = () => { };
    const unsubscribeAuth = onAuthStateChanged(auth, async user => {
      setUser(user);
      if (user) {
        try {
          // Save or update user email in the database for admin reference
          if (user.email) {
            await setDoc(doc(db, "users", user.uid), { email: user.email }, { merge: true });
          }

          onSnapshot(query(collection(db, "users", user.uid, "jobs"), orderBy("createdAt")), snapshot => setJobs(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }))));
          onSnapshot(query(collection(db, "users", user.uid, "sessions"), orderBy("startTime")), snapshot => setSessions(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }))));
          onSnapshot(query(collection(db, "users", user.uid, "clients"), orderBy("createdAt")), snapshot => setClients(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }))));
          onSnapshot(query(collection(db, "users", user.uid, "dayItems"), orderBy("date")), snapshot => setDayItems(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }))));
          onSnapshot(query(collection(db, "users", user.uid, "dayItems"), orderBy("date")), snapshot => setDayItems(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }))));
          onSnapshot(query(collection(db, "users", user.uid, "invoices"), orderBy("createdAt")), snapshot => setSavedInvoices(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }))));

          // Combined Pro listener
          let subscriptionActive = false;
          let overrideActive = false;

          const updateProStatus = (sub, override) => {
            const isAdmin = user.email && user.email.toLowerCase() === 'martin@cozens.me.uk';
            setIsPro(sub || override || isAdmin);
            setIsLoadingPro(false);
          };

          // 1. Subscription listener
          const subRef = collection(db, "users", user.uid, "subscriptions");
          unsubSub = onSnapshot(subRef, snap => {
            subscriptionActive = false;
            snap.forEach(doc => {
              const data = doc.data();
              if (data.status === 'active' || data.status === 'trialing') subscriptionActive = true;
            });
            updateProStatus(subscriptionActive, overrideActive);
          }, (err) => {
            console.error("Subscription snapshot error:", err);
            updateProStatus(subscriptionActive, overrideActive);
          });

          // 2. Pro Override listener
          unsubUserDoc = onSnapshot(doc(db, "users", user.uid), userDocSnap => {
            overrideActive = false;
            if (userDocSnap.exists() && userDocSnap.data().proOverride) {
              overrideActive = true;
            }
            updateProStatus(subscriptionActive, overrideActive);
          });

          const settingsRef = doc(db, "users", user.uid, "settings", "userSettings");
          unsubscribeSettings = onSnapshot(settingsRef, docSnap => {
            if (docSnap.exists()) setSettings(docSnap.data());
            else setSettings({});
          });
        } catch (error) {
          console.error("Auth state change error:", error);
        }
      } else {
        setJobs([]);
        setSessions([]);
        setDayItems([]);
        setClients([]);
        setClients([]);
        setSavedInvoices([]);
        setSettings({});
        setIsPro(false);
        setIsLoadingPro(false);
      }
    });
    return () => { unsubscribeAuth(); unsubscribeSettings(); unsubSub(); unsubUserDoc(); };
  }, []);

  const jobsWithSessions = useMemo(() =>
    jobs.map(job => ({
      ...job,
      sessions: sessions.filter(s => s.jobId === job.id && s.duration).sort((a, b) => b.startTime - a.startTime)
    })).reverse(), [jobs, sessions]);

  // Auth handlers
  const handleLogin = async (email, password) => {
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/dashboard");
    } catch (e) {
      setAuthError(e.message);
      throw e;
    }
  };
  const handleSignUp = async (email, password) => {
    setAuthError(null);
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      setPendingSignUp(true);
      navigate("/dashboard");
      return true;
    } catch (e) {
      setAuthError(e.message);
      throw e;
    }
  };
  const handleGoogleLogin = async () => {
    setAuthError(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    await signInWithPopup(auth, provider);
    navigate("/dashboard");
  };
  const handleLogout = () => signOut(auth);
  const handlePasswordReset = async email => {
    setAuthError(null);
    if (!email) {
      const err = new Error("Enter email first.");
      setAuthError(err.message);
      throw err;
    }
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (e) {
      setAuthError(e.message);
      throw e;
    }
  };

  // CRUD handlers WITH OFFLINE SUPPORT!
  const handleAddJob = useCallback(async ({ name, rate, clientId }) => {
    if (user && name) {
      if (!isOnline) {
        await addOfflineAction({ type: 'addJob', name, rate, clientId });
        return;
      }
      try {
        await addDoc(collection(db, "users", user.uid, "jobs"), { name, hourlyRate: rate, clientId, createdAt: serverTimestamp() });
      } catch (error) {
        console.error("Add job error:", error);
      }
    }
  }, [user, isOnline]);

  const startTimer = useCallback(async jobId => {
    if (user) {
      if (!isOnline) {
        await addOfflineAction({ type: 'startTimer', jobId, timestamp: Date.now() });
        return;
      }
      try {
        await addDoc(collection(db, "users", user.uid, "sessions"), { jobId, startTime: Date.now(), createdAt: serverTimestamp(), endTime: null, duration: 0 });
      } catch (error) {
        console.error("Start timer error:", error);
      }
    }
  }, [user, isOnline]);

  const stopTimer = useCallback(async jobId => {
    if (user) {
      if (!isOnline) {
        const session = sessions.find(s => s.jobId === jobId && !s.endTime);
        if (session) {
          const now = Date.now();
          const duration = Math.ceil((now - session.startTime) / 60000 / 15) * 15 * 60000;
          await addOfflineAction({ type: 'stopTimer', jobId, timestamp: now, duration });
        }
        return;
      }
      try {
        const q = query(collection(db, "users", user.uid, "sessions"), where("jobId", "==", jobId), where("endTime", "==", null));
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          const sessionDoc = snapshot.docs[0];
          if (sessionDoc.data().startTime)
            await setDoc(doc(db, "users", user.uid, "sessions", sessionDoc.id), { endTime: Date.now(), duration: Math.ceil((Date.now() - sessionDoc.data().startTime) / 60000 / 15) * 15 * 60000 }, { merge: true });
        }
      } catch (error) {
        console.error("Stop timer error:", error);
      }
    }
  }, [user, isOnline, sessions]);

  const handleManualEntry = useCallback(async (jobId, { startTime, endTime, duration, description }) => {
    if (user) {
      if (!isOnline) {
        await addOfflineAction({ type: 'manualEntry', jobId, startTime, endTime, duration, description });
        return;
      }
      try {
        await addDoc(collection(db, "users", user.uid, "sessions"), { jobId, startTime, endTime, duration, description, createdAt: serverTimestamp() });
      } catch (error) {
        console.error("Manual entry error:", error);
      }
    }
  }, [user, isOnline]);

  const updateSession = useCallback(async (sessionId, { startTime, endTime, duration, description }) => {
    if (user && sessionId) {
      const payload = {
        startTime,
        endTime,
        duration,
        description: description ?? ""
      };
      if (!isOnline) {
        await addOfflineAction({ type: 'updateSession', sessionId, ...payload });
        setSessions(prev => prev.map(s => s.id === sessionId ? { ...s, ...payload } : s));
        return;
      }
      try {
        await updateDoc(doc(db, "users", user.uid, "sessions", sessionId), payload);
      } catch (error) {
        console.error("Update session error:", error);
      }
    }
  }, [user, isOnline]);

  const handleAddDayItem = useCallback(async (jobId, { date, type, miles }) => {
    if (user) {
      if (!isOnline) {
        // Simple offline fallback
        await addOfflineAction({ type: 'addDayItem', jobId, date, itemType: type, miles });
        return;
      }
      try {
        await addDoc(collection(db, "users", user.uid, "dayItems"), { jobId, date, type, miles: miles || 0, createdAt: serverTimestamp() });
      } catch (error) {
        console.error("Add day item error:", error);
      }
    }
  }, [user, isOnline]);

  const addClient = useCallback(async client => {
    if (user) {
      if (!isOnline) {
        await addOfflineAction({ type: 'addClient', client });
        return;
      }
      try {
        await addDoc(collection(db, "users", user.uid, "clients"), {
          ...client,
          createdAt: serverTimestamp()
        });
      } catch (error) {
        console.error("Add client error:", error);
      }
    }
  }, [user, isOnline]);

  const editClient = useCallback(async (clientId, clientData) => {
    if (user) {
      if (!isOnline) {
        await addOfflineAction({ type: 'editClient', clientId, client: clientData });
        return;
      }
      try {
        const existingClient = clients.find(c => c.id === clientId);
        const rateChanged = existingClient && existingClient.hourRate !== clientData.hourRate;

        await setDoc(doc(db, "users", user.uid, "clients", clientId), clientData, { merge: true });

        if (rateChanged) {
          const clientJobs = jobs.filter(j => j.clientId === clientId);
          for (const job of clientJobs) {
            await updateDoc(doc(db, "users", user.uid, "jobs", job.id), { hourlyRate: clientData.hourRate });
          }
        }
      } catch (error) {
        console.error("Edit client error:", error);
      }
    }
  }, [user, isOnline, clients, jobs]);

  const editJob = useCallback(async (jobId, jobData) => {
    if (user) {
      if (!isOnline) {
        await addOfflineAction({ type: 'editJob', jobId, job: jobData });
        return;
      }
      try {
        await updateDoc(doc(db, "users", user.uid, "jobs", jobId), {
          name: jobData.name,
          hourlyRate: jobData.rate,
          clientId: jobData.clientId
        });
      } catch (error) {
        console.error("Edit job error:", error);
      }
    }
  }, [user, isOnline]);

  const deleteClient = useCallback(async (clientId) => {
    if (user) {
      if (!isOnline) {
        await addOfflineAction({ type: 'deleteClient', clientId });
        return;
      }
      try {
        await deleteDoc(doc(db, "users", user.uid, "clients", clientId));
      } catch (error) {
        console.error("Delete client error:", error);
      }
    }
  }, [user, isOnline]);

  const archiveClient = useCallback(async (clientId, isArchived) => {
    if (user) {
      try {
        await updateDoc(doc(db, "users", user.uid, "clients", clientId), { isArchived });
      } catch (error) {
        console.error("Archive client error:", error);
      }
    }
  }, [user]);

  const archiveJob = useCallback(async (jobId, isArchived) => {
    if (user) {
      try {
        await updateDoc(doc(db, "users", user.uid, "jobs", jobId), { isArchived });
      } catch (error) {
        console.error("Archive job error:", error);
      }
    }
  }, [user]);

  const saveInvoice = useCallback(async invoiceData => {
    if (user) {
      if (!isOnline) {
        await addOfflineAction({ type: 'saveInvoice', invoiceData });
        return;
      }
      try {
        if (invoiceData.id) {
          const { id, ...data } = invoiceData;
          await setDoc(doc(db, "users", user.uid, "invoices", id), data, { merge: true });
        } else {
          await addDoc(collection(db, "users", user.uid, "invoices"), invoiceData);
        }
      } catch (error) {
        console.error("Save invoice error:", error);
      }
    }
  }, [user, isOnline]);

  const updateSettings = useCallback(async settingsData => {
    if (user) {
      if (!isOnline) {
        await addOfflineAction({ type: 'updateSettings', settings: settingsData });
        setSettings(settingsData);
        return;
      }
      try {
        await setDoc(doc(db, "users", user.uid, "settings", "userSettings"), settingsData, { merge: true });
      } catch (error) {
        console.error("Update settings error:", error);
      }
    }
  }, [user, isOnline]);

  const deleteSession = useCallback(async (sessionId) => {
    if (user) {
      if (!isOnline) {
        await addOfflineAction({ type: 'deleteSession', sessionId });
        return;
      }
      try {
        await deleteDoc(doc(db, "users", user.uid, "sessions", sessionId));
      } catch (error) {
        console.error("Delete session error:", error);
      }
    }
  }, [user, isOnline]);

  const deleteDayItem = useCallback(async (itemId) => {
    if (user) {
      if (!isOnline) {
        await addOfflineAction({ type: 'deleteDayItem', itemId });
        return;
      }
      try {
        await deleteDoc(doc(db, "users", user.uid, "dayItems", itemId));
      } catch (error) {
        console.error("Delete day item error:", error);
      }
    }
  }, [user, isOnline]);

  const deleteInvoice = useCallback(async (invoiceId) => {
    console.log("Delete invoice called with:", invoiceId, "User:", user?.uid);
    if (!invoiceId) {
      console.error("Invalid invoiceId:", invoiceId);
      return;
    }
    if (typeof invoiceId !== 'string') {
      console.error("Invalid invoiceId type:", typeof invoiceId, invoiceId);
      return;
    }

    if (user) {
      if (!isOnline) {
        await addOfflineAction({ type: 'deleteInvoice', invoiceId });
        return;
      }
      try {
        const docRef = doc(db, "users", user.uid, "invoices", invoiceId);
        console.log("Deleting doc ref:", docRef.path);
        await deleteDoc(docRef);
      } catch (error) {
        console.error("Delete invoice error:", error);
      }
    }
  }, [user, isOnline]);

  const deleteJob = useCallback(async (jobId) => {
    if (user) {
      if (!isOnline) {
        await addOfflineAction({ type: 'deleteJob', jobId });
        return;
      }
      try {
        await deleteDoc(doc(db, "users", user.uid, "jobs", jobId));
      } catch (error) {
        console.error("Delete job error:", error);
      }
    }
  }, [user, isOnline]);

  const updateInvoiceStatus = useCallback(async (invoiceId, status) => {
    if (user) {
      try {
        await updateDoc(doc(db, "users", user.uid, "invoices", invoiceId), { status });
      } catch (error) {
        console.error("Update invoice status error:", error);
      }
    }
  }, [user]);

  return (
    <div className="min-h-screen app-bg-gradient">
      {!isOnline && (
        <div className="bg-yellow-200 text-yellow-800 text-center p-2 mb-2">
          Offline: changes will be synced when connection is restored.
        </div>
      )}

      {/* If absolutely not logged in, we only allow access to landing page, or they hit auth view. If they hit / we show landing page, if they hit /app we show auth view */}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/cookies" element={<CookiesPage />} />
        <Route path="/accessibility" element={<AccessibilityPage />} />

        {/* Everything else requires login */}
        <Route path="*" element={
          !user ? (
            <AuthView
              handleLogin={handleLogin}
              handleSignUp={handleSignUp}
              handleGoogleLogin={handleGoogleLogin}
              authError={authError}
              handlePasswordReset={handlePasswordReset}
              email={authEmail}
              setEmail={setAuthEmail}
              onSignUpSuccess={() => setPendingSignUp(true)}
            />
          ) : isLoadingPro && user.email !== 'martin@cozens.me.uk' ? (
            <div className="flex h-screen items-center justify-center bg-slate-100">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-700 mx-auto mb-4"></div>
                <p className="text-slate-600 font-medium">Loading your account...</p>
              </div>
            </div>
          ) : (!isPro && (!user.email || user.email.toLowerCase() !== 'martin@cozens.me.uk')) ? (
            <Layout user={user} isPro={isPro} handleLogout={handleLogout}>
              <Paywall
                db={db}
                user={user}
                onSuccess={() => setIsPro(true)}
              />
            </Layout>
          ) : (
            <Layout user={user} isPro={isPro} handleLogout={handleLogout}>
              <Routes>
                <Route path="/app" element={<Navigate to="/dashboard" />} />
                <Route path="/dashboard" element={
                  <DashboardPage
                    jobs={jobs}
                    clients={clients}
                    sessions={sessions}
                    handleManualEntry={handleManualEntry}
                    handleAddDayItem={handleAddDayItem}
                    invoices={savedInvoices}
                    setActiveView={view => navigate(`/${view}`)}
                  />
                } />
                <Route path="/jobs" element={
                  <JobsPage
                    clients={clients}
                    jobs={jobsWithSessions}
                    startTimer={startTimer}
                    stopTimer={stopTimer}
                    handleManualEntry={handleManualEntry}
                    updateSession={updateSession}
                    sessions={sessions}
                    handleAddJob={handleAddJob}
                    editJob={editJob}
                    deleteSession={deleteSession}
                    deleteJob={deleteJob}
                    archiveJob={archiveJob}
                    dayItems={dayItems}
                    deleteDayItem={deleteDayItem}
                    setActiveView={view => navigate(`/${view}`)}
                  />
                } />
                <Route path="/invoices" element={
                  <InvoicesPage
                    jobs={jobsWithSessions}
                    clients={clients}
                    savedInvoices={savedInvoices}
                    sessions={sessions}
                    dayItems={dayItems}
                    saveInvoice={saveInvoice}
                    settings={settings}
                    deleteInvoice={deleteInvoice}
                    updateInvoiceStatus={updateInvoiceStatus}
                    setActiveView={view => navigate(`/${view}`)}
                  />
                } />
                <Route path="/clients" element={
                  <ClientsPage
                    clients={clients}
                    addClient={addClient}
                    editClient={editClient}
                    savedInvoices={savedInvoices}
                    deleteClient={deleteClient}
                    archiveClient={archiveClient}
                    setActiveView={view => navigate(`/${view}`)}
                  />
                } />
                <Route path="/reports" element={
                  <ReportsPage
                    jobs={jobs}
                    clients={clients}
                    sessions={sessions}
                    startDate={startDate}
                    endDate={endDate}
                    setStartDate={setStartDate}
                    setEndDate={setEndDate}
                    selectedClientId={selectedClientId}
                    setSelectedClientId={setSelectedClientId}
                    invoices={savedInvoices}
                    settings={settings}
                    generateReport={() => window.print()}
                    setActiveView={view => navigate(`/${view}`)}
                  />
                } />
                <Route path="/settings" element={
                  <SettingsView settings={settings} updateSettings={updateSettings} navigate={navigate} />
                } />
                <Route path="/help" element={<HelpPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/cookies" element={<CookiesPage />} />
                <Route path="/accessibility" element={<AccessibilityPage />} />

                {/* Admin Route */}
                {user.email && user.email.toLowerCase() === 'martin@cozens.me.uk' && (
                  <Route path="/admin" element={<AdminPage d={db} navigate={navigate} />} />
                )}

              </Routes>
            </Layout>
          )
        } />
      </Routes>

      {/* Statutory Cookie & Consent Banner (Part I Compliance) */}
      <CookieConsent />
    </div>
  );
};

export default App;