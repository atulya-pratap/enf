import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';
import './App.css';

// Publishable key: safe to ship, but keep Row Level Security ON (public = read-only) for the student table.
const supabase = createClient('https://pzplzdgdlnjfwbklxbfd.supabase.co', 'sb_publishable_N3pli21Nl9PtLXeFkiuizg_W5Aw5MpM');

const FONTS =
  'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Caveat:wght@600;700&display=swap';
const IMG = (id, w = 800) => `https://images.unsplash.com/${id}?q=75&w=${w}&auto=format&fit=crop`;
// Ask Unsplash for a smaller file when the card is small (faster on mobile data).
const sized = (u, w) => (u && u.includes('unsplash.com') ? u.replace(/([?&])w=\d+/, `$1w=${w}`) : u);
const hide = (e) => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement.classList.add('noimg'); };

const siteData = {
  meta: {
    brand: 'The Chronicle',
    note: 'JNV Varanasi, 2025–26, with love',
    sticker: 'Edition 2025–26',
    headline: ['A year', 'worth', 'keeping.'],
    lede: 'A magazine of the people, places, and quiet spaces between the bells that made our school days ours.',
    cover: IMG('photo-1503676260728-1c00da094a0b', 1400), // replace with your best batch photo
    footerBye: 'The year ends.',
    footerSign: 'The memories don’t.',
    finePrint: 'Made with love by JNV Varanasi, Edition 2025–26.',
    submitUrl: '', // paste a Google Form link so classmates can send their work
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
  // Shown only if the database is empty or offline. Initials cards, never stock photos of strangers.
  peopleFallback: [
    { id: 1, name: 'Aarav Sharma', class: 12, section: 'Maths', house: 'Shivalik', roll_no: 1, favourite_quote: 'Lead by example.', bio: 'Always ready for evening football and late-night exam prep.', hobbies: 'Football, Chess, Sketching', favourite_subject: 'Physics', future_goal: 'Aerospace Engineering' },
    { id: 2, name: 'Neha Verma', class: 12, section: 'Bio', house: 'Nilgiri', roll_no: 3, favourite_quote: 'Leave it on the field.', bio: 'Track sprinter by evening, biology notebook perfectionist by night.', hobbies: 'Athletics, Reading', favourite_subject: 'Biology', future_goal: 'Medicine' },
    { id: 3, name: 'Vikram R.', class: 12, section: 'Maths', house: 'Udaygiri', roll_no: 4, favourite_quote: 'Art speaks where words pause.', hobbies: 'Guitar, Watercolour', favourite_subject: 'Mathematics', future_goal: 'Product Design' },
    { id: 4, name: 'Ishita M.', class: 12, section: 'Bio', house: 'Aravali', roll_no: 5, favourite_quote: 'Five more minutes before the bell.', hobbies: 'Poetry, Debate', favourite_subject: 'Chemistry', future_goal: 'Biotechnology' },
  ],
  stories: [
    { id: 1, title: 'The Quiet Before the Bell', category: 'Campus Life', author: 'Ananya S., Class XI', excerpt: 'At 5:30 AM, before the PT whistle blows, the campus belongs to the fog and the early risers.', image: IMG('photo-1503676260728-1c00da094a0b'), colorClass: 'c6' },
    { id: 2, title: 'Mess Duty Memoirs', category: 'Hostel Stories', author: 'Rahul M., Class XII', excerpt: 'Serving hundreds of students teaches you more about management than any textbook ever could.', image: IMG('photo-1555939594-58d7cb561ad1'), colorClass: 'c5' },
    { id: 3, title: 'Beyond the Whiteboard', category: 'Academics', author: 'Priya V., Class X', excerpt: 'When the syllabus ends, the real learning begins. A look at our late-night study circles.', image: IMG('photo-1497633762265-9d179a990aa6'), colorClass: 'c2' },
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

const cleanText = (v) => (v === null || v === undefined ? '' : String(v).trim());

const getPhotoUrl = (p) => {
  const u = p?.image_url || p?.photo_url || p?.avatar_url || p?.photo || p?.image;
  return typeof u === 'string' && u.trim() !== '' ? u.trim() : null;
};

const getRollNumber = (p) => {
  const r = p?.roll_no ?? p?.roll ?? p?.rollNo ?? p?.roll_number ?? p?.rollnumber;
  if (r === null || r === undefined || String(r).trim() === '') return null;
  const num = Number(r);
  return Number.isFinite(num) ? String(Math.trunc(num)) : String(r).trim();
};

const formatAcademicLine = (p) => {
  const cls = cleanText(p?.class);
  const sec = cleanText(p?.section);
  const roll = getRollNumber(p);
  const classPart = cls ? `Class ${cls}${sec ? ` (${sec})` : ''}` : sec;
  return [p?.role, classPart, roll ? `Roll ${roll}` : ''].filter(Boolean).join(' • ') || 'JNV Varanasi';
};

const parseInstagram = (raw) => {
  const s = cleanText(raw);
  if (!s) return null;
  const stripped = s
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
    .replace(/^(www\.)?instagram\.com\//i, '')
    .replace(/^@+/, '')
    .replace(/\/+$/, '')
    .split('?')[0]
    .trim();
  if (!stripped) return null;
  return {
    handle: `@${stripped}`,
    url: `https://www.instagram.com/${encodeURIComponent(stripped)}/`,
  };
};

const splitTags = (raw) => {
  const s = cleanText(raw).replace(/,+$/, '');
  if (!s) return [];
  // Keep parenthetical groups like "programming(Arduino, Raspberry Pi, ESP-32)" intact
  const parts = s.split(/,(?![^()]*\))/).map((item) => item.trim()).filter(Boolean);
  return parts.length > 1 ? parts : [s];
};

const getHouseTone = (house) => {
  const h = cleanText(house).toLowerCase();
  if (h.includes('shivalik')) return 'house-shivalik';
  if (h.includes('aravali')) return 'house-aravali';
  if (h.includes('nilgiri')) return 'house-nilgiri';
  if (h.includes('udaygiri')) return 'house-udaygiri';
  return '';
};

const sortStudents = (list) =>
  [...list].sort((a, b) => {
    const pa = getPhotoUrl(a) ? 1 : 0;
    const pb = getPhotoUrl(b) ? 1 : 0;
    if (pa !== pb) return pb - pa; // photos first
    return (a?.name || '').trim().localeCompare((b?.name || '').trim(), undefined, { sensitivity: 'base' });
  });

const tagline = (p) => cleanText(p?.quote || p?.favourite_quote) || 'Batch of 2025–26';

function Photo({ person, w }) {
  const [bad, setBad] = useState(false);
  useEffect(() => { setBad(false); }, [person?.id, person?.photo_url, person?.image_url]);
  const url = bad ? null : getPhotoUrl(person);
  return url ? (
    <img src={sized(url, w)} alt={person.name} loading="lazy" decoding="async" onError={() => setBad(true)} />
  ) : (
    <b>{(person.name || '?').charAt(0).toUpperCase()}</b>
  );
}

function StudentCard({ person, index, onSelect }) {
  const sub = formatAcademicLine(person);
  const house = cleanText(person.house);
  return (
    <a
      className="id"
      href="#people"
      aria-label={`Open profile of ${person.name}`}
      onClick={(e) => { e.preventDefault(); onSelect(person, index); }}
    >
      <i className="slot" />
      <div className={`ph ${badgeColors[index % badgeColors.length]}`}><Photo person={person} w={400} /></div>
      {house && <span className={`id-house ${getHouseTone(house)}`}>{house}</span>}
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

function Sheet({ person, index, total, onClose, onStep }) {
  const sheetRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && total > 1) onStep(1);
      if (e.key === 'ArrowLeft' && total > 1) onStep(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose, onStep, total]);

  useEffect(() => {
    if (sheetRef.current) sheetRef.current.scrollTop = 0;
  }, [person?.id, person?.name]);

  const sub = formatAcademicLine(person);
  const house = cleanText(person.house);
  const quote = cleanText(person.favourite_quote || person.quote);
  const bio = cleanText(person.bio);
  const insta = parseInstagram(person.instagram);

  const favourites = [
    { label: 'Favourite Subject', value: cleanText(person.favourite_subject) },
    { label: 'Favourite Book', value: cleanText(person.favourite_book) },
    { label: 'Favourite Movie / Anime', value: cleanText(person.favourite_movie) },
    { label: 'Favourite Song', value: cleanText(person.favourite_song) },
  ].filter((item) => item.value);

  const chronicles = [
    { label: 'What Navodaya means to me', value: cleanText(person.navodaya_means) },
    { label: 'Favourite JNV memory', value: cleanText(person.favourite_jnv_memory || person.favourite_memory || person.memory) },
    { label: 'What I will miss most', value: cleanText(person.what_i_will_miss) },
    { label: 'How JNV changed me', value: cleanText(person.how_jnv_changed_me) },
  ].filter((item) => item.value);

  const favTeacher = cleanText(person.favourite_teacher);
  const favTeacherReason = cleanText(person.favourite_teacher_reason);
  const hobbies = splitTags(person.hobbies);
  const interests = splitTags(person.interests);
  const hiddenTalent = cleanText(person.hidden_talent);
  const achievements = cleanText(person.achievements);
  const futureGoal = cleanText(person.future_goal || person.ambition || person.plan);
  const extraTitle = cleanText(person.anything_else);
  const extraBody = cleanText(person.anything_else_brief);

  const hasRichDetails =
    Boolean(quote || bio || insta || favTeacher || hiddenTalent || achievements || futureGoal || extraTitle || extraBody) ||
    favourites.length > 0 ||
    chronicles.length > 0 ||
    hobbies.length > 0 ||
    interests.length > 0;

  const colorClass = badgeColors[(index ?? 0) % badgeColors.length];

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div
        ref={sheetRef}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={`${person.name} — Student Profile`}
      >
        <div className="sheet-top">
          <div className="grip" />
          <div className="sheet-controls">
            {total > 1 && (
              <div className="sheet-nav" aria-label="Switch classmate">
                <button type="button" className="nav-pill" onClick={() => onStep(-1)} aria-label="Previous student">
                  ← Prev
                </button>
                <span className="nav-count">{index + 1} / {total}</span>
                <button type="button" className="nav-pill" onClick={() => onStep(1)} aria-label="Next student">
                  Next →
                </button>
              </div>
            )}
            <button type="button" className="x" onClick={onClose} aria-label="Close profile" autoFocus>×</button>
          </div>
        </div>

        {/* Hero Identity Card */}
        <header className="prof-hero">
          <div className={`ph big ${colorClass}`}>
            <Photo person={person} w={800} />
          </div>
          <div className="prof-head">
            <div className="prof-badges">
              {house && <span className={`pill house ${getHouseTone(house)}`}>{house} House</span>}
              <span className="pill">{sub}</span>
            </div>
            <h3>{person.name}</h3>
            {insta && (
              <a className="insta-link" href={insta.url} target="_blank" rel="noopener noreferrer">
                <span aria-hidden="true">↗</span> {insta.handle}
              </a>
            )}
          </div>
        </header>

        {/* Pull Quote */}
        {quote && (
          <blockquote className="prof-quote">
            <span>“{quote.replace(/^[“"]|[”"]$/g, '')}”</span>
          </blockquote>
        )}

        {/* Bio */}
        {bio && (
          <section className="prof-sec">
            <h4 className="prof-lbl">About</h4>
            <p className="prof-bio">{bio}</p>
          </section>
        )}

        {/* Navodaya Chronicles (Notebook Paper) */}
        {(chronicles.length > 0 || favTeacher) && (
          <section className="prof-sec">
            <h4 className="prof-lbl">Navodaya Chronicles</h4>
            <div className="paper prof-paper">
              {chronicles.map((item) => (
                <div className="entry" key={item.label}>
                  <span className="entry-k">{item.label}</span>
                  <p>{item.value}</p>
                </div>
              ))}
              {favTeacher && (
                <div className="entry">
                  <span className="entry-k">Favourite Teacher</span>
                  <p>
                    <strong>{favTeacher}</strong>
                    {favTeacherReason && <span className="entry-sub"> — {favTeacherReason}</span>}
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Favourites Bento Grid */}
        {favourites.length > 0 && (
          <section className="prof-sec">
            <h4 className="prof-lbl">Favourites</h4>
            <div className="fav-grid">
              {favourites.map((f) => (
                <div className="fav-card" key={f.label}>
                  <span>{f.label}</span>
                  <strong>{f.value}</strong>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Hobbies, Interests, Hidden Talent & Achievements */}
        {(hobbies.length > 0 || interests.length > 0 || hiddenTalent || achievements) && (
          <section className="prof-sec">
            <h4 className="prof-lbl">Beyond the Classroom</h4>
            <div className="detail-stack">
              {hobbies.length > 0 && (
                <div className="detail-box">
                  <span className="detail-k">Hobbies</span>
                  <div className="tag-list">
                    {hobbies.map((tag) => <span className="tag" key={tag}>{tag}</span>)}
                  </div>
                </div>
              )}
              {interests.length > 0 && (
                <div className="detail-box">
                  <span className="detail-k">Interests</span>
                  <div className="tag-list">
                    {interests.map((tag) => <span className="tag" key={tag}>{tag}</span>)}
                  </div>
                </div>
              )}
              {hiddenTalent && (
                <div className="detail-box">
                  <span className="detail-k">Hidden Talent</span>
                  <p>{hiddenTalent}</p>
                </div>
              )}
              {achievements && (
                <div className="detail-box">
                  <span className="detail-k">Achievements</span>
                  <p>{achievements}</p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Future Goal & Parting Note */}
        {(futureGoal || extraTitle || extraBody) && (
          <section className="prof-sec">
            {futureGoal && (
              <div className="goal-card">
                <span className="tab">Next Chapter</span>
                <p>{futureGoal}</p>
              </div>
            )}
            {(extraTitle || extraBody) && (
              <div className="parting-card">
                {extraTitle && <h5>{extraTitle}</h5>}
                {extraBody && <p>{extraBody}</p>}
              </div>
            )}
          </section>
        )}

        {!hasRichDetails && (
          <div className="prof-empty">
            <p className="hand">Still writing their chronicle page…</p>
            <span>More memories and favourites coming soon.</span>
          </div>
        )}
      </div>
    </>
  );
}

export default function App() {
  const m = siteData.meta;
  const [peopleData, setPeopleData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [selectedState, setSelectedState] = useState(null); // { list, index }
  const [toast, setToast] = useState('');
  const [toastOn, setToastOn] = useState(false);
  const wallRef = useRef(null);

  // One theme system instead of a separate /light/ copy of the site.
  const [theme, setTheme] = useState(() => {
    try { const s = localStorage.getItem('theme'); if (s) return s; } catch {}
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch {}
  }, [theme]);

  // Tiny hash router: #people is a page, any other hash scrolls to a section on Home.
  const readHash = () => window.location.hash.replace(/^#\/?/, '');
  const [hash, setHash] = useState(readHash);
  useEffect(() => {
    const f = () => setHash(readHash());
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  const page = hash === 'people' ? 'people' : 'home';
  useEffect(() => {
    if (page === 'people' || !hash || hash === 'top') { window.scrollTo({ top: 0 }); return undefined; }
    const t = setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' }), 30);
    return () => clearTimeout(t);
  }, [hash, page]);

  useEffect(() => {
    document.title = `${m.brand}: JNV Varanasi, Edition 2025–26`;
    if (!document.querySelector(`link[href="${FONTS}"]`)) {
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = FONTS;
      document.head.appendChild(l);
    }
  }, [m.brand]);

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

  // The scribbles write themselves in once, when the wall scrolls into view.
  useEffect(() => {
    const el = wallRef.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) { el.classList.add('in'); return undefined; }
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { el.classList.add('in'); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [page]);

  useEffect(() => {
    if (!toastOn) return undefined;
    const t = setTimeout(() => setToastOn(false), 2400);
    return () => clearTimeout(t);
  }, [toastOn, toast]);
  const say = (msg) => { setToast(msg); setToastOn(true); };
  const soon = (what) => (e) => { e.preventDefault(); say(`The full ${what} page is coming soon`); };
  const close = useCallback(() => setSelectedState(null), []);
  const stepProfile = useCallback((dir) => {
    setSelectedState((prev) => {
      if (!prev || prev.list.length <= 1) return prev;
      const nextIndex = (prev.index + dir + prev.list.length) % prev.list.length;
      return { ...prev, index: nextIndex };
    });
  }, []);

  const people = useMemo(() => sortStudents(peopleData), [peopleData]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return people;
    return people.filter((p) =>
      [p.name, p.role, p.class, p.section, p.house, getRollNumber(p)].some((v) =>
        String(v || '').toLowerCase().includes(q)
      )
    );
  }, [people, query]);

  const [feature, ...minis] = siteData.stories;
  const navLink = ([label, href, pg]) => (
    <a key={label} href={href} className={pg && pg === page ? 'on' : ''}>{label}</a>
  );

  const activePerson = selectedState ? selectedState.list[selectedState.index] : null;

  return (
    <div id="top" className="app">
      <header className="bar">
        <div className="wrap">
          <a className="brand" href="#top">{m.brand}</a>
          <nav aria-label="Main">{links.slice(1).map(navLink)}</nav>
          <button
            className="theme"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? '☀' : '☾'}
          </button>
        </div>
      </header>

      {page === 'people' ? (
        <main className="wrap page">
          <a href="#top" className="btn small">← Back to magazine</a>
          <p className="note">{loading ? 'the whole batch' : `${people.length} faces, A to Z`}</p>
          <h2>People</h2>
          <p className="sub">Everyone who made these years. Tap any picture to open their full profile.</p>
          <input
            type="search"
            className="search-bar"
            placeholder="Search by name, roll number, house or section…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search students"
          />
          {loading ? (
            <div className="people"><Skeletons n={6} /></div>
          ) : filtered.length === 0 ? (
            <p className="sub">No one by that name yet. Try a first name, house, or roll number.</p>
          ) : (
            <div className="people">
              {filtered.map((p, i) => (
                <StudentCard
                  key={p.id || `${p.name}-${i}`}
                  person={p}
                  index={i}
                  onSelect={(_, idx) => setSelectedState({ list: filtered, index: idx })}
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
                <a className="btn" href="#note">Read our note</a>
              </div>
              <ul className="toc" aria-label="Inside this issue">
                {siteData.contents.map((c) => (
                  <li key={c.to}><a href={`#${c.to}`}><b>{c.p}</b>{c.t}</a></li>
                ))}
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
              <p className="sub">The faces behind the batch. Swipe, then tap any picture to read their full profile.</p>
              <div className="row">
                {loading ? (
                  <Skeletons n={4} />
                ) : (
                  people.slice(0, 8).map((p, i) => (
                    <StudentCard
                      key={p.id || `${p.name}-${i}`}
                      person={p}
                      index={i}
                      onSelect={(_, idx) => setSelectedState({ list: people, index: idx })}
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
              <p className="sub">Moments from between the bells, told by us.</p>
              <a className="feature" href="#stories" onClick={soon('story')}>
                <div className={`ph ${feature.colorClass}`}>
                  <img src={sized(feature.image, 800)} alt="" loading="lazy" onError={hide} />
                </div>
                <div className="fb">
                  <span className="chip">{feature.category}</span>
                  <h3>{feature.title}</h3>
                  <p>{feature.excerpt}</p>
                  <span className="by">{feature.author}</span>
                </div>
              </a>
              <div className="minis">
                {minis.map((s) => (
                  <a className="mini" key={s.id} href="#stories" onClick={soon('story')}>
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
                  <a className="snap" key={p.caption} href="#photos" onClick={soon('photo')}>
                    <div className={`ph ${p.color}`}>
                      {p.image && <img src={sized(p.image, 600)} alt={p.caption} loading="lazy" onError={hide} />}
                    </div>
                    <span>{p.caption}</span>
                  </a>
                ))}
              </div>
              <div className="more"><a className="btn" href="#photos" onClick={soon('photo gallery')}>View all photos</a></div>
            </div>
          </section>

          <section id="creative" className="sec">
            <div className="wrap">
              <h2>Creative work</h2>
              <p className="sub">Poems, stories and sketches from the margins of our notebooks.</p>
              <div className="works">
                {siteData.creativeWorks.map((w) => (
                  <a className="paper work" key={w.title} href="#creative" onClick={soon(w.category.toLowerCase())}>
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
              <div className="more"><a className="btn" href="#creative" onClick={soon('creative work')}>View all work</a></div>
            </div>
          </section>
        </main>
      )}

      <footer className="foot">
        <div className="wrap">
          <p className="bye">{m.footerBye}</p>
          <p className="sign">{m.footerSign}</p>
          <nav aria-label="Footer">{links.slice(1).map(navLink)}</nav>
          <p className="fine">{m.finePrint}</p>
        </div>
      </footer>

      <nav className="dock" aria-label="Quick navigation">{links.map(navLink)}</nav>
      {activePerson && (
        <Sheet
          person={activePerson}
          index={selectedState.index}
          total={selectedState.list.length}
          onClose={close}
          onStep={stepProfile}
        />
      )}
      <div className={`toast ${toastOn ? 'on' : ''}`} role="status" aria-live="polite">{toast}</div>
    </div>
  );
}
