import React, { useState, useMemo } from 'react';
import {
  Users,
  FileText,
  BarChart3,
  CheckCircle,
  AlertCircle,
  Calendar,
  ChevronRight,
  LogOut,
  Upload,
  Plus,
  Search,
  ArrowLeft,
  XCircle,
  Clock,
  ShieldCheck,
  Edit3,
  Trash2,
  MessageSquare,
  Download,
  User as UserIcon,
  MapPin,
  Mail,
  Phone,
  ArrowUpRight,
  Save,
  Loader2,
  X,
  TrendingUp,
  PieChart,
  Award,
  Menu,
} from 'lucide-react';

// --- Types & Mock Data ---

type Role = 'admin' | 'educator';
type Status = 'planned' | 'submitted' | 'requires_correction' | 'verified' | 'cancelled';
type ActivityType = 'Seminar' | 'Workshop' | 'Webinar' | 'Outreach' | 'Lecture';
type ViewState = 'dashboard' | 'create' | 'review' | 'reports' | 'federation' | 'profile';

interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  federationId?: string;
  federationName?: string;
  phone?: string;
  joinedDate?: string;
}

interface Activity {
  id: string;
  title: string;
  federationId: string;
  federationName: string;
  educatorName: string;
  type: ActivityType;
  date: string;
  participants: number;
  preTestAvg: number | null;
  postTestAvg: number | null;
  status: Status;
  location: string;
  submittedAt?: string;
  adminNotes?: string;
  evidence?: { attendance: boolean; photos: boolean };
}

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

const INITIAL_USERS: User[] = [
  { id: 'u1', name: 'Elvin M.', email: 'elvin.m@judo.az', role: 'educator', federationId: 'f1', federationName: 'Judo Federation', phone: '+994 50 123 45 67', joinedDate: '2023-01-15' },
  { id: 'u2', name: 'Leyla A.', email: 'leyla.a@boxing.az', role: 'educator', federationId: 'f2', federationName: 'Boxing Federation', phone: '+994 55 987 65 43', joinedDate: '2023-03-10' },
  { id: 'a1', name: 'AMADA Admin', email: 'admin@amada.az', role: 'admin', phone: '+994 12 000 00 00' },
];

const INITIAL_ACTIVITIES: Activity[] = [
  { id: 'a1', title: 'Junior Team Anti-Doping Seminar', federationId: 'f1', federationName: 'Judo Federation', educatorName: 'Elvin M.', type: 'Seminar', date: '2025-10-15', participants: 24, preTestAvg: 45, postTestAvg: 82, status: 'verified', location: 'Baku Olympic Complex', evidence: { attendance: true, photos: true } },
  { id: 'a2', title: 'Regional Outreach: Ganja', federationId: 'f1', federationName: 'Judo Federation', educatorName: 'Elvin M.', type: 'Outreach', date: '2025-11-02', participants: 0, preTestAvg: null, postTestAvg: null, status: 'planned', location: 'Ganja City Center' },
  { id: 'a3', title: 'National Team Workshop', federationId: 'f2', federationName: 'Boxing Federation', educatorName: 'Leyla A.', type: 'Workshop', date: '2025-10-20', participants: 15, preTestAvg: 60, postTestAvg: 75, status: 'submitted', submittedAt: '2025-10-21T10:00:00Z', location: 'Boxing Center', evidence: { attendance: true, photos: true } },
  { id: 'a4', title: 'Coaches Education Session', federationId: 'f1', federationName: 'Judo Federation', educatorName: 'Elvin M.', type: 'Seminar', date: '2025-10-25', participants: 10, preTestAvg: 50, postTestAvg: 55, status: 'requires_correction', location: 'Federation HQ', adminNotes: 'Improvement score is unusually low. Please verify the post-test scores uploaded.', evidence: { attendance: true, photos: false } },
];

const FEDERATION_LIST = [
  { id: 'f1', name: 'Judo Federation', educators: 2, compliance: '98%' },
  { id: 'f2', name: 'Boxing Federation', educators: 2, compliance: '95%' },
  { id: 'f3', name: 'Wrestling Federation', educators: 2, compliance: '92%' },
  { id: 'f4', name: 'Gymnastics Federation', educators: 2, compliance: '100%' },
  { id: 'f5', name: 'Swimming Federation', educators: 1, compliance: '88%' },
  { id: 'f6', name: 'Taekwondo Federation', educators: 2, compliance: '96%' },
];

// --- Shared Components ---

const StatusBadge = ({ status }: { status: Status }) => {
  const styles: Record<Status, string> = {
    planned: 'bg-blue-100 text-blue-700 border-blue-200',
    submitted: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    requires_correction: 'bg-red-100 text-red-700 border-red-200',
    verified: 'bg-green-100 text-green-700 border-green-200',
    cancelled: 'bg-gray-100 text-gray-500 border-gray-200',
  };
  const labels: Record<Status, string> = { planned: 'Planned', submitted: 'In Review', requires_correction: 'Correction', verified: 'Verified', cancelled: 'Cancelled' };
  const icons: Record<Status, React.ElementType> = { planned: Clock, submitted: AlertCircle, requires_correction: XCircle, verified: CheckCircle, cancelled: LogOut };
  const Icon = icons[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${styles[status]}`}>
      <Icon className="w-3.5 h-3.5" />
      {labels[status]}
    </span>
  );
};

const KPICard = ({ title, value, subtext, type = 'neutral' }: { title: string; value: string | number; subtext?: string; type?: 'neutral' | 'success' | 'warning' }) => {
  const colors = { neutral: 'text-slate-900', success: 'text-green-600', warning: 'text-yellow-600' };
  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className={`text-3xl font-bold mt-2 ${colors[type]}`}>{value}</p>
      {subtext && <p className="text-xs text-slate-400 mt-1">{subtext}</p>}
    </div>
  );
};

const ToastContainer = ({ toasts, removeToast }: { toasts: Toast[]; removeToast: (id: number) => void }) => (
  <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
    {toasts.map((toast) => (
      <div key={toast.id} className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg text-white text-sm font-medium transition-all ${toast.type === 'success' ? 'bg-green-600' : toast.type === 'error' ? 'bg-red-600' : 'bg-slate-800'}`}>
        {toast.type === 'success' && <CheckCircle size={18} />}
        {toast.type === 'error' && <AlertCircle size={18} />}
        {toast.type === 'info' && <Clock size={18} />}
        <span>{toast.message}</span>
        <button onClick={() => removeToast(toast.id)} className="ml-2 hover:bg-white/20 p-1 rounded"><X size={14} /></button>
      </div>
    ))}
  </div>
);

// --- Admin Analytics ---

function AdminAnalytics() {
  const trendData = [
    { label: 'May', value: 45 }, { label: 'Jun', value: 60 }, { label: 'Jul', value: 30 },
    { label: 'Aug', value: 85 }, { label: 'Sep', value: 55 }, { label: 'Oct', value: 90 },
  ];
  const typeData = [
    { label: 'Seminar', value: 45, color: 'bg-blue-500' },
    { label: 'Workshop', value: 25, color: 'bg-indigo-500' },
    { label: 'Outreach', value: 20, color: 'bg-purple-500' },
    { label: 'Webinar', value: 10, color: 'bg-teal-500' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Activity Trend */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm lg:col-span-2">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-bold text-slate-900 flex items-center gap-2"><TrendingUp size={18} className="text-blue-600" /> Activity Trends</h3>
            <p className="text-xs text-slate-500">Activities conducted over last 6 months</p>
          </div>
          <select className="text-xs border border-slate-200 rounded-md p-1 bg-slate-50">
            <option>Last 6 Months</option>
            <option>Last Year</option>
          </select>
        </div>
        <div className="flex items-end justify-between h-48 gap-2 sm:gap-4 px-2">
          {trendData.map((d) => (
            <div key={d.label} className="w-full flex flex-col items-center gap-2 group">
              <div className="w-full bg-slate-100 rounded-t-lg relative h-full flex items-end overflow-hidden">
                <div className="w-full bg-blue-600 rounded-t-lg transition-all duration-1000 ease-out group-hover:bg-blue-500" style={{ height: `${d.value}%` }} />
              </div>
              <span className="text-xs font-medium text-slate-500">{d.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Distribution */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
        <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-1"><PieChart size={18} className="text-purple-600" /> Distribution</h3>
        <p className="text-xs text-slate-500 mb-6">By activity type</p>
        <div className="flex-1 space-y-5">
          {typeData.map((t) => (
            <div key={t.label}>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-slate-700">{t.label}</span>
                <span className="text-slate-500">{t.value}%</span>
              </div>
              <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-full ${t.color} rounded-full`} style={{ width: `${t.value}%` }} />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">Total Reach</span>
            <span className="font-bold text-slate-900">1,245 Athletes</span>
          </div>
        </div>
      </div>

      {/* Top Federations */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm lg:col-span-3">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-900 flex items-center gap-2"><Award size={18} className="text-yellow-500" /> Top Performing Federations</h3>
          <button className="text-xs text-blue-600 font-medium hover:underline">View All</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {['Judo Federation', 'Gymnastics Federation', 'Boxing Federation'].map((fed, idx) => (
            <div key={idx} className="flex items-center gap-4 p-4 rounded-lg bg-slate-50 border border-slate-100">
              <div className={`h-10 w-10 shrink-0 rounded-full flex items-center justify-center font-bold text-white ${idx === 0 ? 'bg-yellow-400' : idx === 1 ? 'bg-slate-400' : 'bg-orange-400'}`}>#{idx + 1}</div>
              <div className="min-w-0">
                <p className="font-bold text-slate-900 text-sm truncate">{fed}</p>
                <p className="text-xs text-slate-500">{12 - idx * 2} verified activities</p>
              </div>
              <div className="ml-auto text-right"><span className="text-green-600 text-xs font-bold">+15%</span></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// --- Activity Wizard ---

function ActivityWizard({ onCancel, onSubmit, initialData }: { onCancel: () => void; onSubmit: (data: any) => void; initialData: Activity | null }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    title: initialData?.title || '',
    type: (initialData?.type || 'Seminar') as ActivityType,
    date: initialData?.date || '',
    location: initialData?.location || '',
    participants: initialData?.participants?.toString() || '',
    preTestAvg: initialData?.preTestAvg?.toString() ?? '',
    postTestAvg: initialData?.postTestAvg?.toString() ?? '',
    evidence: initialData?.evidence || { attendance: false, photos: false },
  });

  const update = (field: string, value: any) => setForm((f) => ({ ...f, [field]: value }));
  const step1Valid = form.title && form.date && form.location;

  const gain = form.preTestAvg !== '' && form.postTestAvg !== '' && Number(form.preTestAvg) > 0
    ? Math.round(((Number(form.postTestAvg) - Number(form.preTestAvg)) / Number(form.preTestAvg)) * 100)
    : null;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={onCancel} className="text-slate-500 hover:text-blue-600 flex items-center gap-1 text-sm"><ArrowLeft size={16} /> Back</button>
        <h1 className="text-2xl font-bold text-slate-900">{initialData ? 'Edit Activity' : 'Log New Activity'}</h1>
      </div>

      {/* Step indicators */}
      <div className="flex items-center gap-2 text-sm">
        {(['Details', 'Results', 'Evidence'] as const).map((label, i) => {
          const s = i + 1;
          return (
            <React.Fragment key={s}>
              <button onClick={() => setStep(s)} className={`flex items-center gap-2 px-3 py-1.5 rounded-full font-medium transition ${step === s ? 'bg-blue-600 text-white' : step > s ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                {step > s ? <CheckCircle size={14} /> : s} {label}
              </button>
              {s < 3 && <ChevronRight size={14} className="text-slate-300" />}
            </React.Fragment>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-5">
        {step === 1 && (
          <>
            <h2 className="font-semibold text-slate-800">Activity Details</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Title *</label>
                <input value={form.title} onChange={(e) => update('title', e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" placeholder="e.g. Junior Team Anti-Doping Seminar" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Type *</label>
                  <select value={form.type} onChange={(e) => update('type', e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
                    {(['Seminar', 'Workshop', 'Webinar', 'Outreach', 'Lecture'] as ActivityType[]).map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date *</label>
                  <input type="date" value={form.date} onChange={(e) => update('date', e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Location *</label>
                <input value={form.location} onChange={(e) => update('location', e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" placeholder="e.g. Baku Olympic Complex" />
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="font-semibold text-slate-800">Activity Results</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Number of Participants</label>
                <input type="number" value={form.participants} onChange={(e) => update('participants', e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" placeholder="0" min="0" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Pre-Test Average (%)</label>
                  <input type="number" value={form.preTestAvg} onChange={(e) => update('preTestAvg', e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" placeholder="e.g. 45" min="0" max="100" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Post-Test Average (%)</label>
                  <input type="number" value={form.postTestAvg} onChange={(e) => update('postTestAvg', e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" placeholder="e.g. 82" min="0" max="100" />
                </div>
              </div>
              {gain !== null && (
                <div className={`flex items-center gap-2 p-3 rounded-lg text-sm font-medium ${gain >= 0 ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                  <TrendingUp size={16} /> Knowledge gain: <strong>+{gain}%</strong>
                </div>
              )}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="font-semibold text-slate-800">Upload Evidence</h2>
            <p className="text-sm text-slate-500">Attach supporting documents to complete your submission.</p>
            <div className="space-y-3">
              {([{ key: 'attendance', label: 'Attendance Sheet', desc: 'Signed participant list' }, { key: 'photos', label: 'Activity Photos', desc: 'At least 3 photos from the event' }] as const).map((item) => {
                const checked = form.evidence[item.key];
                return (
                  <div key={item.key} onClick={() => update('evidence', { ...form.evidence, [item.key]: !checked })} className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition ${checked ? 'border-green-400 bg-green-50' : 'border-slate-200 hover:border-blue-300 bg-white'}`}>
                    <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${checked ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
                      {checked ? <CheckCircle size={20} /> : <Upload size={20} />}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 text-sm">{item.label}</p>
                      <p className="text-xs text-slate-500">{item.desc}</p>
                    </div>
                    {checked && <span className="ml-auto text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">Attached</span>}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <div className="flex justify-between items-center">
        <button onClick={() => onSubmit({ ...form, step: 1 })} className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 border border-slate-200 px-4 py-2 rounded-lg hover:bg-slate-50 transition">
          <Save size={15} /> Save Draft
        </button>
        <div className="flex gap-3">
          {step > 1 && <button onClick={() => setStep((s) => s - 1)} className="px-4 py-2 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 transition">Back</button>}
          {step < 3 ? (
            <button onClick={() => setStep((s) => s + 1)} disabled={step === 1 && !step1Valid} className="px-5 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-40 flex items-center gap-2">
              Next <ChevronRight size={15} />
            </button>
          ) : (
            <button onClick={() => onSubmit({ ...form, step: 3 })} className="px-5 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2">
              Submit for Review <CheckCircle size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Admin Review View ---

function AdminReviewView({ activity, onBack, onVerify, onRequestCorrection }: { activity: Activity; onBack: () => void; onVerify: () => void; onRequestCorrection: (note: string) => void }) {
  const [correctionNote, setCorrectionNote] = useState('');
  const [showForm, setShowForm] = useState(false);

  const improvement = activity.preTestAvg && activity.postTestAvg && activity.preTestAvg > 0
    ? Math.round(((activity.postTestAvg - activity.preTestAvg) / activity.preTestAvg) * 100)
    : null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button onClick={onBack} className="text-slate-500 hover:text-blue-600 flex items-center gap-1 text-sm"><ArrowLeft size={16} /> Back to Dashboard</button>
      <div className="flex justify-between items-start flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{activity.title}</h1>
          <p className="text-slate-500 mt-1">{activity.federationName} • {activity.educatorName}</p>
        </div>
        <StatusBadge status={activity.status} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h2 className="font-semibold text-slate-900">Activity Details</h2>
          <div className="space-y-3 text-sm">
            {[
              { label: 'Type', value: activity.type },
              { label: 'Date', value: new Date(activity.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) },
              { label: 'Location', value: activity.location },
              { label: 'Participants', value: activity.participants },
              { label: 'Submitted', value: activity.submittedAt ? new Date(activity.submittedAt).toLocaleDateString() : '—' },
            ].map((row) => (
              <div key={row.label} className="flex justify-between">
                <span className="text-slate-500">{row.label}</span>
                <span className="font-medium text-slate-900">{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h2 className="font-semibold text-slate-900">Test Results</h2>
          {activity.preTestAvg !== null && activity.postTestAvg !== null ? (
            <div className="space-y-3">
              <div className="flex justify-between text-sm"><span className="text-slate-500">Pre-Test Average</span><span className="font-medium">{activity.preTestAvg}%</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-500">Post-Test Average</span><span className="font-medium">{activity.postTestAvg}%</span></div>
              {improvement !== null && (
                <div className={`flex justify-between text-sm font-semibold p-3 rounded-lg ${improvement >= 20 ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'}`}>
                  <span>Knowledge Gain</span><span>+{improvement}%</span>
                </div>
              )}
            </div>
          ) : <p className="text-slate-400 text-sm">No test data submitted.</p>}

          <div className="pt-2 border-t border-slate-100">
            <h3 className="text-sm font-medium text-slate-700 mb-2">Evidence</h3>
            <div className="space-y-2">
              {[{ label: 'Attendance Sheet', ok: activity.evidence?.attendance }, { label: 'Activity Photos', ok: activity.evidence?.photos }].map((ev) => (
                <div key={ev.label} className="flex items-center gap-2 text-sm">
                  {ev.ok ? <CheckCircle size={16} className="text-green-500" /> : <XCircle size={16} className="text-red-400" />}
                  <span className={ev.ok ? 'text-slate-700' : 'text-slate-400'}>{ev.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h2 className="font-semibold text-slate-900 mb-4">Review Decision</h2>
        {showForm ? (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">Correction Note</label>
            <textarea value={correctionNote} onChange={(e) => setCorrectionNote(e.target.value)} rows={3} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 resize-none" placeholder="Describe what needs to be corrected..." />
            <div className="flex gap-3">
              <button onClick={() => { if (correctionNote.trim()) onRequestCorrection(correctionNote); }} disabled={!correctionNote.trim()} className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition disabled:opacity-40">Send Correction Request</button>
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm border border-slate-200 rounded-lg hover:bg-slate-50">Cancel</button>
            </div>
          </div>
        ) : (
          <div className="flex gap-3 flex-wrap">
            <button onClick={onVerify} className="flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition shadow-sm"><CheckCircle size={16} /> Verify Activity</button>
            <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-5 py-2.5 bg-red-50 text-red-600 border border-red-200 text-sm font-medium rounded-lg hover:bg-red-100 transition"><XCircle size={16} /> Request Correction</button>
          </div>
        )}
      </div>
    </div>
  );
}

// --- Reports View ---

function ReportsView({ addToast }: { addToast: (msg: string, type: 'success' | 'error' | 'info') => void }) {
  const [downloading, setDownloading] = useState<string | null>(null);
  const handleDownload = (type: string) => {
    setDownloading(type);
    setTimeout(() => { setDownloading(null); addToast(`${type === 'xlsx' ? 'Activity Log' : 'Monthly Summary'} downloaded successfully`, 'success'); }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Reports & Exports</h1>
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-lg font-semibold mb-2">Export Data</h2>
        <p className="text-slate-500 text-sm mb-6">Download your activity logs in Excel or PDF format for official reporting to AMADA.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { type: 'xlsx', label: 'Activity Log (XLSX)', desc: 'Full detailed spreadsheet', hoverBorder: 'hover:border-green-500 hover:bg-green-50', iconBg: 'bg-green-100 text-green-600', hoverIcon: 'group-hover:text-green-600' },
            { type: 'pdf', label: 'Monthly Summary (PDF)', desc: 'Print-ready report', hoverBorder: 'hover:border-red-500 hover:bg-red-50', iconBg: 'bg-red-100 text-red-600', hoverIcon: 'group-hover:text-red-600' },
          ].map((btn) => (
            <button key={btn.type} onClick={() => handleDownload(btn.type)} disabled={!!downloading} className={`flex items-center gap-3 p-4 border border-slate-200 rounded-xl ${btn.hoverBorder} transition group disabled:opacity-50`}>
              <div className={`h-10 w-10 ${btn.iconBg} rounded-lg flex items-center justify-center`}>
                {downloading === btn.type ? <Loader2 className="animate-spin" size={20} /> : <FileText size={20} />}
              </div>
              <div className="text-left">
                <p className="font-medium text-slate-900">{btn.label}</p>
                <p className="text-xs text-slate-500">{btn.desc}</p>
              </div>
              <Download size={18} className={`ml-auto text-slate-400 ${btn.hoverIcon}`} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// --- Federation Detail View ---

function FederationDetailView({ federationName, stats }: { federationName: string; stats: any }) {
  return (
    <>
      <h1 className="text-2xl font-bold text-slate-900">{federationName} Profile</h1>
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-blue-600 to-blue-800" />
        <div className="px-6 pb-6">
          <div className="-mt-10 mb-6">
            <div className="bg-white p-2 rounded-xl shadow-sm inline-block">
              <div className="h-20 w-20 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400"><ShieldCheck size={40} /></div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2"><MapPin size={18} className="text-slate-400" /> Contact Info</h3>
              <div className="space-y-4 text-sm">
                {[{ label: 'Headquarters', value: 'Baku, Olympic St. 15' }, { label: 'President', value: 'Mammad Mammadov' }, { label: 'Official Email', value: `info@${federationName?.toLowerCase().replace(/\s/g, '')}.az` }, { label: 'Phone', value: '+994 12 555 00 00' }].map((row) => (
                  <div key={row.label}>
                    <p className="text-slate-500 text-xs">{row.label}</p>
                    <p className="font-medium text-slate-900">{row.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm md:col-span-2">
              <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2"><BarChart3 size={18} className="text-slate-400" /> Annual Performance</h3>
              <div className="grid grid-cols-3 gap-4 mb-6">
                {[{ val: stats.total, label: 'Activities Logged', color: 'text-blue-600' }, { val: '100%', label: 'Compliance Rate', color: 'text-green-600' }, { val: '350+', label: 'Athletes Reached', color: 'text-purple-600' }].map((s) => (
                  <div key={s.label} className="bg-slate-50 p-4 rounded-lg text-center">
                    <p className={`text-2xl font-bold ${s.color}`}>{s.val}</p>
                    <p className="text-xs text-slate-500 mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
              <h4 className="text-sm font-medium text-slate-700 mb-3">Educator Roster</h4>
              <div className="flex gap-3 flex-wrap">
                {[{ init: 'EM', name: 'Elvin M.', role: 'Lead Educator', color: 'bg-blue-100 text-blue-600' }, { init: 'JD', name: 'Jale D.', role: 'Educator', color: 'bg-purple-100 text-purple-600' }].map((e) => (
                  <div key={e.init} className="flex items-center gap-3 bg-white border border-slate-200 px-3 py-2 rounded-lg shadow-sm">
                    <div className={`h-8 w-8 rounded-full ${e.color} flex items-center justify-center text-xs font-bold`}>{e.init}</div>
                    <div><p className="text-sm font-medium">{e.name}</p><p className="text-xs text-slate-500">{e.role}</p></div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2"><Calendar size={18} className="text-slate-400" /> Upcoming Quota Targets</h3>
            <div className="space-y-3">
              {[{ dot: 'bg-yellow-400', label: 'Q4 2025 Regional Outreach', badge: 'bg-yellow-100 text-yellow-700', status: 'Pending' }, { dot: 'bg-blue-400', label: 'Annual Athlete Seminar', badge: 'bg-blue-100 text-blue-700', status: 'Planned for Dec' }].map((item) => (
                <div key={item.label} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="flex items-center gap-3"><div className={`h-2 w-2 rounded-full ${item.dot}`} /><span className="text-sm font-medium text-slate-700">{item.label}</span></div>
                  <span className={`text-xs ${item.badge} px-2 py-1 rounded-full`}>{item.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// --- User Profile View ---

function UserProfileView({ user, onUpdate, stats }: { user: User; onUpdate: (data: Partial<User>) => void; stats: any }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ phone: user.phone || '', email: user.email });

  const handleSave = () => { onUpdate(editData); setIsEditing(false); };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8">
        <div className="flex items-center gap-6 mb-8">
          <div className="h-24 w-24 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-2xl font-bold border-4 border-white shadow-sm">{user.name.charAt(0)}</div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{user.name}</h2>
            <p className="text-slate-500">{user.role === 'admin' ? 'Administrator' : `Educator • ${user.federationName}`}</p>
            <span className="inline-block mt-2 bg-green-100 text-green-700 px-2.5 py-0.5 rounded-full text-xs font-medium border border-green-200">Verified Educator</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900 border-b border-slate-100 pb-2 flex justify-between">
              Contact Information
              {isEditing && <span className="text-xs text-blue-600 font-normal">Editing...</span>}
            </h3>
            {[
              { icon: Mail, label: 'email', field: 'email' as const },
              { icon: Phone, label: 'phone', field: 'phone' as const },
            ].map(({ icon: Icon, field }) => (
              <div key={field} className="flex items-center gap-3 text-sm">
                <Icon size={16} className="text-slate-400 shrink-0" />
                {isEditing ? (
                  <input value={editData[field]} onChange={(e) => setEditData({ ...editData, [field]: e.target.value })} className="border border-slate-300 rounded px-2 py-1 w-full text-sm" />
                ) : (
                  <span className="text-slate-700">{user[field]}</span>
                )}
              </div>
            ))}
            <div className="flex items-center gap-3 text-sm"><MapPin size={16} className="text-slate-400 shrink-0" /><span className="text-slate-700">Baku, Azerbaijan</span></div>
            <div className="flex items-center gap-3 text-sm"><Calendar size={16} className="text-slate-400 shrink-0" /><span className="text-slate-700">Joined {user.joinedDate ? new Date(user.joinedDate).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : '—'}</span></div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900 border-b border-slate-100 pb-2">Platform Stats</h3>
            <div className="grid grid-cols-2 gap-4">
              {[{ val: stats.total, label: 'Activities', color: 'text-blue-600' }, { val: stats.verified, label: 'Verified', color: 'text-green-600' }, { val: stats.pending, label: 'In Review', color: 'text-yellow-600' }, { val: stats.avgImprovement > 0 ? `+${stats.avgImprovement}%` : '—', label: 'Avg. Gain', color: 'text-purple-600' }].map((s) => (
                <div key={s.label} className="bg-slate-50 p-3 rounded-lg text-center">
                  <p className={`text-2xl font-bold ${s.color}`}>{s.val}</p>
                  <p className="text-xs text-slate-500">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          {isEditing ? (
            <div className="flex gap-3">
              <button onClick={() => setIsEditing(false)} className="px-4 py-2 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 transition">Cancel</button>
              <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"><Save size={14} /> Save Changes</button>
            </div>
          ) : (
            <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 px-4 py-2 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 transition text-slate-600"><Edit3 size={14} /> Edit Profile</button>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Main App ---

export default function App() {
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [user, setUser] = useState<User | null>(null);
  const [activities, setActivities] = useState<Activity[]>(INITIAL_ACTIVITIES);
  const [view, setView] = useState<ViewState>('dashboard');
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null);
  const [selectedFederationId, setSelectedFederationId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const addToast = (message: string, type: 'success' | 'error' | 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  };

  const handleLogin = (userId: string) => {
    const found = users.find((u) => u.id === userId);
    if (found) { setUser(found); setView('dashboard'); addToast(`Welcome back, ${found.name}`, 'info'); }
  };

  const handleLogout = () => {
    setUser(null); setSelectedActivityId(null); setEditingActivity(null);
    setSelectedFederationId(null); setSearchTerm(''); setIsSidebarOpen(false);
    addToast('Logged out successfully', 'info');
  };

  const navigateTo = (newView: ViewState) => {
    setView(newView); setEditingActivity(null); setSelectedFederationId(null);
    setSelectedActivityId(null); setIsSidebarOpen(false);
  };

  const filteredActivities = useMemo(() => {
    if (!user) return [];
    let filtered = user.role === 'admin' ? activities : activities.filter((a) => a.federationId === user.federationId);
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      filtered = filtered.filter((a) => a.title.toLowerCase().includes(lower) || a.federationName.toLowerCase().includes(lower) || a.type.toLowerCase().includes(lower));
    }
    return filtered;
  }, [user, activities, searchTerm]);

  const stats = useMemo(() => {
    const total = filteredActivities.length;
    const verified = filteredActivities.filter((a) => a.status === 'verified').length;
    const pending = filteredActivities.filter((a) => a.status === 'submitted').length;
    const completed = filteredActivities.filter((a) => a.preTestAvg !== null && a.postTestAvg !== null);
    let avgImprovement = 0;
    if (completed.length > 0) {
      avgImprovement = Math.round(completed.reduce((acc, curr) => {
        const pre = curr.preTestAvg || 0;
        return pre === 0 ? acc : acc + (((curr.postTestAvg || 0) - pre) / pre) * 100;
      }, 0) / completed.length);
    }
    return { total, verified, pending, avgImprovement };
  }, [filteredActivities]);

  const handleSaveActivity = (formData: any) => {
    if (editingActivity) {
      setActivities(activities.map((a) => a.id !== editingActivity.id ? a : {
        ...a, ...formData,
        status: formData.step === 3 ? 'submitted' : 'planned',
        submittedAt: formData.step === 3 ? new Date().toISOString() : undefined,
        adminNotes: formData.step === 3 ? undefined : a.adminNotes,
      }));
      addToast(formData.step === 3 ? 'Activity updated and submitted!' : 'Activity draft saved', 'success');
    } else {
      const activity: Activity = {
        id: Math.random().toString(36).substr(2, 9),
        federationId: user?.federationId!,
        federationName: user?.federationName!,
        educatorName: user?.name!,
        status: formData.step === 3 ? 'submitted' : 'planned',
        submittedAt: formData.step === 3 ? new Date().toISOString() : undefined,
        preTestAvg: formData.preTestAvg !== '' ? Number(formData.preTestAvg) : null,
        postTestAvg: formData.postTestAvg !== '' ? Number(formData.postTestAvg) : null,
        participants: Number(formData.participants) || 0,
        ...formData,
      };
      setActivities([activity, ...activities]);
      addToast(formData.step === 3 ? 'Activity submitted for review' : 'Activity draft saved', 'success');
    }
    setView('dashboard');
    setEditingActivity(null);
  };

  const handleVerifyActivity = (id: string, action: 'verify' | 'correct', notes?: string) => {
    setActivities(activities.map((a) => a.id !== id ? a : { ...a, status: action === 'verify' ? 'verified' : 'requires_correction', adminNotes: notes }));
    setView('dashboard'); setSelectedActivityId(null);
    addToast(action === 'verify' ? 'Activity verified successfully' : 'Correction request sent', 'success');
  };

  const handleUpdateProfile = (updatedData: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...updatedData };
    setUser(updated);
    setUsers(users.map((u) => (u.id === user.id ? updated : u)));
    addToast('Profile updated successfully', 'success');
  };

  // --- Login Screen ---
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <ToastContainer toasts={toasts} removeToast={(id) => setToasts((t) => t.filter((x) => x.id !== id))} />
        <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full border border-slate-200">
          <div className="flex justify-center mb-6">
            <div className="h-16 w-16 bg-blue-600 rounded-xl flex items-center justify-center text-white"><ShieldCheck size={32} /></div>
          </div>
          <h1 className="text-2xl font-bold text-center text-slate-900 mb-2">AMADA Platform</h1>
          <p className="text-center text-slate-500 mb-8">Educator Activity Monitoring System</p>
          <div className="space-y-4">
            <button onClick={() => handleLogin('u1')} className="w-full p-4 bg-white border-2 border-slate-100 hover:border-blue-500 rounded-xl flex items-center gap-4 transition group text-left">
              <div className="h-10 w-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">EM</div>
              <div><p className="font-semibold text-slate-900 group-hover:text-blue-600">Educator Login</p><p className="text-xs text-slate-500">Judo Federation</p></div>
            </button>
            <button onClick={() => handleLogin('a1')} className="w-full p-4 bg-white border-2 border-slate-100 hover:border-purple-500 rounded-xl flex items-center gap-4 transition group text-left">
              <div className="h-10 w-10 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-bold">AD</div>
              <div><p className="font-semibold text-slate-900 group-hover:text-purple-600">Admin Login</p><p className="text-xs text-slate-500">AMADA Headquarters</p></div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- Authenticated App Shell ---
  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      <ToastContainer toasts={toasts} removeToast={(id) => setToasts((t) => t.filter((x) => x.id !== id))} />

      {isSidebarOpen && <div className="fixed inset-0 bg-black/50 z-30 md:hidden" onClick={() => setIsSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 transform transition-transform duration-200 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static md:flex md:flex-col`}>
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <div className="flex items-center gap-2 text-blue-700 font-bold text-xl"><ShieldCheck /><span>AMADA</span></div>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-slate-400 hover:text-slate-600"><X size={20} /></button>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {([
            { id: 'dashboard', label: 'Dashboard', Icon: BarChart3 },
            { id: 'reports', label: 'Reports', Icon: FileText },
            { id: 'federation', label: 'Federation Profile', Icon: Users },
            { id: 'profile', label: 'My Profile', Icon: UserIcon },
          ] as { id: ViewState; label: string; Icon: React.ElementType }[]).map(({ id, label, Icon }) => (
            <button key={id} onClick={() => navigateTo(id)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${view === id ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>
              <Icon size={18} />{label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold ${user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>{user.name.charAt(0)}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-xs text-slate-500 truncate">{user.role === 'admin' ? 'Administrator' : user.federationName}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center gap-2 text-slate-500 hover:text-red-600 px-2 py-1 text-sm transition"><LogOut size={16} /> Sign Out</button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col min-h-screen w-full overflow-hidden">
        <header className="md:hidden bg-white p-4 border-b border-slate-200 flex justify-between items-center sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsSidebarOpen(true)} className="text-slate-500 hover:text-blue-600"><Menu size={24} /></button>
            <span className="font-bold text-blue-700 flex items-center gap-2"><ShieldCheck size={20} /> AMADA</span>
          </div>
          <button onClick={handleLogout} className="text-slate-500"><LogOut size={18} /></button>
        </header>

        <div className="flex-1 overflow-auto p-4 md:p-8">

          {/* DASHBOARD */}
          {view === 'dashboard' && (
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">{user.role === 'admin' ? 'Admin Overview' : 'Educator Dashboard'}</h1>
                  <p className="text-slate-500">{user.role === 'admin' ? 'Monitoring 27 Federations' : `Managing activities for ${user.federationName}`}</p>
                </div>
                {user.role === 'educator' && (
                  <button onClick={() => { setEditingActivity(null); setView('create'); }} className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 shadow-sm transition">
                    <Plus size={18} /> Log Activity
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <KPICard title="Total Activities" value={stats.total} />
                <KPICard title="Verified" value={stats.verified} type="success" />
                <KPICard title={user.role === 'admin' ? 'Needs Review' : 'Pending'} value={stats.pending} type="warning" />
                <KPICard title="Knowledge Gain" value={stats.avgImprovement > 0 ? `+${stats.avgImprovement}%` : '—'} subtext="Based on Pre/Post tests" type={stats.avgImprovement > 10 ? 'success' : 'neutral'} />
              </div>

              {user.role === 'admin' && <AdminAnalytics />}

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center bg-slate-50/50 gap-4">
                  <h2 className="font-semibold text-slate-800">{user.role === 'admin' ? 'All Submitted Activities' : 'My Activities'}</h2>
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    <input type="text" placeholder="Search title, type..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition" />
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-slate-500 bg-slate-50 font-medium border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-3 whitespace-nowrap">Title</th>
                        {user.role === 'admin' && <th className="px-6 py-3 whitespace-nowrap">Federation</th>}
                        <th className="px-6 py-3 whitespace-nowrap">Date</th>
                        <th className="px-6 py-3 whitespace-nowrap">Type</th>
                        <th className="px-6 py-3 text-center whitespace-nowrap">Impact</th>
                        <th className="px-6 py-3 whitespace-nowrap">Status</th>
                        <th className="px-6 py-3 text-right whitespace-nowrap">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredActivities.length === 0 ? (
                        <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400">{searchTerm ? 'No matches found.' : 'No activities found.'}</td></tr>
                      ) : filteredActivities.map((activity) => (
                        <tr key={activity.id} className="hover:bg-slate-50 transition">
                          <td className="px-6 py-4 font-medium text-slate-900 min-w-[200px]">
                            {activity.title}
                            {activity.adminNotes && activity.status === 'requires_correction' && user.role === 'educator' && (
                              <div className="text-xs text-red-500 mt-1 flex items-center gap-1"><MessageSquare size={10} /> See Admin Note</div>
                            )}
                          </td>
                          {user.role === 'admin' && <td className="px-6 py-4 text-slate-600 whitespace-nowrap">{activity.federationName}</td>}
                          <td className="px-6 py-4 text-slate-500 whitespace-nowrap">{new Date(activity.date).toLocaleDateString()}</td>
                          <td className="px-6 py-4 text-slate-600 whitespace-nowrap">{activity.type}</td>
                          <td className="px-6 py-4 text-center whitespace-nowrap">
                            {activity.preTestAvg && activity.postTestAvg ? (
                              <span className="text-green-600 font-semibold bg-green-50 px-2 py-1 rounded">
                                +{Math.round(((activity.postTestAvg - activity.preTestAvg) / activity.preTestAvg) * 100)}%
                              </span>
                            ) : <span className="text-slate-300">—</span>}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap"><StatusBadge status={activity.status} /></td>
                          <td className="px-6 py-4 text-right whitespace-nowrap">
                            {user.role === 'admin' && activity.status === 'submitted' ? (
                              <button onClick={() => { setSelectedActivityId(activity.id); setView('review'); }} className="text-blue-600 hover:text-blue-800 font-medium text-xs border border-blue-200 hover:bg-blue-50 px-3 py-1.5 rounded-md transition">Review</button>
                            ) : user.role === 'educator' && (activity.status === 'planned' || activity.status === 'requires_correction') ? (
                              <div className="flex justify-end gap-2">
                                <button onClick={() => { setEditingActivity(activity); setView('create'); }} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition" title="Edit"><Edit3 size={16} /></button>
                                {activity.status === 'planned' && (
                                  <button onClick={() => { if (confirm('Cancel this activity?')) { setActivities(activities.map((a) => a.id === activity.id ? { ...a, status: 'cancelled' } : a)); addToast('Activity cancelled', 'info'); } }} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition" title="Cancel"><Trash2 size={16} /></button>
                                )}
                              </div>
                            ) : <span className="text-slate-300 text-xs">—</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {view === 'reports' && <ReportsView addToast={addToast} />}

          {view === 'federation' && (
            <div className="max-w-4xl mx-auto space-y-6">
              {user.role === 'admin' && !selectedFederationId ? (
                <>
                  <h1 className="text-2xl font-bold text-slate-900">Federation Registry</h1>
                  <p className="text-slate-500 -mt-4 mb-4">Manage and monitor all 27 partner federations.</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {FEDERATION_LIST.map((fed) => (
                      <div key={fed.id} onClick={() => setSelectedFederationId(fed.id)} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition cursor-pointer group">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="h-12 w-12 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition"><ShieldCheck size={24} /></div>
                          <div className="min-w-0">
                            <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition truncate">{fed.name}</h3>
                            <p className="text-xs text-slate-500">Baku, Azerbaijan</p>
                          </div>
                          <ArrowUpRight size={18} className="ml-auto text-slate-300 group-hover:text-blue-600 transition" />
                        </div>
                        <div className="flex justify-between text-sm text-slate-600 border-t border-slate-100 pt-4">
                          <span>Compliance: <span className="text-green-600 font-bold">{fed.compliance}</span></span>
                          <span>Educators: {fed.educators}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  {user.role === 'admin' && <button onClick={() => setSelectedFederationId(null)} className="flex items-center gap-1 text-sm text-slate-500 hover:text-blue-600"><ArrowLeft size={16} /> Back to List</button>}
                  <FederationDetailView federationName={selectedFederationId ? FEDERATION_LIST.find((f) => f.id === selectedFederationId)?.name! : user.federationName!} stats={stats} />
                </>
              )}
            </div>
          )}

          {view === 'profile' && <UserProfileView user={user} onUpdate={handleUpdateProfile} stats={stats} />}

          {view === 'create' && (
            <ActivityWizard onCancel={() => { setView('dashboard'); setEditingActivity(null); }} onSubmit={handleSaveActivity} initialData={editingActivity} />
          )}

          {view === 'review' && selectedActivityId && (
            <AdminReviewView
              activity={activities.find((a) => a.id === selectedActivityId)!}
              onBack={() => { setView('dashboard'); setSelectedActivityId(null); }}
              onVerify={() => handleVerifyActivity(selectedActivityId, 'verify')}
              onRequestCorrection={(note) => handleVerifyActivity(selectedActivityId, 'correct', note)}
            />
          )}
        </div>
      </main>
    </div>
  );
}
