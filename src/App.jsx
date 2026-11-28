import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';
import StudentProfile from './StudentProfile.jsx';
import LoginPage from './LoginPage.jsx';
import ExclusiveVault from './ExclusiveVault.jsx';
import './App.css';

// Publishable key: safe to ship, but keep Row Level Security ON (public = read-only) for the student table.
const supabase = createClient('https://pzplzdgdlnjfwbklxbfd.supabase.co', 'sb_publishable_N3pli21Nl9PtLXeFkiuizg_W5Aw5MpM');

const FONTS =
  'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Caveat:wght@600;700&display=swap';
const IMG = (id, w = 800) => `https://images.unsplash.com/${id}?q=75&w=${w}&auto=format&fit=crop`;
const sized = (u, w) => (u && u.includes('unsplash.com') ? u.replace(/([?&])w=\d+/, `$1w=${w}`) : u);
const hide = (e) => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement.classList.add('noimg'); };

const siteData = {
  meta: {
    brand: 'The Chronicle',
    note: 'JNV Varanasi, 2025–26, with love',
    sticker: 'Edition 2025–26',
    headline: ['A year', 'worth', 'keeping.'],
    lede: 'A magazine of the people, places, and quiet spaces between the bells that made our school days ours.',
    cover: IMG('photo-1503676260728-1c00da094a0b', 1400),
    footerBye: 'The year ends.',
    footerSign: 'The memories don’t.',
    finePrint: 'Made with love by JNV Varanasi, Edition 2025–26.',
    submitUrl: '',
  },
  contents: [
    { p: '02', t: 'A note from us', to: 'note' },
    { p: '04', t: 'The faces of the batch', to: 'people-preview' },
    { p: '08', t: 'Stories from between the bells', to: 'stories' },
    { p: '12', t: 'Moments we kept', to: 'photos' },
    { p: '16', t: 'Poems, essays and sketches', to: 'creative' },
  ],
  wallScribbles: [
    { text: 'stay in touch!!', color: '#E8384F', rotate: '-4deg', size: '2.1rem' },
    { text: 'mess menu says ‘special’', color: '#12A150', rotate: '3deg' },
    { text: 'last bench gang', color: '#8A4DFF', rotate: '-2deg' },
    { text: '5:30 AM PT whistle', color: '#E5780A', rotate: '4deg', size: '1.95rem' },
    { text: 'Page 47, open it silently', color: '#3B6CFF', rotate: '-3deg' },
    { text: 'second family', color: '#D6338A', rotate: '2deg' },
    { text: 'hostel charger = public property', color: '#0E8FA6', rotate: '-3deg', size: '1.9rem' },
    { text: 'don’t forget us', color: '#E8384F', rotate: '3deg' },
    { text: 'see you at the reunion', color: '#12A150', rotate: '-2deg' },
  ],
  intro: {
    greeting: 'Dear reader,',
    paragraphs: [
      'This wasn’t just another academic year. It was mornings that started too early, classrooms that got too loud, games that lasted longer than planned, and a hundred small moments nobody thought they’d remember.',
      'Twelve years of tiffin boxes, borrowed notebooks, and corridor laughter are turning into memories, and we didn’t want them to fade into a group chat that slowly goes quiet.',
      'So we made this: a small magazine of us. Our faces, our stories, our campus, and everything we created between the bells.',
    ],
    signOff: 'JNV Varanasi, with love',
  },
  peopleFallback: [
    { id: 1, name: 'Aarav Sharma', role: 'School Captain', roll_no: 1, house: 'Shivalik', quote: 'lead by example' },
    { id: 2, name: 'Neha Verma', role: 'Sports Secretary', roll_no: 3, house: 'Nilgiri', quote: 'leave it on the field' },
    { id: 3, name: 'Vikram R.', role: 'Cultural Secretary', roll_no: 4, house: 'Udaygiri', quote: 'art speaks' },
    { id: 4, name: 'Ishita M.', role: 'Class XII', roll_no: 5, house: 'Aravali', quote: 'five more minutes' },
  ],
  stories: [
    {
      id: 1,
      title: 'The Quiet Before the Bell',
      category: 'Campus Life',
      author: 'Ananya S., Class XI',
      excerpt: 'At 5:30 AM, before the PT whistle blows, the campus belongs to the fog and the early risers.',
      fullText:
        'At 5:30 AM, before the PT whistle blows across the ground, JNV Varanasi belongs entirely to the winter fog and the early risers. The corridors still hold the echo of last night’s whispered exam prep, the mess chimney sends up its first curl of smoke, and for fifteen quiet minutes, five hundred teenagers share the same stillness before the morning bell sets everything in motion.',
      image: IMG('photo-1503676260728-1c00da094a0b'),
      colorClass: 'c6',
    },
    {
      id: 2,
      title: 'Mess Duty Memoirs',
      category: 'Hostel Stories',
      author: 'Rahul M., Class XII',
      excerpt: 'Serving hundreds of students teaches you more about management than any textbook ever could.',
      fullText:
        'From counting steel plates at 6:45 AM to negotiating extra gulab jamuns on Sunday afternoon, mess duty is a rite of passage every Navodayan remembers. You learn logistics, diplomacy, and how to spot a friend trying to sneak back into the line twice.',
      image: IMG('photo-1555939594-58d7cb561ad1'),
      colorClass: 'c5',
    },
    {
      id: 3,
      title: 'Beyond the Whiteboard',
      category: 'Academics',
      author: 'Priya V., Class X',
      excerpt: 'When the syllabus ends, the real learning begins. A look at our late-night study circles.',
      fullText:
        'Long after night prep officially ends, the real peer-teaching happens in hostel rooms with half-charged emergency lamps, borrowed NCERT margins, and someone insisting that one quick cup of Maggi will solve organic chemistry.',
      image: IMG('photo-1497633762265-9d179a990aa6'),
      colorClass: 'c2',
    },
  ],
  photos: [
    { caption: 'the last assembly', image: IMG('photo-1497633762265-9d179a990aa6'), color: 'c6' },
    { caption: 'mess, 7:15 sharp', image: IMG('photo-1555939594-58d7cb561ad1'), color: 'c5' },
    { caption: 'evening games', color: 'c3' },
    { caption: 'hostel corridor', color: 'c4' },
    { caption: 'the back bench', color: 'c2' },
  ],
  creativeWorks: [
    { category: 'Poem', title: 'The Last Bell', excerpt: '“The bell still rings inside my head, long after the corridors have emptied.”', author: 'JNV Student' },
    { category: 'Short story', title: 'The Missing Spoon', excerpt: '“In a hostel of five hundred residents, every steel spoon has a secret life of its own.”', author: 'JNV Student' },
    { category: 'Illustration', title: 'Courtyard at Dusk', excerpt: 'Pencil and watercolour, sketched between evening games and night prep.', author: 'JNV Student', artColor: 'c5' },
    { category: 'Essay', title: 'On Sharing a Room with Fifty People', excerpt: '“You can live with five hundred people and somehow still lose your own toothpaste.”', author: 'JNV Student' },
  ],
};

const badgeColors = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'];
const links = [['Home', '#top', 'home'], ['People', '#people', 'people'], ['Stories', '#stories'], ['Photos', '#photos'], ['Creative', '#creative']];

const SESSION_KEY = 'chronicle_student_session_id';

const getPhotoUrl = (p) => {
  const u = p?.image_url || p?.photo_url || p?.avatar_url || p?.photo || p?.image;
  return typeof u === 'string' && u.trim() !== '' ? u.trim() : null;
};

const getRollNumber = (p) => {
  const r = p?.roll_no ?? p?.roll ?? p?.rollNo ?? p?.roll_number ?? p?.rollnumber;
  if (r === null || r === undefined || String(r).trim() === '') return null;
  const n = Number(r);
  return Number.isFinite(n) ? String(Math.trunc(n)) : String(r).trim();
};

const getHouseClass = (house) => {
  const h = String(house || '').trim().toLowerCase();
  if (h.includes('aravali')) return 'house-aravali';
  if (h.includes('nilgiri')) return 'house-nilgiri';
  if (h.includes('shivalik')) return 'house-shivalik';
  if (h.includes('udaygiri')) return 'house-udaygiri';
  return '';
};

const getStudentSlug = (p) => String(p?.id ?? p?.name ?? '').trim();

const stripSecret = (student) => {
  if (!student) return null;
  const { password: _pw, ...safe } = student;
  return safe;
};

const sortStudents = (list) =>
  [...list].sort((a, b) => {
    const pa = getPhotoUrl(a) ? 1 : 0;
    const pb = getPhotoUrl(b) ? 1 : 0;
    if (pa !== pb) return pb - pa;
    return (a?.name || '').trim().localeCompare((b?.name || '').trim(), undefined, { sensitivity: 'base' });
  });

const tagline = (p) => p.quote || p.favourite_quote || 'batch of 2025–26';

function Photo({ person, w }) {
  const [bad, setBad] = useState(false);
  useEffect(() => { setBad(false); }, [person?.id, person?.photo_url]);
  const url = bad ? null : getPhotoUrl(person);
  return url ? (
    <img src={sized(url, w)} alt={person.name} loading="lazy" decoding="async" onError={() => setBad(true)} />
  ) : (
    <b>{(person.name || '?').charAt(0).toUpperCase()}</b>
  );
}

function StudentCard({ person, index, onSelect }) {
  const roll = getRollNumber(person);
  const sub =
    [person.role || (person.class ? `Class ${person.class}` : ''), roll ? `Roll ${roll}` : ''].filter(Boolean).join(', ') ||
    'JNV Varanasi';
  const slug = encodeURIComponent(getStudentSlug(person));
  return (
    <a
      className="id"
      href={`#profile/${slug}`}
      onClick={(e) => {
        e.preventDefault();
        onSelect(person);
      }}
    >
      <i className="slot" />
      <div className={`ph ${badgeColors[index % badgeColors.length]}`}><Photo person={person} w={400} /></div>
      <strong>{person.name}</strong>
      <small>{sub}</small>
      <em>{tagline(person)}</em>
    </a>
  );
}

const Skeletons = ({ n }) =>
  Array.from({ length: n }, (_, i) => (
    <div className="id sk" key={i} aria-hidden="true">
      <i className="slot" /><div className="blk" /><i className="l" /><i className="l s" />
    </div>
  ));

export default function App() {
  const m = siteData.meta;
  const [peopleData, setPeopleData] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [toast, setToast] = useState('');
  const [toastOn, setToastOn] = useState(false);
  const [returnHash, setReturnHash] = useState('people');

  // Auth & Topbar User Menu state
  const [currentUserId, setCurrentUserId] = useState(() => {
    try { return localStorage.getItem(SESSION_KEY) || ''; } catch { return ''; }
  });
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [topPfpBad, setTopPfpBad] = useState(false);
  const [readerItem, setReaderItem] = useState(null);

  const wallRef = useRef(null);
  const userMenuRef = useRef(null);

  const [theme, setTheme] = useState(() => {
    try { const s = localStorage.getItem('theme'); if (s) return s; } catch {}
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch {}
  }, [theme]);

  // Hash router: #profile/<id>, #login, #vault, #vault/edit, #people, or #top
  const readHash = () => window.location.hash.replace(/^#\/?/, '');
  const [hash, setHash] = useState(readHash);
  useEffect(() => {
    const f = () => {
      setHash(readHash());
      setUserMenuOpen(false);
    };
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);

  const isProfile = hash.startsWith('profile/');
  const isVault = hash === 'vault' || hash.startsWith('vault/');
  const vaultTab = hash.startsWith('vault/') ? hash.slice('vault/'.length) : 'confessions';
  const profileSlug = isProfile ? decodeURIComponent(hash.slice('profile/'.length)) : null;
  const page = isProfile
    ? 'profile'
    : hash === 'login'
      ? 'login'
      : isVault
        ? 'vault'
        : hash === 'people'
          ? 'people'
          : 'home';

  useEffect(() => {
    if (page === 'profile') return undefined;
    if (page === 'people' || page === 'login' || page === 'vault' || !hash || hash === 'top') {
      window.scrollTo({ top: 0 });
      return undefined;
    }
    const t = setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' }), 30);
    return () => clearTimeout(t);
  }, [hash, page]);

  // Close PFP dropdown on outside click/tap or Escape
  useEffect(() => {
    if (!userMenuOpen) return undefined;
    const onPointerDown = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setUserMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [userMenuOpen]);

  // Fetch students from Supabase
  useEffect(() => {
    (async () => {
      try {
        const { data, error } = await supabase.from('student').select('*');
        if (error) throw error;
        setPeopleData(data && data.length ? data : siteData.peopleFallback);
      } catch (err) {
        console.error('Could not load students:', err);
        setPeopleData(siteData.peopleFallback);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Fetch activity logs when logged in
  useEffect(() => {
    if (!currentUserId) {
      setActivityLogs([]);
      return;
    }
    (async () => {
      try {
        const { data, error } = await supabase
          .from('activity_logs')
          .select('*')
          .order('updated_at', { ascending: false })
          .limit(25);
        if (!error && data) setActivityLogs(data);
      } catch (err) {
        console.error('Could not load activity logs:', err);
      }
    })();
  }, [currentUserId]);

  const currentUser = useMemo(() => {
    if (!currentUserId) return null;
    const found = peopleData.find((p) => String(p.id) === String(currentUserId));
    return stripSecret(found);
  }, [peopleData, currentUserId]);

  useEffect(() => { setTopPfpBad(false); }, [currentUser?.id, currentUser?.photo_url]);

  const people = useMemo(() => sortStudents(peopleData.map(stripSecret)), [peopleData]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return people;
    return people.filter((p) =>
      [p.name, p.role, p.class, p.section, p.house, getRollNumber(p)].some((v) =>
        String(v || '').toLowerCase().includes(q)
      )
    );
  }, [people, query]);

  const activeList = returnHash === 'people' && query.trim() ? filtered : people;
  const activeProfileIndex = useMemo(() => {
    if (!profileSlug) return -1;
    const idx = activeList.findIndex((p) => getStudentSlug(p) === profileSlug);
    if (idx !== -1) return idx;
    return people.findIndex((p) => getStudentSlug(p) === profileSlug);
  }, [profileSlug, activeList, people]);

  const activeProfileList =
    profileSlug && activeList.some((p) => getStudentSlug(p) === profileSlug) ? activeList : people;
  const activePerson = activeProfileIndex >= 0 ? activeProfileList[activeProfileIndex] : null;

  useEffect(() => {
    if (page === 'profile' && activePerson) {
      document.title = `${activePerson.name} · Navodaya Profile`;
    } else if (page === 'login') {
      document.title = `Student Login · ${m.brand}`;
    } else if (page === 'vault') {
      document.title = `Batch Vault · ${m.brand}`;
    } else {
      document.title = `${m.brand}: JNV Varanasi, Edition 2025–26`;
    }
    if (!document.querySelector(`link[href="${FONTS}"]`)) {
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = FONTS;
      document.head.appendChild(l);
    }
  }, [page, activePerson, m.brand]);

  const say = useCallback((msg) => {
    setToast(msg);
    setToastOn(true);
  }, []);

  useEffect(() => {
    if (!toastOn) return undefined;
    const t = setTimeout(() => setToastOn(false), 2600);
    return () => clearTimeout(t);
  }, [toastOn, toast]);

  const handleLoginSuccess = async (candidate, enteredPassword) => {
    let validRecord = null;

    try {
      const { data, error } = await supabase
        .from('student')
        .select('*')
        .eq('id', candidate.id)
        .single();
      if (!error && data) {
        validRecord = data;
      }
    } catch {}

    if (!validRecord) {
      validRecord = peopleData.find((p) => String(p.id) === String(candidate.id));
    }

    const dbPassword = String(validRecord?.password || '').trim();
    if (!dbPassword || dbPassword !== enteredPassword) {
      throw new Error('Wrong password. Please enter your exact assigned keyword.');
    }

    const idStr = String(validRecord.id);
    setCurrentUserId(idStr);
    try { localStorage.setItem(SESSION_KEY, idStr); } catch {}
    say(`Welcome back, ${validRecord.name.split(' ')[0]}! ✨`);
    window.location.hash = 'vault';
  };

  const handleLogout = useCallback(() => {
    setCurrentUserId('');
    setUserMenuOpen(false);
    try { localStorage.removeItem(SESSION_KEY); } catch {}
    say('Signed out');
    if (window.location.hash.startsWith('#vault')) {
      window.location.hash = 'top';
    }
  }, [say]);

  const handleUpdateOwnProfile = async (updates) => {
    if (!currentUser) return;
    try {
      const { error } = await supabase
        .from('student')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', currentUser.id);
      if (error) throw error;
      setPeopleData((prev) =>
        prev.map((row) => (String(row.id) === String(currentUser.id) ? { ...row, ...updates } : row))
      );
      say('Yearbook profile updated! ✨');
    } catch (err) {
      console.warn('Database update blocked by RLS, applying locally:', err);
      setPeopleData((prev) =>
        prev.map((row) => (String(row.id) === String(currentUser.id) ? { ...row, ...updates } : row))
      );
      say('Saved to your session view ✨');
    }
  };

  const openProfile = useCallback((person, fromSection) => {
    setUserMenuOpen(false);
    setReturnHash(fromSection);
    window.location.hash = `profile/${encodeURIComponent(getStudentSlug(person))}`;
  }, []);

  const closeProfile = useCallback(() => {
    window.location.hash = returnHash || 'top';
  }, [returnHash]);

  const stepProfile = useCallback(
    (dir) => {
      if (!activeProfileList.length || activeProfileIndex < 0) return;
      const nextIdx = (activeProfileIndex + dir + activeProfileList.length) % activeProfileList.length;
      const nextPerson = activeProfileList[nextIdx];
      window.location.hash = `profile/${encodeURIComponent(getStudentSlug(nextPerson))}`;
    },
    [activeProfileList, activeProfileIndex]
  );

  // Wall scribbles animation
  useEffect(() => {
    const el = wallRef.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) { el.classList.add('in'); return undefined; }
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { el.classList.add('in'); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [page]);

  const openStory = (story) => (e) => {
    e.preventDefault();
    if (!currentUser) {
      say('Log in with your batch password to read full stories 🔒');
      return;
    }
    setReaderItem({ type: 'story', ...story });
  };

  const openPhoto = (photo) => (e) => {
    e.preventDefault();
    if (!currentUser) {
      say('Log in with your batch password to view full gallery photos 🔒');
      return;
    }
    setReaderItem({ type: 'photo', ...photo });
  };

  // Full-screen Cosmic Student Profile Page
  if (page === 'profile' && activePerson) {
    return (
      <StudentProfile
        person={activePerson}
        index={activeProfileIndex}
        total={activeProfileList.length}
        theme={theme}
        currentUser={currentUser}
        onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        onOpenMyProfile={() => currentUser && openProfile(currentUser, 'people')}
        onOpenVault={(tabName) => {
          window.location.hash = tabName ? `vault/${tabName}` : 'vault';
        }}
        onOpenPeople={() => {
          window.location.hash = 'people';
        }}
        onOpenLogin={() => {
          window.location.hash = 'login';
        }}
        onLogout={handleLogout}
        onBack={closeProfile}
        onStep={stepProfile}
      />
    );
  }

  const [feature, ...minis] = siteData.stories;
  const navLink = ([label, href, pg]) => (
    <a key={label} href={href} className={pg && pg === page ? 'on' : ''}>{label}</a>
  );
  const topPfpUrl = currentUser && !topPfpBad ? getPhotoUrl(currentUser) : null;
  const currentUserRoll = currentUser ? getRollNumber(currentUser) : null;

  return (
    <div id="top" className="app">
      <header className="bar">
        <div className="wrap">
          <a className="brand" href="#top">{m.brand}</a>
          <nav aria-label="Main">
            {links.slice(1).map(navLink)}
            <a href={currentUser ? '#vault' : '#login'} className={page === 'vault' ? 'on' : ''}>
              {currentUser ? 'Vault ✨' : 'Vault 🔒'}
            </a>
          </nav>

          {/* Right-side Header Actions: Theme Button on Left, PFP / Login on Right */}
          <div className="bar-actions">
            <button
              type="button"
              className="theme"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              <span>{theme === 'dark' ? '☀' : '☾'}</span>
            </button>

            {currentUser ? (
              <div className="user-menu-wrap" ref={userMenuRef}>
                <button
                  type="button"
                  className={`pfp-btn ${userMenuOpen ? 'open' : ''}`}
                  onClick={() => setUserMenuOpen((o) => !o)}
                  aria-expanded={userMenuOpen}
                  aria-haspopup="menu"
                  aria-label={`${currentUser.name} account menu`}
                  title={currentUser.name}
                >
                  {topPfpUrl ? (
                    <img
                      src={topPfpUrl}
                      alt={currentUser.name}
                      onError={() => setTopPfpBad(true)}
                    />
                  ) : (
                    <span>{currentUser.name.charAt(0).toUpperCase()}</span>
                  )}
                  <i className="pfp-dot" aria-hidden="true" />
                </button>

                {userMenuOpen && (
                  <div className="user-dropdown" role="menu">
                    <div className="ud-head">
                      <div className="ud-av">
                        {topPfpUrl ? (
                          <img src={topPfpUrl} alt="" />
                        ) : (
                          <span>{currentUser.name.charAt(0).toUpperCase()}</span>
                        )}
                      </div>
                      <div className="ud-info">
                        <strong>{currentUser.name}</strong>
                        <div className="ud-badges">
                          {currentUser.house && (
                            <span className={`ud-pill ${getHouseClass(currentUser.house)}`}>
                              {currentUser.house}
                            </span>
                          )}
                          <span className="ud-pill">
                            XII {currentUser.section || ''}{currentUserRoll ? ` · #${currentUserRoll}` : ''}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="ud-list">
                      <button
                        type="button"
                        role="menuitem"
                        className="ud-item"
                        onClick={() => openProfile(currentUser, page === 'home' ? 'top' : page)}
                      >
                        <span className="ud-ico">✨</span>
                        <span className="ud-txt">
                          <b>My Cosmic Profile</b>
                          <small>View your full yearbook page</small>
                        </span>
                        <span className="ud-arr">›</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        className="ud-item"
                        onClick={() => {
                          setUserMenuOpen(false);
                          window.location.hash = 'vault/edit';
                        }}
                      >
                        <span className="ud-ico">✍️</span>
                        <span className="ud-txt">
                          <b>Edit My Card</b>
                          <small>Bio, quote, song &amp; confession</small>
                        </span>
                        <span className="ud-arr">›</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        className="ud-item"
                        onClick={() => {
                          setUserMenuOpen(false);
                          window.location.hash = 'vault';
                        }}
                      >
                        <span className="ud-ico">🔐</span>
                        <span className="ud-txt">
                          <b>Batch Vault</b>
                          <small>Confessions, Wrapped &amp; live feed</small>
                        </span>
                        <span className="ud-arr">›</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        className="ud-item"
                        onClick={() => {
                          setUserMenuOpen(false);
                          window.location.hash = 'people';
                        }}
                      >
                        <span className="ud-ico">🎓</span>
                        <span className="ud-txt">
                          <b>All Classmates</b>
                          <small>Browse all {people.length} batchmates</small>
                        </span>
                        <span className="ud-arr">›</span>
                      </button>
                    </div>

                    <div className="ud-foot">
                      <button type="button" role="menuitem" className="ud-item ud-out" onClick={handleLogout}>
                        <span className="ud-ico">🚪</span>
                        <span className="ud-txt">
                          <b>Log Out</b>
                          <small>Sign out of {currentUser.name.split(' ')[0]}</small>
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <a
                href="#login"
                className={`login-btn ${page === 'login' ? 'on' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  window.location.hash = 'login';
                }}
              >
                Login
              </a>
            )}
          </div>
        </div>
      </header>

      {page === 'login' ? (
        <LoginPage
          students={peopleData}
          loading={loading}
          onLoginSuccess={handleLoginSuccess}
          onBack={() => { window.location.hash = 'top'; }}
        />
      ) : page === 'vault' ? (
        currentUser ? (
          <ExclusiveVault
            currentUser={currentUser}
            students={people}
            activityLogs={activityLogs}
            initialTab={vaultTab}
            onOpenProfile={(student) => openProfile(student, 'vault')}
            onUpdateProfile={handleUpdateOwnProfile}
            onLogout={handleLogout}
            onBack={() => { window.location.hash = 'top'; }}
          />
        ) : (
          <LoginPage
            students={peopleData}
            loading={loading}
            onLoginSuccess={handleLoginSuccess}
            onBack={() => { window.location.hash = 'top'; }}
          />
        )
      ) : page === 'people' ? (
        <main className="wrap page">
          <a href="#top" className="btn small">← Back to magazine</a>
          <p className="note">{loading ? 'the whole batch' : `${people.length} faces, A to Z`}</p>
          <h2>People</h2>
          <p className="sub">Everyone who made these years. Tap any picture to open their full profile.</p>
          <input
            type="search"
            className="search-bar"
            placeholder="Search by name, roll number, house or class…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search students"
          />
          {loading ? (
            <div className="people"><Skeletons n={6} /></div>
          ) : filtered.length === 0 ? (
            <p className="sub">No one by that name yet. Try a first name or a roll number.</p>
          ) : (
            <div className="people">
              {filtered.map((p, i) => (
                <StudentCard
                  key={p.id || `${p.name}-${i}`}
                  person={p}
                  index={i}
                  onSelect={(student) => openProfile(student, 'people')}
                />
              ))}
            </div>
          )}
        </main>
      ) : (
        <main>
          <section className="hero">
            <div className="cover ph c1">
              {m.cover && <img src={sized(m.cover, 1400)} alt="" onError={hide} />}
              <span className="sticker">{m.sticker}</span>
              <div className="in">
                <p className="note">{m.note}</p>
                <h1>
                  {m.headline.map((line, i) => (
                    <React.Fragment key={line}>{line}{i < m.headline.length - 1 && <br />}</React.Fragment>
                  ))}
                </h1>
              </div>
            </div>
            <div className="wrap">
              <p className="lede">{m.lede}</p>
              <div className="cta">
                <a className="btn solid" href="#people">Meet the batch</a>
                {currentUser ? (
                  <a className="btn" href="#vault">Open Batch Vault ✨</a>
                ) : (
                  <a className="btn" href="#login">Student Login 🔒</a>
                )}
              </div>

              {currentUser ? (
                <div className="vip-banner unlocked">
                  <div>
                    <span className="vip-tag">✨ Members Mode Unlocked</span>
                    <strong>Welcome back, {currentUser.name}!</strong>
                    <p>Full stories, high-res gallery, secret confessions &amp; live yearbook feed are unlocked.</p>
                  </div>
                  <a className="btn solid small" href="#vault">Enter Vault →</a>
                </div>
              ) : (
                <div className="vip-banner locked">
                  <div>
                    <span className="vip-tag">🔒 Batch 2025–26 Exclusive</span>
                    <strong>Are you in Class 12?</strong>
                    <p>Log in with your assigned keyword to unlock secret confessions, batch wrapped stats &amp; full stories.</p>
                  </div>
                  <a className="btn small" href="#login">Login →</a>
                </div>
              )}

              <ul className="toc" aria-label="Inside this issue">
                {siteData.contents.map((c) => (
                  <li key={c.to}><a href={`#${c.to}`}><b>{c.p}</b>{c.t}</a></li>
                ))}
                <li>
                  <a href={currentUser ? '#vault' : '#login'}>
                    <b>20</b>{currentUser ? 'The Batch Vault (Unlocked ✨)' : 'The Batch Vault (Members Only 🔒)'}
                  </a>
                </li>
              </ul>

              <div className="wall" ref={wallRef} aria-label="Last-day messages and Navodayan memories">
                {siteData.wallScribbles.map((s, i) => (
                  <span key={s.text} style={{ '--c': s.color, '--r': s.rotate, '--i': i, ...(s.size ? { fontSize: s.size } : {}) }}>
                    {s.text}
                  </span>
                ))}
              </div>
            </div>
          </section>

          <section id="note" className="band">
            <div className="wrap">
              <h2>A note from us</h2>
              <p className="sub">Written by all of us, on the last page of the year.</p>
              <article className="paper">
                <p className="hand">{siteData.intro.greeting}</p>
                {siteData.intro.paragraphs.map((t) => <p key={t}>{t}</p>)}
                <p className="hand">{siteData.intro.signOff}</p>
              </article>
            </div>
          </section>

          <section id="people-preview" className="sec">
            <div className="wrap">
              <h2>People</h2>
              <p className="sub">The faces behind the batch. Swipe, then tap any photo to open their profile.</p>
              <div className="row">
                {loading ? (
                  <Skeletons n={4} />
                ) : (
                  people.slice(0, 8).map((p, i) => (
                    <StudentCard
                      key={p.id || `${p.name}-${i}`}
                      person={p}
                      index={i}
                      onSelect={(student) => openProfile(student, 'people-preview')}
                    />
                  ))
                )}
              </div>
              <div className="more">
                <a className="btn" href="#people">View all people{loading ? '' : ` (${people.length})`}</a>
              </div>
            </div>
          </section>

          <section id="stories" className="sec">
            <div className="wrap">
              <h2>Stories</h2>
              <p className="sub">
                Moments from between the bells, told by us.
                {!currentUser && ' (Log in to read full essays)'}
              </p>
              <a className="feature" href="#stories" onClick={openStory(feature)}>
                <div className={`ph ${feature.colorClass}`}>
                  <img src={sized(feature.image, 800)} alt="" loading="lazy" onError={hide} />
                </div>
                <div className="fb">
                  <span className="chip">{feature.category} {currentUser ? '· Unlocked ✨' : '· 🔒'}</span>
                  <h3>{feature.title}</h3>
                  <p>{feature.excerpt}</p>
                  <span className="by">{feature.author}</span>
                </div>
              </a>
              <div className="minis">
                {minis.map((s) => (
                  <a className="mini" key={s.id} href="#stories" onClick={openStory(s)}>
                    <div className={`ph ${s.colorClass}`}>
                      <img src={sized(s.image, 300)} alt="" loading="lazy" onError={hide} />
                    </div>
                    <div>
                      <span className="chip">{s.category}</span>
                      <h3>{s.title}</h3>
                      <span className="by">{s.author}</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </section>

          <section id="photos" className="sec">
            <div className="wrap">
              <h2>Photos</h2>
              <p className="sub">Campus corners and small moments we want to keep.</p>
              <div className="snaps">
                {siteData.photos.map((p) => (
                  <a className="snap" key={p.caption} href="#photos" onClick={openPhoto(p)}>
                    <div className={`ph ${p.color}`}>
                      {p.image && <img src={sized(p.image, 600)} alt={p.caption} loading="lazy" onError={hide} />}
                    </div>
                    <span>{p.caption}</span>
                  </a>
                ))}
              </div>
              <div className="more">
                <a className="btn" href={currentUser ? '#vault' : '#login'}>
                  {currentUser ? 'Explore Batch Vault ✨' : 'Login for Exclusive Vault 🔒'}
                </a>
              </div>
            </div>
          </section>

          <section id="creative" className="sec">
            <div className="wrap">
              <h2>Creative work</h2>
              <p className="sub">Poems, stories and sketches from the margins of our notebooks.</p>
              <div className="works">
                {siteData.creativeWorks.map((w) => (
                  <a
                    className="paper work"
                    key={w.title}
                    href="#creative"
                    onClick={(e) => {
                      e.preventDefault();
                      if (!currentUser) say('Log in to read full creative works 🔒');
                      else setReaderItem({ type: 'story', category: w.category, title: w.title, fullText: w.excerpt, author: w.author });
                    }}
                  >
                    <span className="tab">{w.category}</span>
                    {w.artColor && <div className={`ph art ${w.artColor}`} />}
                    <h3>{w.title}</h3>
                    <p>{w.excerpt}</p>
                    <p className="hand">by {w.author}</p>
                  </a>
                ))}
                <div className="submit">
                  <b>Wrote, drew or made something?</b>
                  <span>Send it in and it could be in the next issue.</span>
                  {m.submitUrl ? (
                    <a className="btn solid small" href={m.submitUrl} target="_blank" rel="noopener noreferrer">Send your piece</a>
                  ) : (
                    <a className="btn solid small" href="#creative" onClick={(e) => { e.preventDefault(); say('Add your form link in siteData.meta.submitUrl'); }}>Send your piece</a>
                  )}
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      <footer className="foot">
        <div className="wrap">
          <p className="bye">{m.footerBye}</p>
          <p className="sign">{m.footerSign}</p>
          <nav aria-label="Footer">
            {links.slice(1).map(navLink)}
            <a href={currentUser ? '#vault' : '#login'}>{currentUser ? 'Batch Vault' : 'Student Login'}</a>
          </nav>
          <p className="fine">{m.finePrint}</p>
        </div>
      </footer>

      <nav className="dock" aria-label="Quick navigation">
        {links.slice(0, 4).map(navLink)}
        <a href={currentUser ? '#vault' : '#login'} className={page === 'vault' || page === 'login' ? 'on' : ''}>
          {currentUser ? 'Vault' : 'Login'}
        </a>
      </nav>

      {/* Unlocked Story / Photo Reader Modal */}
      {readerItem && (
        <>
          <div className="scrim" onClick={() => setReaderItem(null)} />
          <div className="reader-modal" role="dialog" aria-modal="true" aria-label={readerItem.title || readerItem.caption}>
            <button type="button" className="x" onClick={() => setReaderItem(null)} aria-label="Close">×</button>
            {readerItem.image && (
              <div className={`ph reader-img ${readerItem.colorClass || readerItem.color || 'c1'}`}>
                <img src={sized(readerItem.image, 1200)} alt="" />
              </div>
            )}
            {readerItem.type === 'story' ? (
              <div className="reader-body">
                <span className="chip">{readerItem.category}</span>
                <h3>{readerItem.title}</h3>
                <p className="by">{readerItem.author}</p>
                <p className="reader-text">{readerItem.fullText || readerItem.excerpt}</p>
              </div>
            ) : (
              <div className="reader-body">
                <p className="hand">{readerItem.caption}</p>
              </div>
            )}
          </div>
        </>
      )}

      <div className={`toast ${toastOn ? 'on' : ''}`} role="status" aria-live="polite">{toast}</div>
    </div>
  );
}
