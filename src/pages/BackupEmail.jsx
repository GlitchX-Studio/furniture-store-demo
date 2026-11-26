import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Download, Lock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { makeBackup, readBackup, restoreBackup } from '../lib/backup';
import CodeBoxes from '../components/CodeBoxes';

const count = (b) => `${b.products.length} products, ${b.categories.length} categories, ${Object.keys(b.photos).length} photos`;

/** Page: download or restore a backup file, see the login email, store the backup email address.
 *  shortcut: the address is only stored, nothing emails backups yet; build the backup job before promising it here. */
export default function BackupEmail() {
  // Backup file: download one, or choose one to put back.
  const [chosen, setChosen] = useState(null);
  const [fileMsg, setFileMsg] = useState('');
  const download = async () => {
    setFileMsg('Making the backup…');
    try {
      const b = await makeBackup();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(b)], { type: 'application/json' }));
      a.download = `glitchx-backup-${new Date(b.date).toLocaleDateString('en-CA')}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000); // not at once: that can cancel the download in some browsers
      const gone = b.missing.length ? ` ${b.missing.length} photos were already missing from the site, so they are not in it.` : '';
      setFileMsg(`Backup downloaded: ${count(b)}.${gone}`);
    } catch (e) {
      setFileMsg(`Backup failed: ${e.message}`);
    }
  };
  const choose = async (e) => {
    const file = e.target.files[0];
    e.target.value = ''; // lets the same file be chosen again
    if (!file) return;
    setChosen(null);
    try {
      setChosen(await readBackup(file));
      setFileMsg('');
    } catch (err) {
      setFileMsg(err.message);
    }
  };
  const restore = async () => {
    const b = chosen;
    setChosen(null);
    setFileMsg('Restoring…');
    try {
      const { failed, extra } = await restoreBackup(b, setFileMsg);
      setFileMsg(
        [
          `Restored: ${count(b)}.`,
          failed && `${failed} photos could not be put back: log out, log in again and restore once more.`,
          extra.length && `Not in this backup, so left as they are: ${extra.join(', ')}. Delete any you don't know.`,
        ]
          .filter(Boolean)
          .join(' '),
      );
    } catch (err) {
      setFileMsg(`Not restored: ${err.message}`);
    }
  };

  const [login, setLogin] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setLogin(data.user?.email ?? 'Not logged in'));
    supabase.from('settings').select('value').eq('key', 'backup_email').maybeSingle()
      .then(({ data }) => data && setEmail(data.value));
  }, []);

  // Login email stays masked until a fresh authenticator code is typed.
  const [shown, setShown] = useState(false);
  const [asking, setAsking] = useState(false);
  const [codeMsg, setCodeMsg] = useState('');
  const unlock = async (code) => {
    const { data } = await supabase.auth.mfa.listFactors();
    if (!data?.totp.length) return setCodeMsg('Codes only work after a real login. Log out, then log in with your password.');
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: data.totp[0].id, code });
    error ? setCodeMsg('Wrong code, try again.') : setShown(true);
  };
  const masked = login.includes('@') ? login.replace(/^(.).*@/, '$1•••••@') : login;

  const save = async (e) => {
    e.preventDefault();
    setMsg('Saving…');
    const { data, error } = await supabase.from('settings').upsert({ key: 'backup_email', value: email.trim() }).select('key');
    setMsg(error || !data?.length ? `Not saved: ${error?.message ?? 'please log in for real first.'}` : 'Saved.');
  };

  return (
    <div className="admin-editor">
      <div className="admin-head">
        <Link to="/admin" className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} aria-hidden="true" /> Back
        </Link>
        <h1>Backup & login email</h1>
        <p className="muted">Keep a copy of the shop safe, and put it back if anything goes wrong. Automatic backup emails are not set up yet.</p>
      </div>
      <section className="panel form">
        <h2 className="panel-title">Backup file</h2>
        <p className="muted">
          One file with every product, price, colour, add-on, category, type and uploaded photo. Download one after big changes and
          email it to yourself. If the shop is ever damaged, choose that file below to put everything back.
        </p>
        <button className="btn btn-primary" onClick={download}>
          <Download size={16} aria-hidden="true" /> Download backup
        </button>
        <div className="field">
          <label htmlFor="restore-file">Restore from a backup file</label>
          <input id="restore-file" type="file" accept=".json,application/json" onChange={choose} />
        </div>
        {chosen && (
          <div className="admin-dialog">
            <p>
              Backup from <strong>{new Date(chosen.date).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })}</strong>:{' '}
              {count(chosen)}. Restoring puts all of these back exactly as they were then. Changes made after that are undone; products
              added after that stay.
            </p>
            <div className="btn-row">
              <button className="btn btn-ghost" onClick={() => setChosen(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={restore}>Restore now</button>
            </div>
          </div>
        )}
        {fileMsg && <p className="muted" role="status">{fileMsg}</p>}
      </section>
      <form className="panel form" onSubmit={save}>
        <div className="field">
          <label htmlFor="login-email">Login email</label>
          <div style={{ position: 'relative' }}>
            <input id="login-email" value={shown ? login : masked} readOnly style={{ paddingRight: 48 }} />
            {!shown && (
              <button type="button" className="btn btn-ghost btn-sm" aria-label="Unlock login email" onClick={() => setAsking(true)}
                style={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)', border: 0, padding: 8 }}>
                <Lock size={18} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
        {asking && !shown && (
          <div className="field">
            <label htmlFor="unlock-code">Authenticator code to show the email</label>
            <CodeBoxes id="unlock-code" onDone={unlock} />
            {codeMsg && <p className="field-error" role="alert">{codeMsg}</p>}
          </div>
        )}
        <div className="field">
          <label htmlFor="backup-email">Backup email</label>
          <input id="backup-email" type="email" required value={email} placeholder="e.g. backups@gmail.com" onChange={(e) => setEmail(e.target.value)} />
        </div>
        <button className="btn btn-primary">Save</button>
        {msg && <p className="muted" role="status">{msg}</p>}
      </form>
    </div>
  );
}
