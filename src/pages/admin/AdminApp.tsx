import React, { useState } from 'react';
import { Navigate, Route, Routes, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Copy, Database, Lock, LogOut, ShieldAlert } from 'lucide-react';
import { AuthProvider, useAuth } from '../../hooks/useAuth';
import { isSupabaseConfigured } from '../../lib/supabase';
import { AmbientBackground } from '../../components/ui/AmbientBackground';
import { EmeraldButton } from '../../components/ui/EmeraldButton';
import { Dashboard } from './Dashboard';

const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="portfolio-canvas relative min-h-screen">
    <AmbientBackground />
    <div className="relative z-10">{children}</div>
  </div>
);

const CenterCard: React.FC<{ children: React.ReactNode; icon: React.ReactNode; title: string }> = ({
  children,
  icon,
  title,
}) => (
  <Shell>
    <div className="flex min-h-screen items-center justify-center p-4">
      <Link
        to="/"
        className="absolute left-4 top-4 inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-accent-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Saytni ko'rish
      </Link>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="glass-card w-full max-w-md rounded-2xl p-7"
      >
        <div className="mb-5 flex flex-col items-center text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border-highlight)] bg-[var(--accent-soft)] text-accent-primary">
            {icon}
          </span>
          <h1 className="text-xl font-semibold">{title}</h1>
        </div>
        {children}
      </motion.div>
    </div>
  </Shell>
);

const NotConfigured: React.FC = () => (
  <CenterCard icon={<Database className="h-5 w-5" />} title="Supabase hali ulanmagan">
    <div className="space-y-3 text-sm leading-relaxed text-text-secondary">
      <p>
        Loyiha papkasida <code className="text-accent-primary">.env</code> faylini yarating va quyidagilarni
        yozing (qiymatlar Supabase → Project Settings → API bo'limida):
      </p>
      <pre className="overflow-x-auto rounded-xl border border-border-subtle bg-[var(--surface-elevated)] p-3 font-mono text-xs text-text-primary">
{`VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...`}
      </pre>
      <p>Keyin saytni qayta build qilib, deploy qiling.</p>
    </div>
  </CenterCard>
);

const LoginPage: React.FC = () => {
  const { signIn, session, isAdmin, isChecking } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (session && isAdmin && !isChecking) return <Navigate to="/admin" replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await signIn(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(
        /invalid login/i.test(msg)
          ? "Email yoki parol noto'g'ri."
          : /email not confirmed/i.test(msg)
          ? 'Email tasdiqlanmagan. Supabase → Authentication → Users da foydalanuvchini tasdiqlang.'
          : msg
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <CenterCard icon={<Lock className="h-5 w-5" />} title="Egasi kirish paneli">
      <p className="mb-5 text-center text-sm text-text-secondary">
        Bu bo'lim faqat portfel egasi uchun. Supabase hisobingiz bilan kiring.
      </p>
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Elektron pochta</span>
          <input
            className="input-field"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Parol</span>
          <input
            className="input-field"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400"
          >
            {error}
          </motion.p>
        )}
        <EmeraldButton type="submit" className="w-full" isLoading={busy}>
          Kirish
        </EmeraldButton>
      </form>
    </CenterCard>
  );
};

const NotAdmin: React.FC = () => {
  const { session, signOut } = useAuth();
  const [copied, setCopied] = useState(false);
  const sql = `insert into public.admins (user_id) values ('${session?.user.id}');`;
  return (
    <CenterCard icon={<ShieldAlert className="h-5 w-5" />} title="Admin huquqi berilmagan">
      <div className="space-y-3 text-sm leading-relaxed text-text-secondary">
        <p>
          Siz <span className="text-text-primary">{session?.user.email}</span> sifatida kirdingiz, lekin bu hisob
          hali admin emas. Supabase → <b>SQL Editor</b> da quyidagini bir marta ishga tushiring:
        </p>
        <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-xl border border-border-subtle bg-[var(--surface-elevated)] p-3 font-mono text-xs text-text-primary">
          {sql}
        </pre>
        <div className="flex gap-2">
          <EmeraldButton
            size="sm"
            variant="secondary"
            icon={<Copy className="h-3.5 w-3.5" />}
            onClick={() => {
              void navigator.clipboard.writeText(sql);
              setCopied(true);
            }}
          >
            {copied ? 'Nusxalandi' : 'Nusxalash'}
          </EmeraldButton>
          <EmeraldButton size="sm" variant="ghost" icon={<LogOut className="h-3.5 w-3.5" />} onClick={() => void signOut()}>
            Chiqish
          </EmeraldButton>
        </div>
        <p className="text-xs">Keyin sahifani yangilang.</p>
      </div>
    </CenterCard>
  );
};

const Guard: React.FC = () => {
  const { session, isAdmin, isChecking } = useAuth();
  if (isChecking) {
    return (
      <Shell>
        <div className="flex min-h-screen items-center justify-center text-sm text-text-secondary">
          Tekshirilmoqda...
        </div>
      </Shell>
    );
  }
  if (!session) return <Navigate to="/admin/login" replace />;
  if (!isAdmin) return <NotAdmin />;
  return (
    <Shell>
      <Dashboard />
    </Shell>
  );
};

const AdminApp: React.FC = () => {
  if (!isSupabaseConfigured) return <NotConfigured />;
  return (
    <AuthProvider>
      <Routes>
        <Route path="login" element={<LoginPage />} />
        <Route index element={<Guard />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AuthProvider>
  );
};

export default AdminApp;
