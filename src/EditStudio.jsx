import React, { useState, useMemo, useEffect } from 'react';
import './EditStudio.css';

const clean = (v) => (v === null || v === undefined ? '' : String(v).trim());

const getPhotoUrl = (p) => {
  const u = p?.image_url || p?.photo_url || p?.avatar_url || p?.photo || p?.image;
  return typeof u === 'string' && u.trim() !== '' ? u.trim() : null;
};

const formatTimeAgo = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

const buildStudentForm = (user) => ({
  photo_url: clean(user?.photo_url || user?.image_url),
  'pfp emoji': clean(user?.['pfp emoji']),
  qt_emoji: clean(user?.qt_emoji),
  instagram: clean(user?.instagram),
  class: clean(user?.class),
  section: clean(user?.section),
  birthday: clean(user?.birthday).slice(0, 10),
  roll_no:
    user?.roll_no !== null && user?.roll_no !== undefined
      ? String(user.roll_no).replace(/\.0$/, '')
      : '',
  house: clean(user?.house),
  bio: clean(user?.bio),
  future_goal: clean(user?.future_goal),
  favourite_subject: clean(user?.favourite_subject),
  achievements: clean(user?.achievements),
  hobbies: clean(user?.hobbies),
  interests: clean(user?.interests),
  favourite_book: clean(user?.favourite_book),
  favourite_movie: clean(user?.favourite_movie),
  favourite_song: clean(user?.favourite_song),
  yt_link: clean(user?.yt_link),
  yt_time: clean(user?.yt_time),
  favourite_quote: clean(user?.favourite_quote),
  hidden_talent: clean(user?.hidden_talent),
  navodaya_means: clean(user?.navodaya_means),
  favourite_jnv_memory: clean(user?.favourite_jnv_memory),
  what_i_will_miss: clean(user?.what_i_will_miss),
  favourite_teacher: clean(user?.favourite_teacher),
  favourite_teacher_reason: clean(user?.favourite_teacher_reason),
  how_jnv_changed_me: clean(user?.how_jnv_changed_me),
  anything_else: clean(user?.anything_else),
  anything_else_brief: clean(user?.anything_else_brief),
});

const buildTeacherForm = (user) => ({
  photo_url: clean(user?.photo_url),
  'pfp emoji': clean(user?.['pfp emoji']),
  qt_emoji: clean(user?.qt_emoji),
  designation: clean(user?.designation),
  subject: clean(user?.subject),
  house: clean(user?.house),
  instagram: clean(user?.instagram),
  bio: clean(user?.bio),
  about_brief: clean(user?.about_brief),
  signature_dialogue: clean(user?.signature_dialogue),
  teaching_philosophy: clean(user?.teaching_philosophy),
  favourite_topic: clean(user?.favourite_topic),
  favourite_book: clean(user?.favourite_book),
  favourite_movie: clean(user?.favourite_movie),
  favourite_song: clean(user?.favourite_song),
  yt_link: clean(user?.yt_link),
  yt_time: clean(user?.yt_time),
  favourite_quote: clean(user?.favourite_quote),
  hidden_talent: clean(user?.hidden_talent),
  memorable_batch_moment: clean(user?.memorable_batch_moment),
  message_to_batch: clean(user?.message_to_batch),
});

function EditSectionHeader({ title, subtitle }) {
  return (
    <div className="edit-sec-head">
      <strong>{title}</strong>
      {subtitle && <small>{subtitle}</small>}
    </div>
  );
}

/** Label row with a compact (i) button that opens the direct photo URL guide modal. */
function PhotoUrlLabel({ label, onOpenHelp }) {
  return (
    <div className="field-label-row">
      <label>{label}</label>
      <button
        type="button"
        className="info-help-btn"
        onClick={onOpenHelp}
        aria-label="How to get a direct photo link"
        title="How to get direct photo link"
      >
        i
      </button>
    </div>
  );
}

/** Modal explaining how to upload a photo and copy its direct image URL (with Catbox fallback). */
function PhotoHelpModal({ open, onClose }) {
  if (!open) return null;
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div
        className="photo-help-modal"
        role="dialog"
        aria-modal="true"
        aria-label="How to create your Photo link"
      >
        <div className="photo-help-head">
          <h3>📸 How to create your Photo link</h3>
          <button type="button" className="photo-help-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <ol className="photo-help-steps">
          <li>
            Open ImgHosting{' '}
            <a href="https://imghosting.in/#upload/" target="_blank" rel="noopener noreferrer">
              https://imghosting.in/#upload/
            </a>
          </li>
          <li>
            Tap <strong>Choose images</strong>.
          </li>
          <li>Select your photo.</li>
          <li>Upload it.</li>
          <li>
            After uploading, find <strong>Direct URL</strong>.
          </li>
          <li>Copy that link and paste it in the form.</li>
        </ol>

        <div className="photo-help-warn">
          <span aria-hidden="true">⚠️</span>
          <p>
            <strong>Important:</strong> direct link <em>hi krna</em> warna photo show nhi hogi
          </p>
        </div>

        <div className="photo-help-example">
          <strong>Example:</strong>
          <code>https://imgh.in/host/5q3zq7</code>
          <span>That&apos;s it :)</span>
        </div>

        <div className="photo-help-backup">
          <strong>If above is not working, use Catbox:</strong>
          <a href="https://catbox.moe/#" target="_blank" rel="noopener noreferrer">
            https://catbox.moe/#
          </a>
          <p>
            Tap <strong>Select or drop files</strong>, upload your photo, then copy the direct link shown
            under the green bar (e.g. <code>https://files.catbox.moe/11kh1v.jpg</code>) and paste it here.
          </p>
        </div>
      </div>
    </>
  );
}

function SaveStatusBar({
  saving,
  isDirty,
  saveStatus,
  submitLabel,
  onReset,
  onViewProfile,
  onClearStatus,
}) {
  return (
    <div className="edit-save-wrap">
      {saveStatus && (
        <div
          className={`save-banner ${saveStatus.type === 'err' ? 'err' : 'ok'}`}
          role={saveStatus.type === 'err' ? 'alert' : 'status'}
        >
          <div className="save-banner-body">
            <strong>
              {saveStatus.type === 'err'
                ? 'Could not save to yearbook database'
                : 'Changes saved to the yearbook'}
            </strong>
            <p>
              {saveStatus.type === 'err'
                ? `${saveStatus.text} Your typed edits are still safely kept in this form.`
                : `${saveStatus.text}${saveStatus.time ? ` · ${saveStatus.time}` : ''}`}
            </p>
          </div>
          <div className="save-banner-actions">
            {saveStatus.type === 'ok' && onViewProfile && (
              <button type="button" className="btn small" onClick={onViewProfile}>
                View profile →
              </button>
            )}
            <button
              type="button"
              className="save-banner-close"
              onClick={onClearStatus}
              aria-label="Dismiss status message"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="edit-actions">
        <button type="submit" className="btn solid" disabled={saving}>
          {saving
            ? 'Saving to database…'
            : saveStatus?.type === 'err'
              ? `Retry ${submitLabel}`
              : submitLabel}
        </button>

        {isDirty && (
          <button
            type="button"
            className="btn small edit-discard-btn"
            onClick={onReset}
            disabled={saving}
          >
            Discard edits
          </button>
        )}

        <span className={`edit-sync-pill ${isDirty ? 'dirty' : 'synced'}`}>
          {isDirty ? '● Unsaved edits' : '✓ Synced'}
        </span>
      </div>
    </div>
  );
}

function ConfessionCard({ confession, number }) {
  const [expanded, setExpanded] = useState(false);
  const title = clean(confession.title);
  const body = clean(confession.message);
  const isLong = body.length > 260;
  const shownText = isLong && !expanded ? `${body.slice(0, 260).trim()}…` : body;
  const dateLabel = formatTimeAgo(confession.created_at);

  return (
    <article className="paper confess-card">
      <div className="confess-top">
        <span className="confess-badge">🤫 Anonymous #{number}</span>
        {dateLabel && <small className="confess-date">{dateLabel}</small>}
      </div>

      {title && <h4>{title}</h4>}

      {body && (
        <>
          <p className="confess-body">{shownText}</p>
          {isLong && (
            <button
              type="button"
              className="confess-more-btn"
              onClick={() => setExpanded((e) => !e)}
            >
              {expanded ? 'Show less ↑' : 'Read full confession ↓'}
            </button>
          )}
        </>
      )}

      <div className="confess-foot">
        <div className="confess-author">
          <span className="hand">— Anonymous Navodayan</span>
        </div>
      </div>
    </article>
  );
}

const PHOTO_FOLDER_OPTIONS = ['Campus', 'Memories', 'Memes', 'Others'];

const normalizePhotoFolderLabel = (raw) => {
  const s = clean(raw).toLowerCase();
  if (s === 'memories' || s === 'memory') return 'Memories';
  if (s === 'memes' || s === 'meme') return 'Memes';
  if (s === 'others' || s === 'other') return 'Others';
  return 'Campus';
};

export default function EditStudio({
  currentUser,
  students,
  submissions = [],
  confessions = [],
  activityLogs,
  initialTab = 'confessions',
  initialPhotoFolder = null,
  unreadInboxCount = 0,
  onOpenProfile,
  onOpenExclusive,
  onOpenInbox,
  onUpdateProfile,
  onCreateSubmission,
  onCreateConfession,
  onLogout,
  onBack,
}) {
  const isTeacher = Boolean(currentUser?.isTeacher);
  const [tab, setTab] = useState(isTeacher ? 'edit' : initialTab);

  useEffect(() => {
    if (isTeacher) {
      setTab('edit');
      return;
    }
    if (['confessions', 'activity', 'edit', 'submit'].includes(initialTab)) {
      setTab(initialTab);
    } else {
      setTab('confessions');
    }
  }, [initialTab, isTeacher]);

  const [confessForm, setConfessForm] = useState({ title: '', message: '' });
  const [postingConfession, setPostingConfession] = useState(false);

  const [form, setForm] = useState(() =>
    isTeacher ? buildTeacherForm(currentUser) : buildStudentForm(currentUser)
  );
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);

  const [subForm, setSubForm] = useState({
    section: initialPhotoFolder ? 'photo' : 'creative',
    category: initialPhotoFolder ? normalizePhotoFolderLabel(initialPhotoFolder) : 'Poem',
    visibility:
      initialPhotoFolder && normalizePhotoFolderLabel(initialPhotoFolder) === 'Memes' ? 'students' : 'all',
    is_anonymous: false,
    title: '',
    excerpt: '',
    content: '',
    image_url: '',
    color_class: 'c1',
  });
  const [publishing, setPublishing] = useState(false);
  const [showPhotoHelp, setShowPhotoHelp] = useState(false);

  useEffect(() => {
    if (!showPhotoHelp) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setShowPhotoHelp(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showPhotoHelp]);

  useEffect(() => {
    if (initialTab === 'submit' && initialPhotoFolder) {
      const folder = normalizePhotoFolderLabel(initialPhotoFolder);
      setSubForm((prev) => ({
        ...prev,
        section: 'photo',
        category: folder,
        visibility: folder === 'Memes' ? 'students' : 'all',
        is_anonymous: false,
      }));
    }
  }, [initialTab, initialPhotoFolder]);

  const baselineForm = useMemo(
    () => (isTeacher ? buildTeacherForm(currentUser) : buildStudentForm(currentUser)),
    [currentUser, isTeacher]
  );

  const baselineKey = JSON.stringify(baselineForm);
  const lastUserIdRef = React.useRef(currentUser?.id);

  useEffect(() => {
    const switchedUser = lastUserIdRef.current !== currentUser?.id;
    lastUserIdRef.current = currentUser?.id;
    if (switchedUser || !isDirty) {
      setForm(baselineForm);
    }
    if (switchedUser) {
      setSaveStatus(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id, baselineKey]);

  const isDirty = useMemo(
    () => Object.keys(baselineForm).some((k) => clean(form[k]) !== clean(baselineForm[k])),
    [form, baselineForm]
  );

  const setField = (key) => (e) => {
    const val = e.target.value;
    setForm((prev) => ({ ...prev, [key]: val }));
    if (saveStatus) setSaveStatus(null);
  };

  const handleResetForm = () => {
    setForm(baselineForm);
    setSaveStatus(null);
  };

  const myWorks = useMemo(
    () => submissions.filter((s) => String(s.student_id) === String(currentUser.id)),
    [submissions, currentUser.id]
  );

  const handlePostConfession = async (e) => {
    e.preventDefault();
    if (!confessForm.message.trim()) return;
    setPostingConfession(true);
    try {
      await onCreateConfession?.({
        title: confessForm.title.trim(),
        message: confessForm.message.trim(),
      });
      setConfessForm({ title: '', message: '' });
    } catch {
    } finally {
      setPostingConfession(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveStatus(null);
    try {
      if (isTeacher) {
        await onUpdateProfile({ ...form });
      } else {
        const rawRoll = clean(form.roll_no);
        const parsedRoll =
          rawRoll === '' ? null : Number.isFinite(Number(rawRoll)) ? Number(rawRoll) : rawRoll;

        const payload = {
          ...form,
          birthday: clean(form.birthday) || null,
          roll_no: parsedRoll,
        };

        if (currentUser && 'image_url' in currentUser && !('photo_url' in currentUser)) {
          payload.image_url = form.photo_url;
          delete payload.photo_url;
        }

        await onUpdateProfile(payload);
      }

      const now = new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setSaveStatus({
        type: 'ok',
        text: isTeacher
          ? 'Your mentor card is live for the whole batch'
          : 'Your yearbook card is live for the whole batch',
        time: now,
      });
    } catch (err) {
      setSaveStatus({
        type: 'err',
        text: err?.message || 'Unable to reach the database. Please try again.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!subForm.title.trim() && !subForm.excerpt.trim() && !subForm.image_url.trim()) return;
    setPublishing(true);
    try {
      const isPhoto = subForm.section === 'photo';
      const photoFolder = isPhoto ? normalizePhotoFolderLabel(subForm.category) : null;
      const resolvedVisibility = !isPhoto
        ? 'all'
        : photoFolder === 'Campus'
          ? 'all'
          : photoFolder === 'Memes'
            ? ['students', 'boys', 'girls'].includes(subForm.visibility)
              ? subForm.visibility
              : 'students'
            : ['all', 'boys', 'girls'].includes(subForm.visibility)
              ? subForm.visibility
              : 'all';
      const resolvedAnon = isPhoto && photoFolder === 'Memes' ? Boolean(subForm.is_anonymous) : false;

      await onCreateSubmission({
        section: subForm.section,
        category: subForm.category.trim(),
        title: subForm.title.trim(),
        excerpt: subForm.excerpt.trim() || subForm.content.trim().slice(0, 140),
        content: subForm.content.trim(),
        image_url: subForm.image_url.trim(),
        color_class: subForm.color_class,
        visibility: resolvedVisibility,
        is_anonymous: resolvedAnon,
      });
      setSubForm((prev) => ({
        ...prev,
        title: '',
        excerpt: '',
        content: '',
        image_url: '',
      }));
    } catch {
    } finally {
      setPublishing(false);
    }
  };

  const pfp = getPhotoUrl(currentUser);

  return (
    <main className="wrap page vault-page">
      <div className="vault-top-row">
        <a href="#top" className="btn small" onClick={(e) => { e.preventDefault(); onBack(); }}>
          ← Back
        </a>

        <div className="mode-switch-pills" role="navigation" aria-label="Switch workspace">
          <span className="ms-pill on" aria-current="page">
            ✍️ Write &amp; Edit
          </span>
          <button
            type="button"
            className="ms-pill"
            onClick={() => onOpenExclusive?.()}
          >
            ✨ Exclusive
          </button>
          <button
            type="button"
            className="ms-pill"
            onClick={() => onOpenInbox?.()}
          >
            📩 Inbox{unreadInboxCount > 0 ? ` (${unreadInboxCount})` : ''}
          </button>
        </div>

        <button type="button" className="btn small" onClick={onLogout}>
          Log out
        </button>
      </div>

      <section className="vault-hero">
        <div className="vault-pass">
          <div className="vault-pass-top">
            <div className="vault-av">
              {pfp ? (
                <img src={pfp} alt={currentUser.name} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              ) : (
                <span>{currentUser.name.charAt(0)}</span>
              )}
            </div>
            <div className="vault-id">
              <span className="chip gold-chip">
                {isTeacher
                  ? `🎓 Faculty · Mentor #${currentUser.rawId}`
                  : `${currentUser.qt_emoji || '✨'} Verified · ID #${currentUser.id}`}
              </span>
              <h2>Welcome, {currentUser.name}!</h2>
              <p>
                {isTeacher
                  ? [currentUser.subject, currentUser.designation, currentUser.house ? `${currentUser.house} House` : '']
                      .filter(Boolean)
                      .join(' · ')
                  : [
                      currentUser.class ? `Class ${currentUser.class}` : '',
                      currentUser.section || '',
                      currentUser.house ? `${currentUser.house} House` : '',
                      currentUser.roll_no ? `Roll ${String(currentUser.roll_no).replace(/\.0$/, '')}` : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn solid small vault-profile-cta"
            onClick={() => onOpenProfile(currentUser)}
          >
            {isTeacher ? 'My Mentor Page ↗' : 'My Cosmic Page ↗'}
          </button>
        </div>
      </section>

      {isTeacher ? (
        <div className="vault-tabs vault-tabs-1" role="tablist" aria-label="Mentor editor">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'edit'}
            className="vtab on"
            onClick={() => setTab('edit')}
          >
            ✍️ Edit My Mentor Card
          </button>
        </div>
      ) : (
        <div className="vault-tabs vault-tabs-4" role="tablist" aria-label="Write & Edit sections">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'confessions'}
            className={`vtab ${tab === 'confessions' ? 'on' : ''}`}
            onClick={() => setTab('confessions')}
          >
            🤫 Confessions ({confessions.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'submit'}
            className={`vtab ${tab === 'submit' ? 'on' : ''}`}
            onClick={() => setTab('submit')}
          >
            🎨 Post Work ({myWorks.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'activity'}
            className={`vtab ${tab === 'activity' ? 'on' : ''}`}
            onClick={() => setTab('activity')}
          >
            ⚡ Live Feed ({activityLogs.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'edit'}
            className={`vtab ${tab === 'edit' ? 'on' : ''}`}
            onClick={() => setTab('edit')}
          >
            ✍️ Edit My Card
          </button>
        </div>
      )}

      {/* TAB 1: Anonymous Confessions (Students Only) */}
      {!isTeacher && tab === 'confessions' && (
        <section className="vault-sec">
          <div className="vault-sec-head">
            <div>
              <h3>Anonymous Confessions</h3>
              <p className="sub">
                Members-only wall. Your name, house, and profile are never shown on the website or linked to your profile page.
              </p>
            </div>
          </div>

          <form className="edit-form confess-form" onSubmit={handlePostConfession}>
            <div className="field">
              <label htmlFor="confess-title">Title / Topic (Optional)</label>
              <input
                id="confess-title"
                type="text"
                className="edit-input"
                placeholder="e.g. Late night Maggi squad, Unsent thank you…"
                value={confessForm.title}
                onChange={(e) => setConfessForm({ ...confessForm, title: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="confess-message">Your Anonymous Confession</label>
              <textarea
                id="confess-message"
                rows={4}
                required
                className="edit-input"
                placeholder="Write something you never said out loud at JNV…"
                value={confessForm.message}
                onChange={(e) => setConfessForm({ ...confessForm, message: e.target.value })}
              />
            </div>

            <button
              type="submit"
              className="btn solid"
              disabled={postingConfession || !confessForm.message.trim()}
            >
              {postingConfession ? 'Posting Anonymously…' : 'Post Anonymously 🤫'}
            </button>
          </form>

          {confessions.length === 0 ? (
            <div className="paper confess-card" style={{ marginTop: 18 }}>
              <p>No confessions posted yet. Be the first to drop one above!</p>
            </div>
          ) : (
            <div className="confess-grid">
              {confessions.map((c, idx) => (
                <ConfessionCard
                  key={c.id || idx}
                  confession={c}
                  number={confessions.length - idx}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: Publish Story, Photo, or Creative Work (Students Only) */}
      {!isTeacher && tab === 'submit' && (
        <section className="vault-sec">
          <h3>Publish to The Chronicle</h3>
          <p className="sub">
            Everything you post here automatically links to your profile ({currentUser.name}).
          </p>

          <form className="edit-form" onSubmit={handlePublish}>
            <div className="edit-row">
              <div className="field">
                <label>Section</label>
                <select
                  className="edit-input"
                  value={subForm.section}
                  onChange={(e) => {
                    const sec = e.target.value;
                    const defaultCat =
                      sec === 'creative' ? 'Poem' : sec === 'story' ? 'Campus Life' : 'Campus';
                    setSubForm({
                      ...subForm,
                      section: sec,
                      category: defaultCat,
                      visibility: 'all',
                      is_anonymous: false,
                    });
                  }}
                >
                  <option value="creative">Creative Work (Poem, Art, Essay)</option>
                  <option value="story">Story (Between the Bells)</option>
                  <option value="photo">Photo Gallery</option>
                </select>
              </div>

              <div className="field">
                <label>{subForm.section === 'photo' ? 'Photo Folder' : 'Category / Tag'}</label>
                {subForm.section === 'photo' ? (
                  <select
                    className="edit-input"
                    value={normalizePhotoFolderLabel(subForm.category)}
                    onChange={(e) => {
                      const folder = e.target.value;
                      setSubForm({
                        ...subForm,
                        category: folder,
                        visibility: folder === 'Memes' ? 'students' : 'all',
                        is_anonymous: folder === 'Memes' ? subForm.is_anonymous : false,
                      });
                    }}
                  >
                    {PHOTO_FOLDER_OPTIONS.map((folder) => (
                      <option key={folder} value={folder}>
                        {folder}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    className="edit-input"
                    placeholder="e.g. Poem, Sketch, Hostel Stories"
                    value={subForm.category}
                    onChange={(e) => setSubForm({ ...subForm, category: e.target.value })}
                  />
                )}
              </div>
            </div>

            {subForm.section === 'photo' && (() => {
              const folder = normalizePhotoFolderLabel(subForm.category);
              if (folder === 'Campus') {
                return (
                  <p className="field-hint photo-policy-note">
                    🌍 <strong>Campus</strong> photos are visible to everyone (students, teachers &amp; guests).
                  </p>
                );
              }
              const isMeme = folder === 'Memes';
              const audienceOptions = isMeme
                ? [
                    { k: 'students', lbl: '🎓 All Students (Default)' },
                    { k: 'boys', lbl: '👦 Boys only' },
                    { k: 'girls', lbl: '👧 Girls only' },
                  ]
                : [
                    { k: 'all', lbl: '🌍 All (Default)' },
                    { k: 'boys', lbl: '👦 Boys only' },
                    { k: 'girls', lbl: '👧 Girls only' },
                  ];
              return (
                <>
                  <div className="field photo-option-box">
                    <label>Who can see this {isMeme ? 'Meme' : `${folder} photo`}?</label>
                    <div className="choice-pills" role="group" aria-label="Photo visibility">
                      {audienceOptions.map((opt) => (
                        <button
                          key={opt.k}
                          type="button"
                          className={`choice-pill ${subForm.visibility === opt.k ? 'on' : ''}`}
                          onClick={() => setSubForm({ ...subForm, visibility: opt.k })}
                        >
                          {opt.lbl}
                        </button>
                      ))}
                    </div>
                    {isMeme && (
                      <small className="field-hint">
                        🔒 Hidden from teachers &amp; guests automatically.
                      </small>
                    )}
                  </div>

                  {isMeme && (
                    <div className="field photo-option-box">
                      <label>Meme Author Credit</label>
                      <div className="choice-pills" role="group" aria-label="Show name or stay anonymous">
                        <button
                          type="button"
                          className={`choice-pill ${!subForm.is_anonymous ? 'on' : ''}`}
                          onClick={() => setSubForm({ ...subForm, is_anonymous: false })}
                        >
                          👤 Show my name
                        </button>
                        <button
                          type="button"
                          className={`choice-pill ${subForm.is_anonymous ? 'on' : ''}`}
                          onClick={() => setSubForm({ ...subForm, is_anonymous: true })}
                        >
                          🎭 Stay anonymous
                        </button>
                      </div>
                    </div>
                  )}
                </>
              );
            })()}

            <div className="field">
              <label>{subForm.section === 'photo' ? 'Photo Caption' : 'Title'}</label>
              <input
                type="text"
                className="edit-input"
                placeholder={
                  subForm.section === 'photo'
                    ? 'e.g. Sunset after evening games'
                    : 'Give your piece a memorable title…'
                }
                value={subForm.section === 'photo' ? subForm.excerpt : subForm.title}
                onChange={(e) =>
                  subForm.section === 'photo'
                    ? setSubForm({ ...subForm, excerpt: e.target.value })
                    : setSubForm({ ...subForm, title: e.target.value })
                }
              />
            </div>

            <div className="edit-row">
              <div className="field">
                <PhotoUrlLabel
                  label={`Image URL ${subForm.section === 'photo' ? '(Required for photos)' : '(Optional)'}`}
                  onOpenHelp={() => setShowPhotoHelp(true)}
                />
                <input
                  type="url"
                  className="edit-input"
                  placeholder="https://..."
                  value={subForm.image_url}
                  onChange={(e) => setSubForm({ ...subForm, image_url: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Card Accent Color</label>
                <select
                  className="edit-input"
                  value={subForm.color_class}
                  onChange={(e) => setSubForm({ ...subForm, color_class: e.target.value })}
                >
                  <option value="c1">Royal Blue</option>
                  <option value="c2">Crimson Red</option>
                  <option value="c3">Emerald Green</option>
                  <option value="c4">Violet</option>
                  <option value="c5">Amber Gold</option>
                  <option value="c6">Teal</option>
                </select>
              </div>
            </div>

            {subForm.section !== 'photo' && (
              <>
                <div className="field">
                  <label>Short Summary / Excerpt</label>
                  <input
                    type="text"
                    className="edit-input"
                    placeholder="A 1-line hook shown on the magazine card…"
                    value={subForm.excerpt}
                    onChange={(e) => setSubForm({ ...subForm, excerpt: e.target.value })}
                  />
                </div>

                <div className="field">
                  <label>Full Story, Poem, or Essay</label>
                  <textarea
                    rows={5}
                    className="edit-input"
                    placeholder="Write your full piece here…"
                    value={subForm.content}
                    onChange={(e) => setSubForm({ ...subForm, content: e.target.value })}
                  />
                </div>
              </>
            )}

            <button type="submit" className="btn solid" disabled={publishing}>
              {publishing
                ? 'Publishing…'
                : subForm.section === 'photo' &&
                    normalizePhotoFolderLabel(subForm.category) === 'Memes' &&
                    subForm.is_anonymous
                  ? 'Publish Anonymously 🎭'
                  : 'Publish Under My Name ✨'}
            </button>
          </form>

          {myWorks.length > 0 && (
            <div style={{ marginTop: 28 }}>
              <h4>Your Published Works ({myWorks.length})</h4>
              <div className="log-list" style={{ marginTop: 12 }}>
                {myWorks.map((w) => (
                  <div className="log-item" key={w.id}>
                    <div className="log-main">
                      <strong>{w.title || w.excerpt || 'Untitled'}</strong>
                      <small>
                        {w.section.toUpperCase()}
                        {w.category ? ` · ${w.category}` : ''}
                        {w.visibility === 'boys'
                          ? ' · 👦 Boys only'
                          : w.visibility === 'girls'
                            ? ' · 👧 Girls only'
                            : w.visibility === 'students'
                              ? ' · 🎓 Students only'
                              : ''}
                        {w.is_anonymous ? ' · 🎭 Anonymous' : ''}
                      </small>
                    </div>
                    {!w.is_anonymous && (
                      <button
                        type="button"
                        className="btn small"
                        onClick={() => onOpenProfile(currentUser)}
                      >
                        On Profile
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Live Activity Feed (Students Only) */}
      {!isTeacher && tab === 'activity' && (
        <section className="vault-sec">
          <h3>Live Yearbook Updates</h3>
          <p className="sub">Recent changes recorded in the batch chronicle.</p>

          {activityLogs.length === 0 ? (
            <div className="paper confess-card">
              <p>No activity logs synced yet.</p>
            </div>
          ) : (
            <div className="log-list">
              {activityLogs.map((log, i) => {
                const fields = log.changed_fields ? Object.keys(log.changed_fields) : [];
                const matched = students.find(
                  (s) => clean(s.name).toLowerCase() === clean(log.student_name).toLowerCase()
                );
                return (
                  <div className="log-item" key={log.id || i}>
                    <div className="log-main">
                      <strong>{log.student_name}</strong>
                      <small>
                        {[log.house, log.roll_no ? `Roll ${log.roll_no}` : '', formatTimeAgo(log.updated_at)]
                          .filter(Boolean)
                          .join(' · ')}
                      </small>
                      {fields.length > 0 && (
                        <div className="log-tags">
                          {fields.slice(0, 5).map((f) => (
                            <span key={f} className="chip">
                              {f.replace(/_/g, ' ')}
                            </span>
                          ))}
                          {fields.length > 5 && <span className="chip">+{fields.length - 5} more</span>}
                        </div>
                      )}
                    </div>
                    {matched && (
                      <button
                        type="button"
                        className="btn small"
                        onClick={() => onOpenProfile(matched)}
                      >
                        View
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 5: Edit Profile Card (Teacher or Student) */}
      {tab === 'edit' && isTeacher && (
        <section className="vault-sec">
          <h3>Update Your Mentor Card</h3>
          <p className="sub">
            Customize your description, classroom catchphrase, favourite song, and message for Batch 2025–27.
          </p>

          <form className="edit-form" onSubmit={handleSave}>
            <strong style={{ display: 'block', fontSize: '1.02rem', color: 'var(--blue)' }}>
              1. Identity, Photo &amp; Emojis
            </strong>

            <div className="field">
              <PhotoUrlLabel
                label="Profile Picture URL"
                onOpenHelp={() => setShowPhotoHelp(true)}
              />
              <input
                type="url"
                className="edit-input"
                placeholder="https://..."
                value={form.photo_url}
                onChange={setField('photo_url')}
              />
            </div>

            <div className="edit-row">
              <div className="field">
                <label>Orbiting Avatar Emoji</label>
                <input
                  type="text"
                  maxLength={8}
                  className="edit-input"
                  placeholder="e.g. 🎓, 📘, ⚡"
                  value={form['pfp emoji']}
                  onChange={setField('pfp emoji')}
                />
              </div>
              <div className="field">
                <label>Quote Card Emoji</label>
                <input
                  type="text"
                  maxLength={8}
                  className="edit-input"
                  placeholder="e.g. 🌟, ✨, 🙏"
                  value={form.qt_emoji}
                  onChange={setField('qt_emoji')}
                />
              </div>
            </div>

            <div className="edit-row">
              <div className="field">
                <label>Subject</label>
                <input
                  type="text"
                  className="edit-input"
                  placeholder="e.g. Physics, Mathematics, Chemistry…"
                  value={form.subject}
                  onChange={setField('subject')}
                />
              </div>
              <div className="field">
                <label>Designation / Role</label>
                <input
                  type="text"
                  className="edit-input"
                  placeholder="e.g. PGT Physics · Housemaster"
                  value={form.designation}
                  onChange={setField('designation')}
                />
              </div>
            </div>

            <div className="edit-row">
              <div className="field">
                <label>House Affiliation</label>
                <input
                  type="text"
                  list="jnv-house-opts"
                  className="edit-input"
                  placeholder="Aravali, Nilgiri, Shivalik, Udaygiri"
                  value={form.house}
                  onChange={setField('house')}
                />
                <datalist id="jnv-house-opts">
                  <option value="Aravali" />
                  <option value="Nilgiri" />
                  <option value="Shivalik" />
                  <option value="Udaygiri" />
                </datalist>
              </div>
              <div className="field">
                <label>Instagram Handle (Optional)</label>
                <input
                  type="text"
                  className="edit-input"
                  placeholder="@username"
                  value={form.instagram}
                  onChange={setField('instagram')}
                />
              </div>
            </div>

            <div className="field">
              <label>One-Line Tagline (Shown in handwritten style)</label>
              <input
                type="text"
                className="edit-input"
                placeholder="e.g. Making complex concepts feel effortless."
                value={form.bio}
                onChange={setField('bio')}
              />
            </div>

            <div className="field">
              <label>Brief Description About You</label>
              <textarea
                rows={3}
                className="edit-input"
                placeholder="Write a short introduction about your journey at JNV Varanasi…"
                value={form.about_brief}
                onChange={setField('about_brief')}
              />
            </div>

            <EditSectionHeader
              title="2. Classroom & Mentorship"
              subtitle="Share your signature classroom dialogue, teaching mantra, and favourite topics."
            />

            <div className="field">
              <label>Iconic Classroom Dialogue / Catchphrase</label>
              <input
                type="text"
                className="edit-input"
                placeholder="e.g. Amplitude!, Focus on the basics…"
                value={form.signature_dialogue}
                onChange={setField('signature_dialogue')}
              />
            </div>

            <div className="field">
              <label>Teaching Mantra / Philosophy</label>
              <input
                type="text"
                className="edit-input"
                placeholder="e.g. Never stop asking why."
                value={form.teaching_philosophy}
                onChange={setField('teaching_philosophy')}
              />
            </div>

            <div className="field">
              <label>Favourite Topics to Teach (comma-separated)</label>
              <input
                type="text"
                className="edit-input"
                placeholder="e.g. Electromagnetism, Calculus, Organic Chemistry"
                value={form.favourite_topic}
                onChange={setField('favourite_topic')}
              />
            </div>

            <EditSectionHeader
              title="3. Beyond the Blackboard"
              subtitle="Favourite book, movie, song, and a fun fact outside the classroom."
            />

            <div className="edit-row">
              <div className="field">
                <label>Favourite Book</label>
                <input
                  type="text"
                  className="edit-input"
                  value={form.favourite_book}
                  onChange={setField('favourite_book')}
                />
              </div>
              <div className="field">
                <label>Favourite Movie</label>
                <input
                  type="text"
                  className="edit-input"
                  value={form.favourite_movie}
                  onChange={setField('favourite_movie')}
                />
              </div>
            </div>

            <div className="field">
              <label>Favourite Song</label>
              <input
                type="text"
                className="edit-input"
                value={form.favourite_song}
                onChange={setField('favourite_song')}
              />
            </div>

            <div className="edit-row">
              <div className="field">
                <label>YouTube Song Link (yt_link)</label>
                <input
                  type="url"
                  className="edit-input"
                  placeholder="https://youtu.be/..."
                  value={form.yt_link}
                  onChange={setField('yt_link')}
                />
              </div>
              <div className="field">
                <label>Song Start Timestamp (yt_time)</label>
                <input
                  type="text"
                  className="edit-input"
                  placeholder="e.g. 1:15"
                  value={form.yt_time}
                  onChange={setField('yt_time')}
                />
              </div>
            </div>

            <div className="field">
              <label>Favourite Quote</label>
              <textarea
                rows={2}
                className="edit-input"
                value={form.favourite_quote}
                onChange={setField('favourite_quote')}
              />
            </div>

            <div className="field">
              <label>Outside the Classroom (Revealed when students tap the flip card)</label>
              <input
                type="text"
                className="edit-input"
                placeholder="e.g. Love morning badminton, poetry, or travelling…"
                value={form.hidden_talent}
                onChange={setField('hidden_talent')}
              />
            </div>

            <EditSectionHeader
              title="4. Memories & Blessings for Batch 2025–27"
              subtitle="Your parting words for the graduating batch."
            />

            <div className="field">
              <label>Unforgettable Memory with Batch 2025–27</label>
              <textarea
                rows={2}
                className="edit-input"
                value={form.memorable_batch_moment}
                onChange={setField('memorable_batch_moment')}
              />
            </div>

            <div className="field">
              <label>Message &amp; Blessings for Students</label>
              <textarea
                rows={3}
                className="edit-input"
                placeholder="Write a heartfelt note for your students…"
                value={form.message_to_batch}
                onChange={setField('message_to_batch')}
              />
            </div>

            <SaveStatusBar
              saving={saving}
              isDirty={isDirty}
              saveStatus={saveStatus}
              submitLabel="Save Mentor Card ✨"
              onReset={handleResetForm}
              onViewProfile={() => onOpenProfile(currentUser)}
              onClearStatus={() => setSaveStatus(null)}
            />
          </form>
        </section>
      )}

      {tab === 'edit' && !isTeacher && (
        <section className="vault-sec">
          <h3>Update Your Yearbook Card</h3>
          <p className="sub">
            Edit anything on your cosmic profile page. Leave any field blank to hide that block.
          </p>

          <form className="edit-form" onSubmit={handleSave}>
            <strong style={{ display: 'block', fontSize: '1.02rem', color: 'var(--blue)' }}>
              1. Identity, Photo &amp; Emojis
            </strong>

            <div className="field">
              <PhotoUrlLabel
                label="Profile Picture URL"
                onOpenHelp={() => setShowPhotoHelp(true)}
              />
              <input
                type="url"
                className="edit-input"
                placeholder="https://..."
                value={form.photo_url}
                onChange={setField('photo_url')}
              />
            </div>

            <div className="edit-row">
              <div className="field">
                <label>Orbiting Avatar Emoji</label>
                <input
                  type="text"
                  maxLength={8}
                  className="edit-input"
                  placeholder="e.g. 🌕, 🚀, 🦋"
                  value={form['pfp emoji']}
                  onChange={setField('pfp emoji')}
                />
              </div>
              <div className="field">
                <label>Quote Card Emoji</label>
                <input
                  type="text"
                  maxLength={8}
                  className="edit-input"
                  placeholder="e.g. 🌸, ✨, 💙"
                  value={form.qt_emoji}
                  onChange={setField('qt_emoji')}
                />
              </div>
            </div>

            <div className="edit-row">
              <div className="field">
                <label>Instagram Handle</label>
                <input
                  type="text"
                  className="edit-input"
                  placeholder="@username"
                  value={form.instagram}
                  onChange={setField('instagram')}
                />
              </div>
              <div className="field">
                <label>House</label>
                <input
                  type="text"
                  list="jnv-house-opts"
                  className="edit-input"
                  placeholder="Aravali, Nilgiri, Shivalik, Udaygiri"
                  value={form.house}
                  onChange={setField('house')}
                />
                <datalist id="jnv-house-opts">
                  <option value="Aravali" />
                  <option value="Nilgiri" />
                  <option value="Shivalik" />
                  <option value="Udaygiri" />
                </datalist>
              </div>
            </div>

            <div className="edit-row">
              <div className="field">
                <label>Class</label>
                <input
                  type="text"
                  className="edit-input"
                  placeholder="12"
                  value={form.class}
                  onChange={setField('class')}
                />
              </div>
              <div className="field">
                <label>Section / Stream</label>
                <input
                  type="text"
                  list="jnv-sec-opts"
                  className="edit-input"
                  placeholder="Maths / Bio / A / B"
                  value={form.section}
                  onChange={setField('section')}
                />
                <datalist id="jnv-sec-opts">
                  <option value="Maths" />
                  <option value="Bio" />
                </datalist>
              </div>
            </div>

            <div className="field birthday-field">
              <label htmlFor="edit-birthday">🎂 Add Your Birthday</label>
              <input
                id="edit-birthday"
                type="date"
                className="edit-input"
                value={form.birthday}
                onChange={setField('birthday')}
              />
              <small className="field-hint">
                Friends who like your profile will get a birthday reminder in their Inbox.
              </small>
            </div>

            <div className="field">
              <label htmlFor="edit-roll-no">Roll No.</label>
              <input
                id="edit-roll-no"
                type="text"
                className="edit-input"
                placeholder="e.g. 14"
                value={form.roll_no}
                onChange={setField('roll_no')}
              />
            </div>

            <div className="field">
              <label>Bio (Line 1 appears in handwritten style; extra lines appear below)</label>
              <textarea
                rows={3}
                className="edit-input"
                value={form.bio}
                onChange={setField('bio')}
                placeholder="Write a short bio about yourself…"
              />
            </div>

            <EditSectionHeader
              title="2. Academics & Dreams"
              subtitle="Separate multiple subjects or achievements with commas."
            />

            <div className="field">
              <label>Future Goal</label>
              <input
                type="text"
                className="edit-input"
                placeholder="e.g. Software Engineer, Doctor, IAS Officer…"
                value={form.future_goal}
                onChange={setField('future_goal')}
              />
            </div>

            <div className="field">
              <label>Favourite Subjects (comma-separated)</label>
              <input
                type="text"
                className="edit-input"
                placeholder="e.g. Physics, Mathematics, Computer Science"
                value={form.favourite_subject}
                onChange={setField('favourite_subject')}
              />
            </div>

            <div className="field">
              <label>Achievements (comma-separated)</label>
              <input
                type="text"
                className="edit-input"
                placeholder="e.g. Regional Volleyball, Science Olympiad"
                value={form.achievements}
                onChange={setField('achievements')}
              />
            </div>

            <EditSectionHeader
              title="3. Hobbies & Interests"
              subtitle="Separate multiple items with commas."
            />

            <div className="edit-row">
              <div className="field">
                <label>Hobbies</label>
                <input
                  type="text"
                  className="edit-input"
                  placeholder="e.g. Sketching, Guitar, Reading"
                  value={form.hobbies}
                  onChange={setField('hobbies')}
                />
              </div>
              <div className="field">
                <label>Interests</label>
                <input
                  type="text"
                  className="edit-input"
                  placeholder="e.g. Astrophysics, Cinema, Coding"
                  value={form.interests}
                  onChange={setField('interests')}
                />
              </div>
            </div>

            <EditSectionHeader
              title="4. Favourites, Song & Hidden Talent"
              subtitle="Add a YouTube link & timestamp so classmates can play your track on your page."
            />

            <div className="edit-row">
              <div className="field">
                <label>Favourite Book</label>
                <input
                  type="text"
                  className="edit-input"
                  value={form.favourite_book}
                  onChange={setField('favourite_book')}
                />
              </div>
              <div className="field">
                <label>Favourite Movie</label>
                <input
                  type="text"
                  className="edit-input"
                  value={form.favourite_movie}
                  onChange={setField('favourite_movie')}
                />
              </div>
            </div>

            <div className="field">
              <label>Favourite Song</label>
              <input
                type="text"
                className="edit-input"
                value={form.favourite_song}
                onChange={setField('favourite_song')}
              />
            </div>

            <div className="edit-row">
              <div className="field">
                <label>YouTube Song Link (yt_link)</label>
                <input
                  type="url"
                  className="edit-input"
                  placeholder="https://youtu.be/..."
                  value={form.yt_link}
                  onChange={setField('yt_link')}
                />
              </div>
              <div className="field">
                <label>Song Start Timestamp (yt_time)</label>
                <input
                  type="text"
                  className="edit-input"
                  placeholder="e.g. 1:33"
                  value={form.yt_time}
                  onChange={setField('yt_time')}
                />
              </div>
            </div>

            <div className="field">
              <label>Favourite Quote</label>
              <textarea
                rows={2}
                className="edit-input"
                value={form.favourite_quote}
                onChange={setField('favourite_quote')}
              />
            </div>

            <div className="field">
              <label>Hidden Talent (revealed when classmates tap the flip card)</label>
              <input
                type="text"
                className="edit-input"
                placeholder="e.g. Can mimic every teacher, Beatboxing…"
                value={form.hidden_talent}
                onChange={setField('hidden_talent')}
              />
            </div>

            <EditSectionHeader
              title="5. Navodaya Diaries"
              subtitle="Your timeline of memories from JNV."
            />

            <div className="field">
              <label>What Navodaya Means to Me</label>
              <textarea
                rows={2}
                className="edit-input"
                value={form.navodaya_means}
                onChange={setField('navodaya_means')}
              />
            </div>

            <div className="field">
              <label>Favourite JNV Memory</label>
              <textarea
                rows={2}
                className="edit-input"
                value={form.favourite_jnv_memory}
                onChange={setField('favourite_jnv_memory')}
              />
            </div>

            <div className="field">
              <label>What I’ll Miss</label>
              <input
                type="text"
                className="edit-input"
                value={form.what_i_will_miss}
                onChange={setField('what_i_will_miss')}
              />
            </div>

            <div className="edit-row">
              <div className="field">
                <label>Favourite Teacher</label>
                <input
                  type="text"
                  className="edit-input"
                  value={form.favourite_teacher}
                  onChange={setField('favourite_teacher')}
                />
              </div>
              <div className="field">
                <label>Why? (Favourite Teacher Reason)</label>
                <input
                  type="text"
                  className="edit-input"
                  value={form.favourite_teacher_reason}
                  onChange={setField('favourite_teacher_reason')}
                />
              </div>
            </div>

            <div className="field">
              <label>How JNV Changed Me</label>
              <textarea
                rows={2}
                className="edit-input"
                value={form.how_jnv_changed_me}
                onChange={setField('how_jnv_changed_me')}
              />
            </div>

            <EditSectionHeader
              title="6. One More Thing…"
              subtitle="Closing sign-off card near the bottom of your profile."
            />

            <div className="field">
              <label>One More Thing — Headline</label>
              <input
                type="text"
                className="edit-input"
                placeholder="e.g. Bas itna hi!"
                value={form.anything_else}
                onChange={setField('anything_else')}
              />
            </div>

            <div className="field">
              <label>One More Thing — Note</label>
              <textarea
                rows={3}
                className="edit-input"
                value={form.anything_else_brief}
                onChange={setField('anything_else_brief')}
              />
            </div>

            <SaveStatusBar
              saving={saving}
              isDirty={isDirty}
              saveStatus={saveStatus}
              submitLabel="Save All Changes ✨"
              onReset={handleResetForm}
              onViewProfile={() => onOpenProfile(currentUser)}
              onClearStatus={() => setSaveStatus(null)}
            />
          </form>
        </section>
      )}

      <PhotoHelpModal open={showPhotoHelp} onClose={() => setShowPhotoHelp(false)} />
    </main>
  );
}
