import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Database,
  Edit3,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/catalogue';
import {
  AdminProfile,
  api,
  ApiActivityLog,
  ApiCategory,
  ApiContactMessage,
  ApiCustomerEnquiry,
  ApiDashboardOverview,
  ApiError,
  ApiProduct,
  ContactStatus,
  EnquiryStatus,
  HealthResponse,
} from '../lib/api';
import { AdminProductModal } from '../components/admin/AdminProductModal';

interface AdminPageProps {
  onBackToSite: () => void;
  onCatalogueChanged: () => Promise<void>;
}

type AdminTab = 'overview' | 'enquiries' | 'products' | 'contacts' | 'activity';

const ENQUIRY_STATUSES: EnquiryStatus[] = ['new', 'pending', 'contacted', 'quoted', 'closed', 'spam'];
const CONTACT_STATUSES: ContactStatus[] = ['new', 'read', 'replied', 'archived'];

export function AdminPage({ onBackToSite, onCatalogueChanged }: AdminPageProps) {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [admin, setAdmin] = useState<AdminProfile | null>(null);

  // Login form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<ApiDashboardOverview | null>(null);
  const [enquiries, setEnquiries] = useState<ApiCustomerEnquiry[]>([]);
  const [enquiryFilter, setEnquiryFilter] = useState<'all' | EnquiryStatus>('all');
  const [enquirySearch, setEnquirySearch] = useState('');
  const [selectedEnquiry, setSelectedEnquiry] = useState<ApiCustomerEnquiry | null>(null);
  const [enquiryEditStatus, setEnquiryEditStatus] = useState<EnquiryStatus>('new');
  const [enquiryEditNotes, setEnquiryEditNotes] = useState('');
  const [savingEnquiry, setSavingEnquiry] = useState(false);

  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [productTypeFilter, setProductTypeFilter] = useState<string>('all');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ApiProduct | null>(null);

  const [contacts, setContacts] = useState<ApiContactMessage[]>([]);
  const [contactFilter, setContactFilter] = useState<'all' | ContactStatus>('all');
  const [contactSearch, setContactSearch] = useState('');
  const [selectedContact, setSelectedContact] = useState<ApiContactMessage | null>(null);
  const [contactEditStatus, setContactEditStatus] = useState<ContactStatus>('new');
  const [contactEditNotes, setContactEditNotes] = useState('');
  const [savingContact, setSavingContact] = useState(false);

  const [activityLogs, setActivityLogs] = useState<ApiActivityLog[]>([]);
  const [dataError, setDataError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadHealthAndSession = useCallback(async () => {
    setCheckingSession(true);
    try {
      const h = await api.health();
      setHealth(h);
    } catch {
      setHealth(null);
    }

    try {
      const me = await api.me();
      setAdmin(me.admin);
    } catch {
      setAdmin(null);
    } finally {
      setCheckingSession(false);
    }
  }, []);

  useEffect(() => {
    void loadHealthAndSession();
  }, [loadHealthAndSession]);

  const loadWorkspaceData = useCallback(async () => {
    if (!admin) return;
    setRefreshing(true);
    setDataError(null);
    try {
      const [dashRes, enqRes, prodRes, catRes, contactRes, actRes] = await Promise.all([
        api.getDashboard(),
        api.listEnquiries({ status: enquiryFilter, search: enquirySearch }),
        api.listAdminProducts(),
        api.listCategories(),
        api.listContacts({ status: contactFilter, search: contactSearch }),
        api.getActivityLogs(60),
      ]);
      setOverview(dashRes.overview);
      setEnquiries(enqRes.enquiries);
      setProducts(prodRes.products);
      setCategories(catRes.categories);
      setContacts(contactRes.messages);
      setActivityLogs(actRes.logs);
    } catch (err) {
      setDataError(err instanceof ApiError ? err.message : 'Failed to load admin workspace.');
    } finally {
      setRefreshing(false);
    }
  }, [admin, enquiryFilter, enquirySearch, contactFilter, contactSearch]);

  useEffect(() => {
    if (admin) {
      void loadWorkspaceData();
    }
  }, [admin, loadWorkspaceData]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      const res = await api.login(email.trim(), password);
      setAdmin(res.admin);
      setPassword('');
    } catch (err) {
      setLoginError(err instanceof ApiError ? err.message : 'Admin login failed.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } finally {
      setAdmin(null);
      setOverview(null);
      setSelectedEnquiry(null);
      setSelectedContact(null);
    }
  };

  const handleSelectEnquiry = (enq: ApiCustomerEnquiry) => {
    setSelectedEnquiry(enq);
    setEnquiryEditStatus(enq.status);
    setEnquiryEditNotes(enq.adminNotes || '');
  };

  const handleSaveEnquiryStatus = async () => {
    if (!selectedEnquiry) return;
    setSavingEnquiry(true);
    try {
      const res = await api.updateEnquiryStatus(
        selectedEnquiry.id,
        enquiryEditStatus,
        enquiryEditNotes,
      );
      setSelectedEnquiry(res.enquiry);
      await loadWorkspaceData();
    } catch (err) {
      setDataError(err instanceof ApiError ? err.message : 'Failed to update enquiry status.');
    } finally {
      setSavingEnquiry(false);
    }
  };

  const handleSelectContact = (msg: ApiContactMessage) => {
    setSelectedContact(msg);
    setContactEditStatus(msg.status);
    setContactEditNotes(msg.adminNotes || '');
  };

  const handleSaveContactStatus = async () => {
    if (!selectedContact) return;
    setSavingContact(true);
    try {
      const res = await api.updateContactStatus(
        selectedContact.id,
        contactEditStatus,
        contactEditNotes,
      );
      setSelectedContact(res.contact);
      await loadWorkspaceData();
    } catch (err) {
      setDataError(err instanceof ApiError ? err.message : 'Failed to update contact message.');
    } finally {
      setSavingContact(false);
    }
  };

  const handleDeleteProduct = async (prod: ApiProduct) => {
    if (!window.confirm(`Delete "${prod.code ? `${prod.code} - ` : ''}${prod.name}"?`)) return;
    try {
      await api.deleteProduct(prod.id);
      await loadWorkspaceData();
      await onCatalogueChanged();
    } catch (err) {
      setDataError(err instanceof ApiError ? err.message : 'Could not delete product.');
    }
  };

  const filteredProducts = products.filter((p) => {
    if (productTypeFilter !== 'all' && p.productType !== productTypeFilter) return false;
    const q = productSearch.trim().toLowerCase();
    if (q && !p.name.toLowerCase().includes(q) && !(p.code || '').toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  // 1. Checking session screen
  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050507] text-zinc-200">
        <div className="flex items-center gap-3 rounded-2xl border border-[#D4AF37]/30 bg-[#0b0c10] px-6 py-4">
          <Loader2 className="h-5 w-5 animate-spin text-[#D4AF37]" />
          <span className="text-sm font-medium">Verifying Rathore Surgical Admin Session...</span>
        </div>
      </div>
    );
  }

  // 2. Admin Login View (when unauthenticated)
  if (!admin) {
    return (
      <div className="bg-luxury-grid flex min-h-screen flex-col items-center justify-center bg-[#050507] px-4 py-12 text-white">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-[#0b0c10] px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:border-[#D4AF37]/50 hover:text-[#F3D578]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to 3D Website</span>
            </button>
            <span className="font-mono-tech text-[11px] font-semibold text-[#D4AF37] uppercase">
              Protected Portal
            </span>
          </div>

          {/* Truthful Database Connection Banner */}
          {health && !health.database.connected && (
            <div className="rounded-2xl border border-amber-500/40 bg-amber-950/35 p-4 text-xs leading-relaxed text-amber-100">
              <div className="flex items-center gap-2 font-bold text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Supabase Database Not Connected</span>
              </div>
              <p className="mt-1.5 text-amber-200/90">{health.database.message}</p>
              <p className="mt-1.5 text-[11px] text-amber-200/75">
                Configure <code className="text-white">SUPABASE_URL</code>,{' '}
                <code className="text-white">SUPABASE_SERVICE_ROLE_KEY</code>, and{' '}
                <code className="text-white">JWT_SECRET</code> in <code className="text-white">.env</code>,
                run the SQL migrations in <code className="text-white">supabase/migrations/</code>,
                and run <code className="text-white">npm run seed:db</code>.
              </p>
            </div>
          )}

          {!health && (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-950/35 p-4 text-xs text-rose-200">
              <div className="flex items-center gap-2 font-bold text-rose-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Backend API Server Offline</span>
              </div>
              <p className="mt-1">
                Start the Express backend with <code className="text-white">npm run dev:api</code>{' '}
                (port 4000).
              </p>
            </div>
          )}

          <div className="rounded-3xl border border-[#D4AF37]/35 bg-[#0b0c10] p-7 shadow-2xl">
            <div className="flex items-center gap-3 border-b border-zinc-800 pb-5">
              <div className="flex h-12 w-20 items-center justify-center rounded-xl bg-white p-1.5 ring-1 ring-[#D4AF37]/50">
                <img
                  src={COMPANY_INFO.assets.logo}
                  alt="Rathore Surgical"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <h1 className="font-display bg-silver-sheen text-xl font-bold">
                  {COMPANY_INFO.brandName}
                </h1>
                <p className="text-xs font-medium text-[#D4AF37]">Admin Operations Console</p>
              </div>
            </div>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@rathoresurgical.local"
                  className="min-h-[44px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3.5 py-2.5 text-base text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="min-h-[44px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3.5 py-2.5 text-base text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none sm:text-sm"
                />
              </div>

              {loginError && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 p-3 text-xs text-rose-200">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="btn-gold-metallic inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition disabled:opacity-60"
              >
                {loginLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
                <span>{loginLoading ? 'Signing In...' : 'Sign In to Admin Portal'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // 3. Authenticated Admin Workspace
  const TABS: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard; badge?: number }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'enquiries', label: 'Enquiries', icon: ClipboardList, badge: overview?.newEnquiries },
    { id: 'products', label: 'Products', icon: Package, badge: overview?.totalProducts },
    { id: 'contacts', label: 'Messages', icon: Mail, badge: overview?.newContacts },
    { id: 'activity', label: 'Activity Logs', icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-[#050507] text-zinc-100">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-[#D4AF37]/25 bg-[#08090d]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-16 items-center justify-center rounded-lg bg-white p-1 ring-1 ring-[#D4AF37]/45">
              <img
                src={COMPANY_INFO.assets.logo}
                alt="Rathore Surgical"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <div className="font-display text-sm font-bold tracking-wider text-white sm:text-base">
                {COMPANY_INFO.brandName} · ADMIN
              </div>
              <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span>{admin.email}</span>
                {health?.database.connected && (
                  <span className="hidden items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-300 sm:inline-flex">
                    <Database className="h-3 w-3" /> Supabase Live
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadWorkspaceData()}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-[#0d0e14] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-[#D4AF37]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin text-[#D4AF37]' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-[#0d0e14] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-[#D4AF37]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">3D Storefront</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-500/10 px-3.5 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto border-t border-zinc-800/80 px-4 py-2.5 sm:px-6 lg:px-8">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? 'btn-gold-metallic'
                    : 'border border-zinc-800 bg-[#0b0c10] text-zinc-300 hover:border-[#D4AF37]/50'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-black/20 text-black' : 'bg-[#D4AF37]/20 text-[#F3D578]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {dataError && (
          <div className="mb-6 rounded-2xl border border-rose-500/40 bg-rose-950/50 p-4 text-xs text-rose-200">
            {dataError}
          </div>
        )}

        {/* TAB: OVERVIEW */}
        {activeTab === 'overview' && overview && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {[
                { label: 'Total Enquiries', value: overview.totalEnquiries, accent: 'text-white' },
                { label: 'New Enquiries', value: overview.newEnquiries, accent: 'text-[#F3D578]' },
                { label: 'Pending Enquiries', value: overview.pendingEnquiries, accent: 'text-amber-300' },
                { label: 'Active Products', value: `${overview.activeProducts}/${overview.totalProducts}`, accent: 'text-zinc-200' },
                { label: 'New Messages', value: overview.newContacts, accent: 'text-emerald-300' },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl border border-[#D4AF37]/25 bg-[#0b0c10] p-5 shadow-lg"
                >
                  <div className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                    {kpi.label}
                  </div>
                  <div className={`font-display mt-2 text-3xl font-bold ${kpi.accent}`}>
                    {kpi.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="rounded-3xl border border-zinc-800 bg-[#0b0c10] p-5 lg:col-span-7">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-white">Recent Enquiries</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('enquiries')}
                    className="text-xs font-semibold text-[#F3D578] hover:underline"
                  >
                    View All
                  </button>
                </div>
                {overview.recentEnquiries.length === 0 ? (
                  <p className="py-6 text-center text-xs text-zinc-500">
                    No customer enquiries submitted yet.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {overview.recentEnquiries.map((enq) => (
                      <button
                        key={enq.id}
                        type="button"
                        onClick={() => {
                          handleSelectEnquiry(enq);
                          setActiveTab('enquiries');
                        }}
                        className="flex w-full items-center justify-between rounded-2xl border border-zinc-800 bg-[#07080c] p-3.5 text-left transition hover:border-[#D4AF37]/50"
                      >
                        <div>
                          <div className="text-xs font-bold text-white">
                            <span className="font-mono-tech mr-2 text-[#F3D578]">
                              {enq.referenceCode}
                            </span>
                            {enq.customerName}
                          </div>
                          <div className="mt-0.5 text-[11px] text-zinc-400">
                            {enq.phone} · {enq.totalItems} item(s) / qty {enq.totalQuantity}
                          </div>
                        </div>
                        <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-2.5 py-1 text-[10px] font-bold text-[#F3D578] uppercase">
                          {enq.status}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-3xl border border-zinc-800 bg-[#0b0c10] p-5 lg:col-span-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-white">Recent Activity</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('activity')}
                    className="text-xs font-semibold text-[#F3D578] hover:underline"
                  >
                    Full Log
                  </button>
                </div>
                <div className="space-y-2.5">
                  {overview.recentActivity.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-xl border border-zinc-800/80 bg-[#07080c] p-3 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tech font-bold text-[#F3D578]">{log.action}</span>
                        <span className="text-[10px] text-zinc-500">
                          {new Date(log.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-zinc-400">
                        {log.actorEmail || 'Public Visitor'} · {log.entityType}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: ENQUIRIES */}
        {activeTab === 'enquiries' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-[#0b0c10] p-4">
                <div className="relative w-full min-w-0 flex-1 sm:min-w-[180px]">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="search"
                    value={enquirySearch}
                    onChange={(e) => setEnquirySearch(e.target.value)}
                    placeholder="Search name, phone, reference..."
                    className="min-h-[42px] w-full rounded-full border border-zinc-700 bg-[#060609] py-2 pr-4 pl-9 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                  />
                </div>
                <select
                  aria-label="Filter enquiry status"
                  value={enquiryFilter}
                  onChange={(e) => setEnquiryFilter(e.target.value as 'all' | EnquiryStatus)}
                  className="min-h-[42px] w-full rounded-full border border-zinc-700 bg-[#060609] px-3.5 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:w-auto sm:text-xs"
                >
                  <option value="all">All Statuses</option>
                  {ENQUIRY_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2.5">
                {enquiries.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-zinc-700 bg-[#0b0c10] p-10 text-center text-xs text-zinc-400">
                    No customer enquiries match your current filter.
                  </div>
                ) : (
                  enquiries.map((enq) => {
                    const selected = selectedEnquiry?.id === enq.id;
                    return (
                      <button
                        key={enq.id}
                        type="button"
                        onClick={() => handleSelectEnquiry(enq)}
                        className={`w-full rounded-2xl border p-4 text-left transition ${
                          selected
                            ? 'border-[#D4AF37] bg-[#13151e]'
                            : 'border-zinc-800 bg-[#0b0c10] hover:border-[#D4AF37]/45'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono-tech mr-2 text-xs font-bold text-[#F3D578]">
                              {enq.referenceCode}
                            </span>
                            <span className="font-display text-sm font-bold text-white">
                              {enq.customerName}
                            </span>
                          </div>
                          <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#F3D578] uppercase">
                            {enq.status}
                          </span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-400">
                          <span>Phone: {enq.phone}</span>
                          {enq.organization && <span>Org: {enq.organization}</span>}
                          <span>
                            {enq.totalItems} product(s) · Total Qty {enq.totalQuantity}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Enquiry Detail Panel */}
            <div className="lg:col-span-5">
              {selectedEnquiry ? (
                <div className="sticky top-32 rounded-3xl border border-[#D4AF37]/30 bg-[#0b0c10] p-6 shadow-xl">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                    <div>
                      <div className="font-mono-tech text-xs font-bold text-[#F3D578]">
                        {selectedEnquiry.referenceCode}
                      </div>
                      <h3 className="font-display text-lg font-bold text-white">
                        {selectedEnquiry.customerName}
                      </h3>
                    </div>
                    <span className="text-[11px] text-zinc-400">
                      {new Date(selectedEnquiry.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <dl className="mt-4 space-y-2 text-xs">
                    <div className="flex justify-between gap-3">
                      <dt className="shrink-0 text-zinc-400">Phone</dt>
                      <dd className="font-mono-tech text-right font-semibold text-white">
                        {selectedEnquiry.phone}
                      </dd>
                    </div>
                    {selectedEnquiry.email && (
                      <div className="flex justify-between gap-3">
                        <dt className="shrink-0 text-zinc-400">Email</dt>
                        <dd className="text-right break-all text-white">{selectedEnquiry.email}</dd>
                      </div>
                    )}
                    {selectedEnquiry.organization && (
                      <div className="flex justify-between gap-3">
                        <dt className="shrink-0 text-zinc-400">Organization</dt>
                        <dd className="text-right break-words text-white">{selectedEnquiry.organization}</dd>
                      </div>
                    )}
                    {selectedEnquiry.city && (
                      <div className="flex justify-between gap-3">
                        <dt className="shrink-0 text-zinc-400">City</dt>
                        <dd className="text-right break-words text-white">{selectedEnquiry.city}</dd>
                      </div>
                    )}
                  </dl>

                  {selectedEnquiry.message && (
                    <div className="mt-4 rounded-xl border border-zinc-800 bg-[#07080c] p-3 text-xs text-zinc-300">
                      <div className="mb-1 text-[10px] font-semibold text-zinc-400 uppercase">
                        Customer Notes
                      </div>
                      {selectedEnquiry.message}
                    </div>
                  )}

                  <div className="mt-4">
                    <div className="mb-2 text-[11px] font-semibold text-zinc-400 uppercase">
                      Requested Instruments ({selectedEnquiry.items.length})
                    </div>
                    <div className="max-h-48 space-y-1.5 overflow-y-auto">
                      {selectedEnquiry.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between rounded-xl border border-zinc-800 bg-[#07080c] px-3 py-2 text-xs"
                        >
                          <div>
                            <div className="font-semibold text-white">
                              {item.productCode && (
                                <span className="font-mono-tech mr-1.5 text-[#F3D578]">
                                  {item.productCode}
                                </span>
                              )}
                              {item.productName}
                            </div>
                            <div className="text-[10px] text-zinc-400">{item.specification}</div>
                          </div>
                          <span className="font-mono-tech rounded-lg bg-[#D4AF37]/15 px-2 py-0.5 font-bold text-[#F3D578]">
                            ×{item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-zinc-800 pt-4 text-xs">
                    <div>
                      <label className="mb-1 block font-semibold text-zinc-400">
                        Update Status
                      </label>
                      <select
                        value={enquiryEditStatus}
                        onChange={(e) => setEnquiryEditStatus(e.target.value as EnquiryStatus)}
                        className="min-h-[44px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                      >
                        {ENQUIRY_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold text-zinc-400">Admin Notes</label>
                      <textarea
                        rows={2}
                        value={enquiryEditNotes}
                        onChange={(e) => setEnquiryEditNotes(e.target.value)}
                        placeholder="Internal follow-up notes..."
                        className="w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={savingEnquiry}
                      onClick={() => void handleSaveEnquiryStatus()}
                      className="btn-gold-metallic inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-bold disabled:opacity-60"
                    >
                      {savingEnquiry ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" />
                      )}
                      <span>Save Enquiry Update</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl border border-dashed border-zinc-700 bg-[#0b0c10] p-10 text-center text-xs text-zinc-400">
                  Select an enquiry on the left to inspect requested instruments and update its
                  status.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: PRODUCTS */}
        {activeTab === 'products' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-[#0b0c10] p-4">
              <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
                <div className="relative w-full sm:w-auto">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="search"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search code or name..."
                    className="min-h-[42px] w-full rounded-full border border-zinc-700 bg-[#060609] py-2 pr-4 pl-9 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:w-auto sm:text-xs"
                  />
                </div>
                <select
                  aria-label="Filter product type"
                  value={productTypeFilter}
                  onChange={(e) => setProductTypeFilter(e.target.value)}
                  className="min-h-[42px] w-full rounded-full border border-zinc-700 bg-[#060609] px-3.5 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:w-auto sm:text-xs"
                >
                  <option value="all">All Types ({products.length})</option>
                  <option value="primary">Primary Range</option>
                  <option value="three_mm_insert">3 mm Inserts</option>
                  <option value="scissors_graspers_tip">Scissors &amp; Graspers</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setProductModalOpen(true);
                }}
                className="btn-gold-metallic inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold sm:w-auto"
              >
                <Plus className="h-4 w-4" />
                <span>Add Product</span>
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-[#0b0c10] p-4"
                >
                  <div className="flex gap-3">
                    <img
                      src={prod.imageUrl}
                      alt={prod.name}
                      className="h-20 w-20 shrink-0 rounded-xl bg-white object-contain p-1"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-xs font-bold text-[#F3D578]">
                          {prod.code || prod.productType}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            prod.isActive
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-zinc-800 text-zinc-400'
                          }`}
                        >
                          {prod.isActive ? 'Active' : 'Hidden'}
                        </span>
                      </div>
                      <h3 className="font-display mt-0.5 truncate text-sm font-bold text-white">
                        {prod.name}
                      </h3>
                      <div className="font-mono-tech mt-1 text-[11px] text-zinc-400">
                        {prod.size} · {prod.length} · Pg {prod.cataloguePage}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex justify-end gap-2 border-t border-zinc-800 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProduct(prod);
                        setProductModalOpen(true);
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-zinc-700 bg-[#07080c] px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-[#D4AF37]"
                    >
                      <Edit3 className="h-3.5 w-3.5 text-[#D4AF37]" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteProduct(prod)}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-950/30 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-950/60"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: CONTACTS */}
        {activeTab === 'contacts' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-[#0b0c10] p-4">
                <div className="relative w-full min-w-0 flex-1 sm:min-w-[180px]">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="search"
                    value={contactSearch}
                    onChange={(e) => setContactSearch(e.target.value)}
                    placeholder="Search sender, phone, subject..."
                    className="min-h-[42px] w-full rounded-full border border-zinc-700 bg-[#060609] py-2 pr-4 pl-9 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                  />
                </div>
                <select
                  aria-label="Filter contact status"
                  value={contactFilter}
                  onChange={(e) => setContactFilter(e.target.value as 'all' | ContactStatus)}
                  className="min-h-[42px] w-full rounded-full border border-zinc-700 bg-[#060609] px-3.5 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:w-auto sm:text-xs"
                >
                  <option value="all">All Messages</option>
                  {CONTACT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2.5">
                {contacts.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-zinc-700 bg-[#0b0c10] p-10 text-center text-xs text-zinc-400">
                    No contact messages found.
                  </div>
                ) : (
                  contacts.map((msg) => (
                    <button
                      key={msg.id}
                      type="button"
                      onClick={() => handleSelectContact(msg)}
                      className={`w-full rounded-2xl border p-4 text-left transition ${
                        selectedContact?.id === msg.id
                          ? 'border-[#D4AF37] bg-[#13151e]'
                          : 'border-zinc-800 bg-[#0b0c10] hover:border-[#D4AF37]/45'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="font-mono-tech mr-2 text-xs font-bold text-[#F3D578]">
                            {msg.referenceCode}
                          </span>
                          <span className="font-display text-sm font-bold text-white">
                            {msg.name}
                          </span>
                        </div>
                        <span className="rounded-full border border-zinc-700 bg-[#07080c] px-2.5 py-0.5 text-[10px] font-semibold text-zinc-300 uppercase">
                          {msg.status}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-zinc-400">{msg.message}</p>
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              {selectedContact ? (
                <div className="rounded-3xl border border-[#D4AF37]/30 bg-[#0b0c10] p-6">
                  <div className="font-mono-tech text-xs font-bold text-[#F3D578]">
                    {selectedContact.referenceCode}
                  </div>
                  <h3 className="font-display mt-1 text-lg font-bold text-white">
                    {selectedContact.name}
                  </h3>
                  <div className="mt-1 text-xs text-zinc-400">
                    {selectedContact.phone}
                    {selectedContact.email ? ` · ${selectedContact.email}` : ''}
                  </div>
                  {selectedContact.subject && (
                    <div className="mt-3 text-xs font-semibold text-[#F3D578]">
                      Subject: {selectedContact.subject}
                    </div>
                  )}
                  <div className="mt-3 rounded-xl border border-zinc-800 bg-[#07080c] p-3 text-xs leading-relaxed text-zinc-200">
                    {selectedContact.message}
                  </div>

                  <div className="mt-5 space-y-3 border-t border-zinc-800 pt-4 text-xs">
                    <select
                      value={contactEditStatus}
                      onChange={(e) => setContactEditStatus(e.target.value as ContactStatus)}
                      className="min-h-[44px] w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                    >
                      {CONTACT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.toUpperCase()}
                        </option>
                      ))}
                    </select>
                    <textarea
                      rows={2}
                      value={contactEditNotes}
                      onChange={(e) => setContactEditNotes(e.target.value)}
                      placeholder="Internal reply notes..."
                      className="w-full rounded-xl border border-zinc-700 bg-[#060609] px-3 py-2 text-base text-white focus:border-[#D4AF37] focus:outline-none sm:text-xs"
                    />
                    <button
                      type="button"
                      disabled={savingContact}
                      onClick={() => void handleSaveContactStatus()}
                      className="btn-gold-metallic inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-bold"
                    >
                      {savingContact && <Loader2 className="h-4 w-4 animate-spin" />}
                      <span>Update Message Status</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl border border-dashed border-zinc-700 bg-[#0b0c10] p-10 text-center text-xs text-zinc-400">
                  Select a contact message on the left to view full details and update status.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: ACTIVITY LOGS */}
        {activeTab === 'activity' && (
          <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-[#0b0c10]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-800 bg-[#060609] text-[11px] font-semibold tracking-wider text-[#F3D578] uppercase">
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Actor</th>
                    <th className="px-4 py-3">Entity</th>
                    <th className="px-4 py-3">Metadata</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {activityLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#13151e]">
                      <td className="px-4 py-3 text-zinc-400">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="font-mono-tech px-4 py-3 font-bold text-[#F3D578]">
                        {log.action}
                      </td>
                      <td className="px-4 py-3 text-zinc-200">{log.actorEmail || 'Public'}</td>
                      <td className="font-mono-tech px-4 py-3 text-zinc-400">{log.entityType}</td>
                      <td className="font-mono-tech px-4 py-3 text-[11px] text-zinc-400">
                        {JSON.stringify(log.metadata)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <AdminProductModal
        key={editingProduct?.id || (productModalOpen ? 'new' : 'closed')}
        open={productModalOpen}
        categories={categories}
        editingProduct={editingProduct}
        onClose={() => setProductModalOpen(false)}
        onSaved={async () => {
          await loadWorkspaceData();
          await onCatalogueChanged();
        }}
      />
    </div>
  );
}
