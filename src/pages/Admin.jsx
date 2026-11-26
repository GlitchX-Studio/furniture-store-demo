import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Link, useSearchParams } from 'react-router-dom';
import { DatabaseBackup, ExternalLink, Home, LogOut, Plus, ShieldCheck } from 'lucide-react';
import { LogoMark } from '../components/Logo';
import AdminProducts from './AdminProducts';
import BackupEmail from './BackupEmail';
import CodeBoxes from '../components/CodeBoxes';

const MAX_MS = 10 * 60 * 1000; // login lasts 10 minutes, then the admin must log in again
const mfa = supabase?.auth.mfa;
// shortcut: one fixed admin account; this email ends up in the site's code, the password + authenticator code are what protect it.
const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL;
let expiry;

/** Admin area: password → authenticator code → admin home. */
export default function Admin() {
  const [step, setStep] = useState('loading');
  const [enroll, setEnroll] = useState(null);
  const [msg, setMsg] = useState('');
  const [params] = useSearchParams();

  // Pick the screen from the current login state.
  const route = async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return setStep('login');
    const { data: aal } = await mfa.getAuthenticatorAssuranceLevel();
    // Time since the password was typed (seconds); past 10 minutes = log out.
    const loggedIn = aal.currentAuthenticationMethods.find((m) => m.method === 'password')?.timestamp ?? 0;
    const left = loggedIn * 1000 + MAX_MS - Date.now();
    if (left <= 0) {
      await supabase.auth.signOut();
      return setStep('login');
    }
    clearTimeout(expiry);
    expiry = setTimeout(route, left);
    if (aal.currentLevel !== 'aal2') {
      if (aal.nextLevel === 'aal2') return setStep('code');
      // First login: remove half-finished setups, then show a fresh QR code.
      const { data: f } = await mfa.listFactors();
      await Promise.all(f.all.filter((x) => x.status === 'unverified').map((x) => mfa.unenroll({ factorId: x.id })));
      // Unique name: a page reload can start two setups at once.
      const { data: e, error } = await mfa.enroll({ factorType: 'totp', friendlyName: crypto.randomUUID() });
      if (error) return setMsg(error.message);
      setEnroll(e);
      return setStep('enroll');
    }
    const { data: admin } = await supabase.from('admins').select('user_id').maybeSingle();
    setStep(admin ? 'home' : 'notAdmin');
  };

  useEffect(() => {
    if (supabase) route();
  }, []);

  // Form helper: run the action, show its error or move to the next screen.
  const submit = (fn) => async (e) => {
    e.preventDefault();
    setMsg('');
    const err = await fn(Object.fromEntries(new FormData(e.target)));
    err ? setMsg(err.message) : route();
  };
  const verify = (factorId) => submit(async ({ code }) => (await mfa.challengeAndVerify({ factorId, code })).error);
  const verifySaved = submit(async ({ code }) => {
    const { data } = await mfa.listFactors();
    // No data when the connection drops: show a message instead of doing nothing.
    if (!data?.totp[0]) return { message: 'Could not check the code. Please try again.' };
    return (await mfa.challengeAndVerify({ factorId: data.totp[0].id, code })).error;
  });
  const logout = () => supabase.auth.signOut().then(route);

  const codeField = (
    <div className="field">
      <label htmlFor="code">6-digit code from your authenticator app</label>
      <CodeBoxes id="code" name="code" onDone={(_, input) => input.form.requestSubmit()} />
    </div>
  );

  const screens = {
    loading: <p className="muted">Loading…</p>,
    login: (
      <form className="form" onSubmit={submit(async ({ password }) => (await supabase.auth.signInWithPassword({ email: ADMIN_EMAIL, password })).error)}>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required />
        </div>
        <button className="btn btn-primary">Log in</button>
        {/* No "Forgot password?": a reset link can't pass the authenticator step here; reset the password in Supabase instead. */}
      </form>
    ),
    enroll: enroll && (
      <form className="form" onSubmit={verify(enroll.id)}>
        <p>Scan this with Google Authenticator (or any authenticator app), then type the code it shows.</p>
        <img src={enroll.totp.qr_code} alt="Authenticator QR code" width="200" height="200" />
        <p className="muted">Can’t scan? Enter this key: <code>{enroll.totp.secret}</code></p>
        {codeField}
        <button className="btn btn-primary">Confirm</button>
      </form>
    ),
    code: (
      <form className="form" onSubmit={verifySaved}>
        {codeField}
        <button className="btn btn-primary">Verify</button>
        <button type="button" className="btn btn-ghost" onClick={logout}>Back</button>
      </form>
    ),
    notAdmin: (
      <>
        <p>This account is not an admin.</p>
        <button className="btn btn-ghost" onClick={logout}>Log out</button>
      </>
    ),
  };

  const head = (
    <>
      <meta name="robots" content="noindex, nofollow" />
      <title>Admin | glitchX studio</title>
    </>
  );

  if (step === 'home')
    return (
      <div className="admin">
        {head}
        <header className="admin-bar">
          <div className="admin-brand">
            <LogoMark size={40} />
            <span>
              <strong>Admin panel</strong>
              <small>glitchX studio</small>
            </span>
          </div>
          <div className="btn-row">
            {/* Work first, then checking the site, then leaving */}
            <Link to="/admin?new=1" className="btn btn-primary btn-sm">
              <Plus size={16} aria-hidden="true" /> Add product
            </Link>
            <Link to="/admin?backup=1" className="btn btn-ghost btn-sm">
              <DatabaseBackup size={16} aria-hidden="true" /> Backup
            </Link>
            <a href="/" target="_blank" rel="noopener" className="btn btn-ghost btn-sm">
              <ExternalLink size={16} aria-hidden="true" /> View site
            </a>
            <span className="admin-bar-divider" aria-hidden="true" />
            <button className="btn btn-ghost btn-sm" onClick={() => supabase.auth.signOut().then(() => location.assign('/'))}>
              <Home size={16} aria-hidden="true" /> Exit to home
            </button>
            <button className="btn btn-ghost btn-sm" onClick={logout}>
              <LogOut size={16} aria-hidden="true" /> Log out
            </button>
          </div>
        </header>
        <main className="container admin-main">
          {params.has('backup') ? <BackupEmail /> : <AdminProducts />}
        </main>
      </div>
    );

  return (
    <section className="admin admin-login">
      {head}
      <div className="form-card admin-card">
        <LogoMark size={64} />
        <h1>Admin panel</h1>
        <p className="muted">
          <ShieldCheck size={16} aria-hidden="true" /> Secure sign-in for owners only
        </p>
        {supabase && ADMIN_EMAIL ? screens[step] : <p>Not connected yet: add the Supabase keys and VITE_ADMIN_EMAIL to .env.local.</p>}
        {msg && <p className="field-error" role="alert">{msg}</p>}
      </div>
    </section>
  );
}
