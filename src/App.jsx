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
const IMG = (src, w = 800) => {
  if (!src) return '';
  if (/^(https?:)?\/\/|^\/|^data:|^blob:/i.test(src.trim())) return src.trim();
  return `https://images.unsplash.com/${src.trim()}?q=75&w=${w}&auto=format&fit=crop`;
};
const sized = (u, w) => (u && u.includes('unsplash.com') ? u.replace(/([?&])w=\d+/, `$1w=${w}`) : u);
const hide = (e) => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement.classList.add('noimg'); };

const siteData = {
  meta: {
    brand: 'The Chronicle',
    note: 'JNV Varanasi, 2025-27, with love',
    sticker: 'Edition 2025-27',
    headline: ['Two years', 'worth', 'keeping.'],
    lede: 'A magazine of the people, places, and quiet spaces between the bells that made our school days ours.',
    cover: 'https://imgh.in/host/tgk9hx',
    footerBye: 'The batch ends.',
    footerSign: 'The memories don’t.',
    finePrint: 'Made with love by JNV Varanasi, Edition 2025-27.',
    submitUrl: '',
  },
  contents: [
    { p: '02', t: 'A note from us', to: 'note' },
    { p: '04', t: 'People of the batch', to: 'people-preview' },
    { p: '08', t: 'Stories between the bells', to: 'stories' },
    { p: '12', t: 'Campus in frames', to: 'photos' },
    { p: '16', t: 'Creative margins', to: 'creative' },
  ],
  wallScribbles: [
    { text: 'Mane marna h!!', color: '#E8384F', rotate: '-4deg', size: '2.1rem' },
    { text: 'aaj 2 bje class nhi h ', color: '#12A150', rotate: '3deg' },
    { text: 'Ajay sir’s Amplitude ', color: '#8A4DFF', rotate: '-2deg' },
    { text: '1:30 PM mess whistle', color: '#E5780A', rotate: '4deg', size: '1.95rem' },
    { text: 'Gazab haal h yr!!', color: '#3B6CFF', rotate: '-3deg' },
    { text: 'Gandhi ji', color: '#D6338A', rotate: '2deg' },
    { text: 'Spot the difference: Raju Sir’s Monday vs Tuesday outfit.', color: '#0E8FA6', rotate: '-3deg', size: '1.9rem' },
    { text: 'don’t forget us', color: '#E8384F', rotate: '3deg' },
    { text: 'see you at the reunion', color: '#12A150', rotate: '-2deg' },
  ],
  intro: {
    greeting: 'Dear Batch of 2025–27,',
    paragraphs: [
      'This wasn’t just another year at JNV. It was morning assemblies, familiar faces in every corridor, teachers whose words became our inside jokes, long-hours classes, last-minute practical files, and laughter that somehow never stopped..',
      'Two years of studying, making memories, finding our people, and turning this campus into a part of ourselves are slowly becoming stories we’ll tell someday.',
      'So we made this: a little piece of our Navodaya. Our people, our teachers, our chaos, our memories, and everything that made JNV Varanasi home..',
    ],
    signOff: 'Forever Navodayans — Batch 2025–27',
  },
  peopleFallback: [
    { id: '1', name: 'Ananya S.', class: 'XII', section: 'A', house: 'Aravali', roll_no: 1, quote: 'batch of 2025-27' },
    { id: '2', name: 'Rahul M.', class: 'XII', section: 'A', house: 'Nilgiri', roll_no: 2, quote: 'mess duty survivor' },
    { id: '3', name: 'Priya V.', class: 'XII', section: 'B', house: 'Shivalik', roll_no: 3, quote: 'midnight study circle' },
    { id: '4', name: 'Aarav K.', class: 'XII', section: 'B', house: 'Udaygiri', roll_no: 4, quote: 'evening games captain' },
  ],
  storiesFallback: [
    {
      id: 'f-1',
      title: 'The Quiet Before the Bell',
      category: 'Campus Life',
      authorName: 'Ananya S., Class XI',
      excerpt: 'At 5:30 AM, before the PT whistle blows, the campus belongs to the fog and the early risers.',
      content:
        'At 5:30 AM, before the PT whistle blows across the ground, JNV Varanasi belongs entirely to the winter fog and the early risers. The corridors still hold the echo of last night’s whispered exam prep, the mess chimney sends up its first curl of smoke, and for fifteen quiet minutes, five hundred teenagers share the same stillness before the morning bell sets everything in motion.',
      image_url: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=75&w=800&auto=format&fit=crop',
      color_class: 'c6',
    },
    {
      id: 'f-2',
      title: 'Mess Duty Memoirs',
      category: 'Hostel Stories',
      authorName: 'Rahul M., Class XII',
      excerpt: 'Serving hundreds of students teaches you more about management than any textbook ever could.',
      content:
        'From counting steel plates at 6:45 AM to negotiating extra gulab jamuns on Sunday afternoon, mess duty is a rite of passage every Navodayan remembers. You learn logistics, diplomacy, and how to spot a friend trying to sneak back into the line twice.',
      image_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=75&w=800&auto=format&fit=crop',
      color_class: 'c5',
    },
    {
      id: 'f-3',
      title: 'Beyond the Whiteboard',
      category: 'Academics',
      authorName: 'Priya V., Class X',
      excerpt: 'When the syllabus ends, the real learning begins. A look at our late-night study circles.',
      content:
        'Long after night prep officially ends, the real peer-teaching happens in hostel rooms with half-charged emergency lamps, borrowed NCERT margins, and someone insisting that one quick cup of Maggi will solve organic chemistry.',
      image_url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=75&w=800&auto=format&fit=crop',
      color_class: 'c2',
    },
  ],
  photosFallback: [
    { id: 'p-1', excerpt: 'the last assembly', image_url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=75&w=800&auto=format&fit=crop', color_class: 'c6' },
    { id: 'p-2', excerpt: 'mess, 7:15 sharp', image_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=75&w=800&auto=format&fit=crop', color_class: 'c5' },
    { id: 'p-3', excerpt: 'evening games', image_url: '', color_class: 'c3' },
    { id: 'p-4', excerpt: 'hostel corridor', image_url: '', color_class: 'c4' },
    { id: 'p-5', excerpt: 'the back bench', image_url: '', color_class: 'c2' },
  ],
  creativeFallback: [
    {
      id: 'c-1',
      title: 'Last Bell Echoes',
      category: 'Poem',
      authorName: 'Kavya R.',
      excerpt: 'Seven years folded into one final signature on a white shirt.',
      content:
        'Seven years folded into one final signature on a white shirt, and a gate we never thought we would walk out of without looking back.',
      color_class: 'c5',
    },
    {
      id: 'c-2',
      title: 'Notes From the Back Bench',
      category: 'Sketch & Prose',
      authorName: 'Devansh T.',
      excerpt: 'Every margin holds a doodle, a countdown to vacation, and a joke only our row understood.',
      content:
        'Every margin holds a doodle, a countdown to vacation, and a joke only our row understood while the chalk kept tapping on the board.',
      color_class: 'c3',
    },
  ],
};

const badgeColors = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'];
const links = [['Home', '#top', 'home'], ['People', '#people', 'people'], ['Stories', '#stories'], ['Photos', '#photos'], ['Creative', '#creative']];

// Put your own student ID here (visible in Batch Vault as "Verified · ID #...") to see nickname senders on profile pages
const ADMIN_STUDENT_ID = '';

const SESSION_KEY = 'chronicle_student_session_id';
const DEVICE_ID_KEY = 'chronicle_device_id';
const TAB_SESSION_KEY = 'chronicle_tab_session_id';

const makeUid = (prefix) =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;

const getDeviceId = () => {
  try {
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id = makeUid('dev');
      localStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
  } catch {
    return 'dev_unknown';
  }
};

const getTabSessionId = () => {
  try {
    let id = sessionStorage.getItem(TAB_SESSION_KEY);
    if (!id) {
      id = makeUid('ses');
      sessionStorage.setItem(TAB_SESSION_KEY, id);
    }
    return id;
  } catch {
    return 'ses_unknown';
  }
};

const getDeviceInfo = () => {
  const w = typeof window !== 'undefined' ? window.innerWidth : 0;
  const h = typeof window !== 'undefined' ? window.innerHeight : 0;
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const deviceType = /Mobi|Android|iPhone/i.test(ua) || (w > 0 && w < 600)
    ? 'mobile'
    : /iPad|Tablet/i.test(ua) || (w >= 600 && w < 1024)
      ? 'tablet'
      : 'desktop';
  return {
    device_type: deviceType,
    viewport: `${w}x${h}`,
    referrer: typeof document !== 'undefined' && document.referrer ? document.referrer : null,
  };
};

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

const tagline = (p) => p.quote || p.favourite_quote || 'batch of 2025-27';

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

function AuthorBadge({ author, onOpenProfile, compact = false }) {
  const [bad, setBad] = useState(false);
  if (!author) return null;
  const pfp = !bad ? getPhotoUrl(author) : null;

  return (
    <button
      type="button"
      className={`author-pill ${compact ? 'compact' : ''}`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onOpenProfile(author);
      }}
      title={`View ${author.name}'s profile`}
    >
      <span className="author-av">
        {pfp ? (
          <img src={pfp} alt="" onError={() => setBad(true)} />
        ) : (
          author.name.charAt(0).toUpperCase()
        )}
      </span>
      <span className="author-meta">
        <b>{author.name}</b>
        {!compact && author.house && <small>{author.house}</small>}
      </span>
      <span aria-hidden="true">↗</span>
    </button>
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
  const [submissionsData, setSubmissionsData] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [confessionsData, setConfessionsData] = useState([]);
  const [nicknamesData, setNicknamesData] = useState([]);
  const [profileNotesData, setProfileNotesData] = useState([]);
  const [profileLikesData, setProfileLikesData] = useState([]);
  const [profileVibesData, setProfileVibesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [toast, setToast] = useState('');
  const [toastOn, setToastOn] = useState(false);
  const [returnHash, setReturnHash] = useState('people');

  const [currentUserId, setCurrentUserId] = useState(() => {
    try { return localStorage.getItem(SESSION_KEY) || ''; } catch { return ''; }
  });
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [topPfpBad, setTopPfpBad] = useState(false);
  const [readerItem, setReaderItem] = useState(null);

  const wallRef = useRef(null);
  const userMenuRef = useRef(null);

  // Analytics deduplication & dwell-time refs
  const deviceIdRef = useRef(getDeviceId());
  const sessionIdRef = useRef(getTabSessionId());
  const sessionStartedRef = useRef(false);
  const lastPageTrackedRef = useRef('');
  const lastProfileTrackedRef = useRef('');
  const profileSourceRef = useRef('direct_link');
  const activeProfileVisitRef = useRef(null);
  const lastSearchTrackedRef = useRef('');

  const [theme, setTheme] = useState(() => {
    try { const s = localStorage.getItem('theme'); if (s) return s; } catch {}
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch {}
  }, [theme]);

  // Silent analytics tracker for user_activity table
  const trackActivity = useCallback(
    async (eventType, { targetStudentId = null, meta = {}, viewerOverrideId = undefined } = {}) => {
      try {
        const rawViewer = viewerOverrideId !== undefined ? viewerOverrideId : currentUserId;
        const viewerId = rawViewer && Number.isFinite(Number(rawViewer)) ? Number(rawViewer) : null;
        const targetId =
          targetStudentId !== null && targetStudentId !== undefined && Number.isFinite(Number(targetStudentId))
            ? Number(targetStudentId)
            : null;

        await supabase.from('user_activity').insert([
          {
            event_type: eventType,
            viewer_id: viewerId,
            target_student_id: targetId,
            meta: {
              session_id: sessionIdRef.current,
              device_id: deviceIdRef.current,
              ...meta,
            },
          },
        ]);
      } catch {
        // Never interrupt user experience if analytics fails
      }
    },
    [currentUserId]
  );

  // Hash router: #profile/<id>, #login, #vault, #vault/<tab>, #people, #all-stories, #all-photos, #all-creative, or #top
  const readHash = () => window.location.hash.replace(/^#\/?/, '');
  const [hash, setHash] = useState(readHash);
  useEffect(() => {
    const f = () => {
      setHash(readHash());
      setUserMenuOpen(false);
      setQuery('');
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
          : hash === 'all-stories'
            ? 'all-stories'
            : hash === 'all-photos'
              ? 'all-photos'
              : hash === 'all-creative'
                ? 'all-creative'
                : 'home';

  useEffect(() => {
    if (page === 'profile') return undefined;
    if (
      page === 'people' ||
      page === 'all-stories' ||
      page === 'all-photos' ||
      page === 'all-creative' ||
      page === 'login' ||
      page === 'vault' ||
      !hash ||
      hash === 'top'
    ) {
      window.scrollTo({ top: 0 });
      return undefined;
    }
    const t = setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' }), 30);
    return () => clearTimeout(t);
  }, [hash, page]);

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

  const currentUser = useMemo(() => {
    if (!currentUserId) return null;
    const found = peopleData.find((p) => String(p.id) === String(currentUserId));
    return stripSecret(found);
  }, [peopleData, currentUserId]);

  const isAdmin = useMemo(() => {
    if (!currentUser) return false;
    if (ADMIN_STUDENT_ID && String(currentUser.id) === String(ADMIN_STUDENT_ID)) return true;
    return currentUser.is_admin === true || String(currentUser.role || '').toLowerCase() === 'admin';
  }, [currentUser]);

  // Fetch students AND submissions from Supabase
  useEffect(() => {
    (async () => {
      try {
        const [studentRes, subRes] = await Promise.all([
          supabase.from('student').select('*'),
          supabase
            .from('submissions')
            .select('*')
            .eq('approved', true)
            .order('created_at', { ascending: false }),
        ]);

        if (studentRes.error) throw studentRes.error;
        setPeopleData(studentRes.data && studentRes.data.length ? studentRes.data : siteData.peopleFallback);

        if (subRes.error) {
          console.error('Could not load submissions:', subRes.error.message);
        } else if (Array.isArray(subRes.data)) {
          setSubmissionsData(subRes.data);
        }
      } catch (err) {
        console.error('Could not load data:', err);
        setPeopleData(siteData.peopleFallback);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Fetch real profile likes & real vibe counts from Supabase
  const loadEngagement = useCallback(async () => {
    try {
      const [likesRes, vibesRes] = await Promise.all([
        supabase
          .from('profile_likes')
          .select('id, target_student_id, liker_student_id, created_at')
          .limit(10000),
        supabase
          .from('profile_vibes')
          .select('id, target_student_id, vibe_key')
          .limit(20000),
      ]);

      if (!likesRes.error && Array.isArray(likesRes.data)) {
        setProfileLikesData(likesRes.data);
      }
      if (!vibesRes.error && Array.isArray(vibesRes.data)) {
        setProfileVibesData(vibesRes.data);
      }
    } catch (err) {
      console.error('Could not load profile engagement:', err);
    }
  }, []);

  useEffect(() => {
    loadEngagement();
  }, [loadEngagement]);

  // Fetch anonymous nicknames (only select author_student_id when logged in as admin)
  const loadNicknames = useCallback(async () => {
    try {
      const columns = isAdmin
        ? 'id, target_student_id, author_student_id, nickname, created_at'
        : 'id, target_student_id, nickname, created_at';

      const { data, error } = await supabase
        .from('nicknames')
        .select(columns)
        .order('created_at', { ascending: true });

      if (!error && Array.isArray(data)) {
        setNicknamesData(data);
      }
    } catch (err) {
      console.error('Could not load nicknames:', err);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadNicknames();
  }, [loadNicknames]);

  // Fetch public Classmate Notes from Supabase so everyone can see them
  const loadProfileNotes = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('profile_notes')
        .select('id, target_student_id, author_student_id, note_text, created_at')
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data)) {
        setProfileNotesData(data);
      }
    } catch (err) {
      console.error('Could not load profile notes:', err);
    }
  }, []);

  useEffect(() => {
    loadProfileNotes();
  }, [loadProfileNotes]);

  // Fetch activity logs & anonymous confessions ONLY when logged in
  useEffect(() => {
    if (!currentUserId) {
      setActivityLogs([]);
      setConfessionsData([]);
      return;
    }
    (async () => {
      try {
        const [logsRes, confRes] = await Promise.all([
          supabase
            .from('activity_logs')
            .select('*')
            .order('updated_at', { ascending: false })
            .limit(25),
          supabase
            .from('confessions')
            .select('id, title, message, created_at')
            .order('created_at', { ascending: false }),
        ]);
        if (!logsRes.error && logsRes.data) setActivityLogs(logsRes.data);
        if (!confRes.error && confRes.data) setConfessionsData(confRes.data);
      } catch (err) {
        console.error('Could not load vault data:', err);
      }
    })();
  }, [currentUserId]);

  // Resolve sender names for nicknames ONLY when isAdmin is true
  const resolvedNicknames = useMemo(() => {
    const byId = new Map(peopleData.map((s) => [String(s.id), s.name]));
    return nicknamesData.map((item) => ({
      ...item,
      authorName:
        isAdmin && item.author_student_id != null
          ? byId.get(String(item.author_student_id)) || `ID #${item.author_student_id}`
          : null,
    }));
  }, [nicknamesData, peopleData, isAdmin]);

  // Resolve author name & emoji for Classmate Notes
  const resolvedProfileNotes = useMemo(() => {
    const byId = new Map(peopleData.map((s) => [String(s.id), stripSecret(s)]));
    return profileNotesData.map((item) => {
      const author = byId.get(String(item.author_student_id)) || null;
      return {
        id: item.id,
        target_student_id: item.target_student_id,
        authorId: item.author_student_id,
        author: author?.name || `Navodayan #${item.author_student_id}`,
        emoji: author?.qt_emoji || '✨',
        text: item.note_text,
        created_at: item.created_at,
      };
    });
  }, [profileNotesData, peopleData]);

  // Resolve each submission's author either from the Supabase join or from the loaded student map
  const resolvedSubmissions = useMemo(() => {
    const byId = new Map(peopleData.map((s) => [String(s.id), stripSecret(s)]));
    return submissionsData.map((sub) => {
      const joined = Array.isArray(sub.author) ? sub.author[0] : sub.author;
      const author = stripSecret(joined) || byId.get(String(sub.student_id)) || null;
      return { ...sub, author };
    });
  }, [submissionsData, peopleData]);

  const storiesList = useMemo(() => {
    const db = resolvedSubmissions.filter((s) => s.section === 'story');
    return db.length > 0 ? db : siteData.storiesFallback;
  }, [resolvedSubmissions]);

  const photosList = useMemo(() => {
    const db = resolvedSubmissions.filter((s) => s.section === 'photo');
    return db.length > 0 ? db : siteData.photosFallback;
  }, [resolvedSubmissions]);

  const creativeList = useMemo(() => {
    const db = resolvedSubmissions.filter((s) => s.section === 'creative');
    return db.length > 0 ? db : siteData.creativeFallback;
  }, [resolvedSubmissions]);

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

  const filteredStories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return storiesList;
    return storiesList.filter((s) =>
      [s.title, s.category, s.excerpt, s.content, s.author?.name, s.authorName].some((v) =>
        String(v || '').toLowerCase().includes(q)
      )
    );
  }, [storiesList, query]);

  const filteredPhotos = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return photosList;
    return photosList.filter((p) =>
      [p.excerpt, p.title, p.category, p.author?.name].some((v) =>
        String(v || '').toLowerCase().includes(q)
      )
    );
  }, [photosList, query]);

  const filteredCreative = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return creativeList;
    return creativeList.filter((w) =>
      [w.title, w.category, w.excerpt, w.content, w.author?.name, w.authorName].some((v) =>
        String(v || '').toLowerCase().includes(q)
      )
    );
  }, [creativeList, query]);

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

  // Compute real like count, liked state, and real vibe counts for the currently viewed profile
  const activeLikeStats = useMemo(() => {
    if (!activePerson) return { count: 0, liked: false };
    const targetId = String(activePerson.id);
    const matching = profileLikesData.filter((row) => String(row.target_student_id) === targetId);
    const liked = Boolean(
      currentUser && matching.some((row) => String(row.liker_student_id) === String(currentUser.id))
    );
    return { count: matching.length, liked };
  }, [activePerson, profileLikesData, currentUser]);

  const activeVibeCounts = useMemo(() => {
    const counts = { heart: 0, sparkle: 0, rocket: 0, noodle: 0 };
    if (!activePerson) return counts;
    const targetId = String(activePerson.id);
    for (const row of profileVibesData) {
      if (String(row.target_student_id) === targetId && row.vibe_key in counts) {
        counts[row.vibe_key] += 1;
      }
    }
    return counts;
  }, [activePerson, profileVibesData]);

  // 1. Track initial session start
  useEffect(() => {
    if (sessionStartedRef.current) return;
    sessionStartedRef.current = true;
    trackActivity('session_start', {
      meta: {
        ...getDeviceInfo(),
        theme,
        initial_hash: readHash() || 'top',
        is_logged_in: Boolean(currentUserId),
      },
    });
  }, [trackActivity, theme, currentUserId]);

  // 2. Track page & vault tab views
  useEffect(() => {
    if (page === 'profile') return;
    const key = `${currentUserId || 'guest'}:${page}:${hash || 'top'}`;
    if (lastPageTrackedRef.current === key) return;
    lastPageTrackedRef.current = key;

    trackActivity('page_view', {
      meta: {
        page,
        hash: hash || 'top',
        ...(page === 'vault' ? { vault_tab: vaultTab } : {}),
      },
    });
  }, [page, hash, vaultTab, currentUserId, trackActivity]);

  // 3. Track profile views & dwell duration
  const flushProfileDwell = useCallback(() => {
    const visit = activeProfileVisitRef.current;
    if (!visit) return;
    activeProfileVisitRef.current = null;
    const durationSec = Math.round((Date.now() - visit.enteredAt) / 1000);
    if (durationSec >= 1) {
      trackActivity('profile_dwell', {
        targetStudentId: visit.targetId,
        viewerOverrideId: visit.viewerId,
        meta: {
          target_name: visit.targetName,
          duration_sec: Math.min(durationSec, 3600),
          source: visit.source,
        },
      });
    }
  }, [trackActivity]);

  useEffect(() => {
    if (page !== 'profile' || !activePerson?.id) {
      flushProfileDwell();
      lastProfileTrackedRef.current = '';
      return undefined;
    }

    const isSelf = currentUserId && String(currentUserId) === String(activePerson.id);
    const viewKey = `${currentUserId || 'guest'}->${activePerson.id}`;
    if (lastProfileTrackedRef.current === viewKey) return undefined;

    flushProfileDwell();
    lastProfileTrackedRef.current = viewKey;

    const source = profileSourceRef.current || 'direct_link';
    profileSourceRef.current = 'direct_link';

    if (!isSelf) {
      trackActivity('profile_view', {
        targetStudentId: activePerson.id,
        meta: {
          target_name: activePerson.name,
          target_house: activePerson.house || null,
          target_section: activePerson.section || null,
          source,
        },
      });

      activeProfileVisitRef.current = {
        targetId: activePerson.id,
        targetName: activePerson.name,
        viewerId: currentUserId || null,
        enteredAt: Date.now(),
        source,
      };
    }

    return undefined;
  }, [page, activePerson, currentUserId, trackActivity, flushProfileDwell]);

  // Flush profile dwell time when user closes or switches browser tabs
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushProfileDwell();
    };
    const onPageHide = () => flushProfileDwell();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [flushProfileDwell]);

  // 4. Track People directory searches (debounced 900ms)
  useEffect(() => {
    if (page !== 'people') return undefined;
    const trimmed = query.trim();
    if (trimmed.length < 2) return undefined;
    const timer = setTimeout(() => {
      const key = `${currentUserId || 'guest'}:${trimmed.toLowerCase()}`;
      if (lastSearchTrackedRef.current === key) return;
      lastSearchTrackedRef.current = key;
      trackActivity('search_query', {
        meta: {
          query: trimmed,
          results_count: filtered.length,
        },
      });
    }, 900);
    return () => clearTimeout(timer);
  }, [page, query, filtered.length, currentUserId, trackActivity]);

  useEffect(() => {
    if (page === 'profile' && activePerson) {
      document.title = `${activePerson.name} · Navodaya Profile`;
    } else if (page === 'login') {
      document.title = `Student Login · ${m.brand}`;
    } else if (page === 'vault') {
      document.title = `Batch Vault · ${m.brand}`;
    } else if (page === 'all-stories') {
      document.title = `All Stories · ${m.brand}`;
    } else if (page === 'all-photos') {
      document.title = `All Photos · ${m.brand}`;
    } else if (page === 'all-creative') {
      document.title = `Creative Work · ${m.brand}`;
    } else {
      document.title = `${m.brand}: JNV Varanasi, Edition 2025-27`;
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
      if (!error && data) validRecord = data;
    } catch {}

    if (!validRecord) {
      validRecord = peopleData.find((p) => String(p.id) === String(candidate.id));
    }

    const dbPassword = String(validRecord?.password || '').trim();
    if (!dbPassword || dbPassword !== enteredPassword) {
      trackActivity('login_failed', {
        targetStudentId: candidate.id,
        meta: {
          attempted_name: candidate.name,
        },
      });
      throw new Error('Wrong password. Please enter your exact assigned keyword.');
    }

    const idStr = String(validRecord.id);
    setCurrentUserId(idStr);
    try { localStorage.setItem(SESSION_KEY, idStr); } catch {}
    trackActivity('login_success', {
      viewerOverrideId: validRecord.id,
      meta: {
        student_name: validRecord.name,
        house: validRecord.house || null,
        section: validRecord.section || null,
      },
    });
    say(`Welcome back, ${validRecord.name.split(' ')[0]}! ✨`);
    window.location.hash = 'vault';
  };

  const handleLogout = useCallback(() => {
    flushProfileDwell();
    trackActivity('logout');
    setCurrentUserId('');
    setConfessionsData([]);
    setUserMenuOpen(false);
    try { localStorage.removeItem(SESSION_KEY); } catch {}
    say('Signed out');
    if (window.location.hash.startsWith('#vault')) {
      window.location.hash = 'top';
    }
  }, [say, trackActivity, flushProfileDwell]);

  const handleUpdateOwnProfile = async (updates) => {
    if (!currentUser) return;
    const changedKeys = Object.keys(updates).filter(
      (k) => String(updates[k] ?? '').trim() !== String(currentUser[k] ?? '').trim()
    );
    try {
      const { error } = await supabase
        .from('student')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', currentUser.id);
      if (error) throw error;
      setPeopleData((prev) =>
        prev.map((row) => (String(row.id) === String(currentUser.id) ? { ...row, ...updates } : row))
      );
      trackActivity('profile_updated', {
        targetStudentId: currentUser.id,
        meta: { updated_fields: changedKeys, persisted: true },
      });
      say('Yearbook profile updated! ✨');
    } catch (err) {
      console.warn('Database update blocked by RLS, applying locally:', err);
      setPeopleData((prev) =>
        prev.map((row) => (String(row.id) === String(currentUser.id) ? { ...row, ...updates } : row))
      );
      trackActivity('profile_updated', {
        targetStudentId: currentUser.id,
        meta: { updated_fields: changedKeys, persisted: false },
      });
      say('Saved to your session view ✨');
    }
  };

  const handleCreateSubmission = async (payload) => {
    if (!currentUser) return;
    const studentIdValue = Number.isFinite(Number(currentUser.id))
      ? Number(currentUser.id)
      : currentUser.id;

    const rowToInsert = {
      student_id: studentIdValue,
      section: payload.section,
      category: payload.category || null,
      title: payload.title || null,
      excerpt: payload.excerpt || null,
      content: payload.content || null,
      image_url: payload.image_url || null,
      color_class: payload.color_class || 'c1',
      approved: true,
    };

    const { data, error } = await supabase
      .from('submissions')
      .insert([rowToInsert])
      .select('*')
      .single();

    if (error) {
      console.error('Supabase insert error:', error);
      say(`Could not save: ${error.message}`);
      throw error;
    }

    if (data) {
      setSubmissionsData((prev) => [data, ...prev]);
      trackActivity('submission_published', {
        targetStudentId: currentUser.id,
        meta: {
          submission_id: data.id,
          section: data.section,
          category: data.category,
          title: data.title || data.excerpt,
        },
      });
      say('Published permanently to The Chronicle! ✨');
    }
  };

  const handleCreateConfession = async ({ title, message }) => {
    if (!currentUser) return;
    const studentIdValue = Number.isFinite(Number(currentUser.id))
      ? Number(currentUser.id)
      : currentUser.id;

    const rowToInsert = {
      student_id: studentIdValue,
      title: title || null,
      message,
    };

    const { data, error } = await supabase
      .from('confessions')
      .insert([rowToInsert])
      .select('id, title, message, created_at')
      .single();

    if (error) {
      console.error('Supabase confession insert error:', error);
      say(`Could not post confession: ${error.message}`);
      throw error;
    }

    if (data) {
      setConfessionsData((prev) => [data, ...prev]);
      trackActivity('confession_posted', {
        meta: { confession_id: data.id, has_title: Boolean(data.title) },
      });
      say('Anonymous confession posted! 🤫');
    }
  };

  const handleCreateNickname = async (targetStudentId, rawNickname) => {
    if (!currentUser) {
      throw new Error('Please log in first.');
    }
    const cleanNick = String(rawNickname || '').trim();
    if (!cleanNick) return;

    const duplicate = nicknamesData.some(
      (n) =>
        String(n.target_student_id) === String(targetStudentId) &&
        String(n.nickname || '').trim().toLowerCase() === cleanNick.toLowerCase()
    );
    if (duplicate) {
      throw new Error('That nickname is already on their wall!');
    }

    const rowToInsert = {
      target_student_id: String(targetStudentId),
      author_student_id: String(currentUser.id),
      nickname: cleanNick,
    };

    const { error } = await supabase.from('nicknames').insert([rowToInsert]);

    if (error) {
      console.error('Supabase nickname insert error:', error);
      throw new Error(error.message || 'Could not save nickname.');
    }

    setNicknamesData((prev) => [
      ...prev,
      {
        id: `temp-${Date.now()}`,
        target_student_id: String(targetStudentId),
        ...(isAdmin ? { author_student_id: String(currentUser.id) } : {}),
        nickname: cleanNick,
        created_at: new Date().toISOString(),
      },
    ]);
    await loadNicknames();

    trackActivity('nickname_added', {
      targetStudentId,
      meta: { nickname: cleanNick },
    });
    say('Nickname added anonymously! 🏷️');
  };

  const handleDeleteNickname = async (nicknameId) => {
    if (!isAdmin) return;
    const { error } = await supabase.from('nicknames').delete().eq('id', nicknameId);
    if (error) {
      say(`Could not delete nickname: ${error.message}`);
      return;
    }
    setNicknamesData((prev) => prev.filter((n) => String(n.id) !== String(nicknameId)));
    say('Nickname removed');
  };

  const handleCreateProfileNote = async (targetStudentId, rawNoteText) => {
    if (!currentUser) {
      throw new Error('Please log in first.');
    }
    const cleanText = String(rawNoteText || '').trim();
    if (!cleanText) return;

    const rowToInsert = {
      target_student_id: String(targetStudentId),
      author_student_id: String(currentUser.id),
      note_text: cleanText,
    };

    const { data, error } = await supabase
      .from('profile_notes')
      .insert([rowToInsert])
      .select('id, target_student_id, author_student_id, note_text, created_at')
      .single();

    if (error) {
      console.error('Supabase profile note insert error:', error);
      throw new Error(error.message || 'Could not post note.');
    }

    if (data) {
      setProfileNotesData((prev) => [data, ...prev]);
    } else {
      await loadProfileNotes();
    }

    trackActivity('note_added', {
      targetStudentId,
      meta: { length: cleanText.length },
    });
    say('Note posted to wall! ✨');
  };

  const handleDeleteProfileNote = async (noteId) => {
    if (!currentUser) return;
    const { error } = await supabase.from('profile_notes').delete().eq('id', noteId);
    if (error) {
      say(`Could not delete note: ${error.message}`);
      return;
    }
    setProfileNotesData((prev) => prev.filter((n) => String(n.id) !== String(noteId)));
    say('Note deleted');
  };

  const handleToggleProfileLike = async (targetStudentId, forceLikeOnly = false) => {
    if (!currentUser) return;
    const targetId = String(targetStudentId);
    const likerId = String(currentUser.id);
    const alreadyLiked = profileLikesData.some(
      (row) => String(row.target_student_id) === targetId && String(row.liker_student_id) === likerId
    );

    if (alreadyLiked) {
      if (forceLikeOnly) return;
      setProfileLikesData((prev) =>
        prev.filter(
          (row) => !(String(row.target_student_id) === targetId && String(row.liker_student_id) === likerId)
        )
      );
      const { error } = await supabase
        .from('profile_likes')
        .delete()
        .match({ target_student_id: targetId, liker_student_id: likerId });
      if (error) {
        console.error('Could not unlike profile:', error);
        loadEngagement();
        return;
      }
      trackActivity('profile_unlike', { targetStudentId });
    } else {
      setProfileLikesData((prev) => [
        ...prev,
        {
          id: `temp-${Date.now()}`,
          target_student_id: targetId,
          liker_student_id: likerId,
          created_at: new Date().toISOString(),
        },
      ]);
      const { error } = await supabase
        .from('profile_likes')
        .insert([{ target_student_id: targetId, liker_student_id: likerId }]);
      if (error) {
        console.error('Could not like profile:', error);
        loadEngagement();
        return;
      }
      trackActivity('profile_like', { targetStudentId });
    }
  };

  const handleSendProfileVibe = async (targetStudentId, vibeKey) => {
    const targetId = String(targetStudentId);
    const senderId = currentUser ? String(currentUser.id) : null;

    setProfileVibesData((prev) => [
      ...prev,
      {
        id: `temp-${Date.now()}-${Math.random()}`,
        target_student_id: targetId,
        sender_student_id: senderId,
        vibe_key: vibeKey,
        created_at: new Date().toISOString(),
      },
    ]);

    const { error } = await supabase.from('profile_vibes').insert([
      {
        target_student_id: targetId,
        sender_student_id: senderId,
        vibe_key: vibeKey,
      },
    ]);

    if (error) {
      console.error('Could not save vibe:', error);
      loadEngagement();
      return;
    }

    trackActivity('vibe_sent', {
      targetStudentId,
      meta: { vibe_key: vibeKey },
    });
  };

  const openProfile = useCallback((person, fromSection) => {
    setUserMenuOpen(false);
    setReaderItem(null);
    setReturnHash(fromSection);
    profileSourceRef.current = fromSection || 'card';
    window.location.hash = `profile/${encodeURIComponent(getStudentSlug(person))}`;
  }, []);

  const closeProfile = useCallback(() => {
    flushProfileDwell();
    window.location.hash = returnHash || 'top';
  }, [returnHash, flushProfileDwell]);

  const stepProfile = useCallback(
    (dir) => {
      if (!activeProfileList.length || activeProfileIndex < 0) return;
      const nextIdx = (activeProfileIndex + dir + activeProfileList.length) % activeProfileList.length;
      const nextPerson = activeProfileList[nextIdx];
      profileSourceRef.current = dir > 0 ? 'step_next' : 'step_prev';
      window.location.hash = `profile/${encodeURIComponent(getStudentSlug(nextPerson))}`;
    },
    [activeProfileList, activeProfileIndex]
  );

  useEffect(() => {
    const el = wallRef.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) { el.classList.add('in'); return undefined; }
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { el.classList.add('in'); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [page]);

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    trackActivity('theme_toggle', { meta: { theme: next } });
  }, [theme, trackActivity]);

  const openStory = (story) => (e) => {
    e.preventDefault();
    if (!currentUser) {
      trackActivity('locked_content_attempt', {
        targetStudentId: story.student_id || null,
        meta: { type: 'story', item_id: story.id, title: story.title },
      });
      say('Log in with your batch password to read full stories 🔒');
      return;
    }
    trackActivity('story_read', {
      targetStudentId: story.student_id || null,
      meta: { item_id: story.id, title: story.title, category: story.category },
    });
    setReaderItem({ type: 'story', ...story });
  };

  const openPhoto = (photo) => (e) => {
    e.preventDefault();
    if (!currentUser) {
      trackActivity('locked_content_attempt', {
        targetStudentId: photo.student_id || null,
        meta: { type: 'photo', item_id: photo.id, caption: photo.excerpt || photo.title },
      });
      say('Log in with your batch password to view full gallery photos 🔒');
      return;
    }
    trackActivity('photo_view', {
      targetStudentId: photo.student_id || null,
      meta: { item_id: photo.id, caption: photo.excerpt || photo.title },
    });
    setReaderItem({ type: 'photo', ...photo });
  };

  const openCreative = (w) => (e) => {
    e.preventDefault();
    if (!currentUser) {
      trackActivity('locked_content_attempt', {
        targetStudentId: w.student_id || null,
        meta: { type: 'creative', item_id: w.id, title: w.title },
      });
      say('Log in to read full creative works 🔒');
      return;
    }
    trackActivity('creative_read', {
      targetStudentId: w.student_id || null,
      meta: { item_id: w.id, title: w.title, category: w.category },
    });
    setReaderItem({ type: 'story', ...w });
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
        isAdmin={isAdmin}
        likeCount={activeLikeStats.count}
        isLiked={activeLikeStats.liked}
        vibeCounts={activeVibeCounts}
        nicknames={resolvedNicknames}
        notes={resolvedProfileNotes}
        submissions={resolvedSubmissions}
        onToggleLike={handleToggleProfileLike}
        onSendVibe={handleSendProfileVibe}
        onAddNickname={handleCreateNickname}
        onDeleteNickname={handleDeleteNickname}
        onAddNote={handleCreateProfileNote}
        onDeleteNote={handleDeleteProfileNote}
        onTrackActivity={trackActivity}
        onToggleTheme={toggleTheme}
        onOpenMyProfile={() => currentUser && openProfile(currentUser, 'my_profile_menu')}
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

  const [feature, ...minis] = storiesList;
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

          {/* Theme Button on Left, PFP / Login on Right */}
          <div className="bar-actions">
            <button
              type="button"
              className="theme"
              onClick={toggleTheme}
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
                        onClick={() => openProfile(currentUser, 'my_profile_menu')}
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
                          window.location.hash = 'vault/submit';
                        }}
                      >
                        <span className="ud-ico">🎨</span>
                        <span className="ud-txt">
                          <b>Post Story / Art</b>
                          <small>Publish under your profile</small>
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
                          <small>Confessions, Wrapped &amp; feed</small>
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
            submissions={resolvedSubmissions}
            confessions={confessionsData}
            activityLogs={activityLogs}
            initialTab={vaultTab}
            onOpenProfile={(student) => openProfile(student, 'vault')}
            onUpdateProfile={handleUpdateOwnProfile}
            onCreateSubmission={handleCreateSubmission}
            onCreateConfession={handleCreateConfession}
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
      ) : page === 'all-stories' ? (
        <main className="wrap page">
          <a href="#stories" className="btn small">← Back to magazine</a>
          <p className="note">{`${storiesList.length} stories from the batch`}</p>
          <h2>Stories</h2>
          <p className="sub">
            Every essay and memory from between the bells.
            {!currentUser && ' (Log in to read full stories)'}
          </p>
          <input
            type="search"
            className="search-bar"
            placeholder="Search stories by title, category, or writer…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search stories"
          />
          {filteredStories.length === 0 ? (
            <p className="sub">No stories matched "{query}".</p>
          ) : (
            <>
              {filteredStories[0] && (
                <a className="feature" href="#all-stories" onClick={openStory(filteredStories[0])}>
                  <div className={`ph ${filteredStories[0].color_class || 'c6'}`}>
                    {filteredStories[0].image_url && (
                      <img src={sized(filteredStories[0].image_url, 800)} alt="" loading="lazy" onError={hide} />
                    )}
                  </div>
                  <div className="fb">
                    <span className="chip">
                      {filteredStories[0].category || 'Story'} {currentUser ? '· Unlocked ✨' : '· 🔒'}
                    </span>
                    <h3>{filteredStories[0].title}</h3>
                    <p>{filteredStories[0].excerpt}</p>
                    {filteredStories[0].author ? (
                      <AuthorBadge
                        author={filteredStories[0].author}
                        onOpenProfile={(st) => openProfile(st, 'all-stories')}
                      />
                    ) : (
                      <span className="by">{filteredStories[0].authorName}</span>
                    )}
                  </div>
                </a>
              )}

              {filteredStories.length > 1 && (
                <div className="minis">
                  {filteredStories.slice(1).map((s) => (
                    <a className="mini" key={s.id} href="#all-stories" onClick={openStory(s)}>
                      <div className={`ph ${s.color_class || 'c2'}`}>
                        {s.image_url && (
                          <img src={sized(s.image_url, 300)} alt="" loading="lazy" onError={hide} />
                        )}
                      </div>
                      <div>
                        <span className="chip">{s.category || 'Story'}</span>
                        <h3>{s.title}</h3>
                        {s.author ? (
                          <AuthorBadge
                            author={s.author}
                            compact
                            onOpenProfile={(st) => openProfile(st, 'all-stories')}
                          />
                        ) : (
                          <span className="by">{s.authorName}</span>
                        )}
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </>
          )}
          <div className="more">
            <a className="btn solid" href={currentUser ? '#vault/submit' : '#login'}>
              {currentUser ? '+ Write a Story' : 'Login to Write a Story 🔒'}
            </a>
          </div>
        </main>
      ) : page === 'all-photos' ? (
        <main className="wrap page">
          <a href="#photos" className="btn small">← Back to magazine</a>
          <p className="note">{`${photosList.length} campus frames`}</p>
          <h2>Photos</h2>
          <p className="sub">All campus corners and candid snapshots shared by the batch.</p>
          <input
            type="search"
            className="search-bar"
            placeholder="Search photos by caption or photographer…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search photos"
          />
          {filteredPhotos.length === 0 ? (
            <p className="sub">No photos matched "{query}".</p>
          ) : (
            <div className="snaps">
              {filteredPhotos.map((p, idx) => {
                const caption = p.excerpt || p.title || 'campus moment';
                return (
                  <a className="snap" key={p.id || `${caption}-${idx}`} href="#all-photos" onClick={openPhoto(p)}>
                    <div className={`ph ${p.color_class || 'c6'}`}>
                      {p.image_url && (
                        <img src={sized(p.image_url, 600)} alt={caption} loading="lazy" onError={hide} />
                      )}
                    </div>
                    <span>{caption}</span>
                    {p.author && (
                      <div className="snap-author">
                        <AuthorBadge
                          author={p.author}
                          compact
                          onOpenProfile={(st) => openProfile(st, 'all-photos')}
                        />
                      </div>
                    )}
                  </a>
                );
              })}
            </div>
          )}
          <div className="more">
            <a className="btn solid" href={currentUser ? '#vault/submit' : '#login'}>
              {currentUser ? '+ Share a Campus Photo' : 'Login to Share Photos 🔒'}
            </a>
          </div>
        </main>
      ) : page === 'all-creative' ? (
        <main className="wrap page">
          <a href="#creative" className="btn small">← Back to magazine</a>
          <p className="note">{`${creativeList.length} works from the margins`}</p>
          <h2>Creative work</h2>
          <p className="sub">All poems, paintings, sketches, and prose from our notebooks.</p>
          <input
            type="search"
            className="search-bar"
            placeholder="Search by title, art type, or creator…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search creative work"
          />
          {filteredCreative.length === 0 ? (
            <p className="sub">No creative works matched "{query}".</p>
          ) : (
            <div className="works">
              {filteredCreative.map((w, idx) => (
                <a
                  className="paper work"
                  key={w.id || `${w.title}-${idx}`}
                  href="#all-creative"
                  onClick={openCreative(w)}
                >
                  <span className="tab">{w.category || 'Creative'}</span>
                  {w.image_url ? (
                    <div className={`ph art has-img ${w.color_class || 'c5'}`}>
                      <img src={sized(w.image_url, 800)} alt={w.title || ''} loading="lazy" onError={hide} />
                    </div>
                  ) : (
                    w.color_class && <div className={`ph art ${w.color_class}`} />
                  )}
                  <h3>{w.title}</h3>
                  <p>{w.excerpt}</p>
                  {w.author ? (
                    <AuthorBadge
                      author={w.author}
                      onOpenProfile={(st) => openProfile(st, 'all-creative')}
                    />
                  ) : (
                    <p className="hand">by {w.authorName || 'JNV Student'}</p>
                  )}
                </a>
              ))}

              <div className="submit">
                <b>Wrote, drew or made something?</b>
                <span>Publish it directly under your student profile in The Chronicle.</span>
                <a
                  className="btn solid small"
                  href={currentUser ? '#vault/submit' : '#login'}
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentUser) {
                      window.location.hash = 'vault/submit';
                    } else {
                      say('Log in first so your work links to your profile 🔒');
                      window.location.hash = 'login';
                    }
                  }}
                >
                  {currentUser ? 'Publish Your Piece ✨' : 'Login & Send Your Piece'}
                </a>
              </div>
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
                    <p>Full stories, high-res gallery, secret confessions &amp; publishing are unlocked.</p>
                  </div>
                  <a className="btn solid small" href="#vault">Enter Vault →</a>
                </div>
              ) : (
                <div className="vip-banner locked">
                  <div>
                    <span className="vip-tag">🔒 Batch 2025-27 Exclusive</span>
                    <strong>Are you in Class 12?</strong>
                    <p>Log in with your assigned keyword to unlock secret confessions, batch wrapped stats &amp; publishing.</p>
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

          {/* Stories Section (Preview + View All button) */}
          <section id="stories" className="sec">
            <div className="wrap">
              <h2>Stories</h2>
              <p className="sub">
                Moments from between the bells, told by us.
                {!currentUser && ' (Log in to read full essays)'}
              </p>

              {feature && (
                <a className="feature" href="#stories" onClick={openStory(feature)}>
                  <div className={`ph ${feature.color_class || 'c6'}`}>
                    {feature.image_url && (
                      <img src={sized(feature.image_url, 800)} alt="" loading="lazy" onError={hide} />
                    )}
                  </div>
                  <div className="fb">
                    <span className="chip">
                      {feature.category || 'Story'} {currentUser ? '· Unlocked ✨' : '· 🔒'}
                    </span>
                    <h3>{feature.title}</h3>
                    <p>{feature.excerpt}</p>
                    {feature.author ? (
                      <AuthorBadge
                        author={feature.author}
                        onOpenProfile={(st) => openProfile(st, 'stories')}
                      />
                    ) : (
                      <span className="by">{feature.authorName}</span>
                    )}
                  </div>
                </a>
              )}

              {minis.length > 0 && (
                <div className="minis">
                  {minis.slice(0, 2).map((s) => (
                    <a className="mini" key={s.id} href="#stories" onClick={openStory(s)}>
                      <div className={`ph ${s.color_class || 'c2'}`}>
                        {s.image_url && (
                          <img src={sized(s.image_url, 300)} alt="" loading="lazy" onError={hide} />
                        )}
                      </div>
                      <div>
                        <span className="chip">{s.category || 'Story'}</span>
                        <h3>{s.title}</h3>
                        {s.author ? (
                          <AuthorBadge
                            author={s.author}
                            compact
                            onOpenProfile={(st) => openProfile(st, 'stories')}
                          />
                        ) : (
                          <span className="by">{s.authorName}</span>
                        )}
                      </div>
                    </a>
                  ))}
                </div>
              )}

              <div className="more">
                <a className="btn" href="#all-stories">
                  View all stories ({storiesList.length})
                </a>
              </div>
            </div>
          </section>

          {/* Photos Section (Preview + View All button) */}
          <section id="photos" className="sec">
            <div className="wrap">
              <h2>Photos</h2>
              <p className="sub">Campus corners and small moments we want to keep.</p>
              <div className="snaps">
                {photosList.slice(0, 5).map((p, idx) => {
                  const caption = p.excerpt || p.title || 'campus moment';
                  return (
                    <a className="snap" key={p.id || `${caption}-${idx}`} href="#photos" onClick={openPhoto(p)}>
                      <div className={`ph ${p.color_class || 'c6'}`}>
                        {p.image_url && (
                          <img src={sized(p.image_url, 600)} alt={caption} loading="lazy" onError={hide} />
                        )}
                      </div>
                      <span>{caption}</span>
                      {p.author && (
                        <div className="snap-author">
                          <AuthorBadge
                            author={p.author}
                            compact
                            onOpenProfile={(st) => openProfile(st, 'photos')}
                          />
                        </div>
                      )}
                    </a>
                  );
                })}
              </div>
              <div className="more" style={{ gap: 12, flexWrap: 'wrap' }}>
                <a className="btn" href="#all-photos">
                  View all photos ({photosList.length})
                </a>
                <a className="btn solid" href={currentUser ? '#vault/submit' : '#login'}>
                  {currentUser ? '+ Share a Photo' : 'Login to Share 🔒'}
                </a>
              </div>
            </div>
          </section>

          {/* Creative Work Section (Preview + View All button) */}
          <section id="creative" className="sec">
            <div className="wrap">
              <h2>Creative work</h2>
              <p className="sub">Poems, stories and sketches from the margins of our notebooks.</p>
              <div className="works">
                {creativeList.slice(0, 2).map((w, idx) => (
                  <a
                    className="paper work"
                    key={w.id || `${w.title}-${idx}`}
                    href="#creative"
                    onClick={openCreative(w)}
                  >
                    <span className="tab">{w.category || 'Creative'}</span>
                    {w.image_url ? (
                      <div className={`ph art has-img ${w.color_class || 'c5'}`}>
                        <img src={sized(w.image_url, 800)} alt={w.title || ''} loading="lazy" onError={hide} />
                      </div>
                    ) : (
                      w.color_class && <div className={`ph art ${w.color_class}`} />
                    )}
                    <h3>{w.title}</h3>
                    <p>{w.excerpt}</p>
                    {w.author ? (
                      <AuthorBadge
                        author={w.author}
                        onOpenProfile={(st) => openProfile(st, 'creative')}
                      />
                    ) : (
                      <p className="hand">by {w.authorName || 'JNV Student'}</p>
                    )}
                  </a>
                ))}

                <div className="more" style={{ marginTop: 0 }}>
                  <a className="btn" href="#all-creative">
                    View all creative work ({creativeList.length})
                  </a>
                </div>

                <div className="submit">
                  <b>Wrote, drew or made something?</b>
                  <span>Publish it directly under your student profile in The Chronicle.</span>
                  <a
                    className="btn solid small"
                    href={currentUser ? '#vault/submit' : '#login'}
                    onClick={(e) => {
                      e.preventDefault();
                      if (currentUser) {
                        window.location.hash = 'vault/submit';
                      } else {
                        say('Log in first so your work links to your profile 🔒');
                        window.location.hash = 'login';
                      }
                    }}
                  >
                    {currentUser ? 'Publish Your Piece ✨' : 'Login & Send Your Piece'}
                  </a>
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

      {/* Unlocked Story / Photo / Creative Reader Modal */}
      {readerItem && (
        <>
          <div className="scrim" onClick={() => setReaderItem(null)} />
          <div className="reader-modal" role="dialog" aria-modal="true" aria-label={readerItem.title || readerItem.excerpt}>
            <button type="button" className="x" onClick={() => setReaderItem(null)} aria-label="Close">×</button>
            {readerItem.image_url && (
              <div className={`ph reader-img ${readerItem.color_class || 'c1'}`}>
                <img src={sized(readerItem.image_url, 1200)} alt="" />
              </div>
            )}
            <div className="reader-body">
              {readerItem.category && <span className="chip">{readerItem.category}</span>}
              {readerItem.title && <h3>{readerItem.title}</h3>}
              {readerItem.author ? (
                <AuthorBadge
                  author={readerItem.author}
                  onOpenProfile={(st) => openProfile(st, 'top')}
                />
              ) : (
                readerItem.authorName && <p className="by">{readerItem.authorName}</p>
              )}
              <p className="reader-text">{readerItem.content || readerItem.excerpt}</p>
            </div>
          </div>
        </>
      )}

      <div className={`toast ${toastOn ? 'on' : ''}`} role="status" aria-live="polite">{toast}</div>
    </div>
  );
}
