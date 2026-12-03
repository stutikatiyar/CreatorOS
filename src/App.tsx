import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  Airplay,
  AlignLeft,
  Archive,
  AtSign as Instagram,
  AudioLines,
  BarChart3,
  Bell,
  Blocks,
  Bot,
  BrainCircuit,
  CalendarDays,
  Captions,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clapperboard,
  Clock3,
  CloudUpload,
  Code2,
  Command,
  Copy,
  Crop,
  FileAudio,
  FileText,
  FileVideo,
  Filter,
  FolderKanban,
  Gauge,
  Globe2,
  Grid2X2,
  Image,
  Inbox,
  Layers3,
  LayoutDashboard,
  Library,
  LogOut,
  Lightbulb,
  Link2,
  ListFilter,
  Menu,
  MessageSquareText,
  Mic2,
  Monitor,
  Moon,
  MoreHorizontal,
  MousePointer2,
  Move,
  Music2,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  PenLine,
  Play,
  Plus,
  Podcast,
  Redo2,
  RotateCcw,
  Scissors,
  Search,
  Settings,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Square,
  Sun,
  Target,
  Trash2,
  TrendingUp,
  Upload,
  UserRound,
  UsersRound,
  WandSparkles,
  Workflow,
  X,
  Zap,
} from "lucide-react";

import { useAuth } from "./hooks/useAuth";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { AuthPage } from "./pages/auth/AuthPage";

type IconType = typeof LayoutDashboard;
type NavItem = { label: string; icon: IconType };
type ThemeMode = "light" | "dark" | "system";

const navigation: { group: string; items: NavItem[] }[] = [
  {
    group: "Workspace",
    items: [
      { label: "Overview", icon: LayoutDashboard },
      { label: "My Projects", icon: FolderKanban },
      { label: "Media Library", icon: Library },
      { label: "Recent Activity", icon: Activity },
    ],
  },
  {
    group: "Creation",
    items: [
      { label: "AI Script Studio", icon: PenLine },
      { label: "Audio Lab", icon: AudioLines },
      { label: "Transcription Studio", icon: Captions },
      { label: "Video Studio", icon: Clapperboard },
      { label: "Creative Studio", icon: Layers3 },
    ],
  },
  {
    group: "Intelligence",
    items: [
      { label: "Reel Analyzer", icon: Gauge },
      { label: "Profile Optimizer", icon: Instagram },
      { label: "SEO Intelligence", icon: Search },
      { label: "Audience Analytics", icon: BarChart3 },
      { label: "Competitor Research", icon: UsersRound },
    ],
  },
  {
    group: "Planning",
    items: [
      { label: "Content Calendar", icon: CalendarDays },
      { label: "Idea Vault", icon: Lightbulb },
      { label: "Publishing Studio", icon: Share2 },
    ],
  },
  {
    group: "AI Workspace",
    items: [
      { label: "Creator Copilot", icon: MessageSquareText },
      { label: "AI Agents", icon: Bot },
      { label: "Creator Memory", icon: BrainCircuit },
      { label: "Automation Workflows", icon: Workflow },
    ],
  },
  {
    group: "System",
    items: [
      { label: "Processing Jobs", icon: Activity },
      { label: "Integrations", icon: Blocks },
      { label: "Developer Observability", icon: Code2 },
      { label: "Settings", icon: Settings },
    ],
  },
];

const projects = [
  {
    title: "Khamoshi bhi ek zubaan hai",
    type: "Poetry reel",
    status: "Editing",
    progress: 72,
    accent: "#bdf550",
    date: "Edited 18m ago",
  },
  {
    title: "Why stories change our memory",
    type: "Psychology reel",
    status: "Scripting",
    progress: 44,
    accent: "#38bdf8",
    date: "Edited yesterday",
  },
  {
    title: "Virginia Woolf: A Room of One’s Own",
    type: "Literary analysis",
    status: "Ready",
    progress: 100,
    accent: "#34d399",
    date: "Ready to publish",
  },
  {
    title: "Monsoon editorial transformation",
    type: "Creative makeup",
    status: "Idea",
    progress: 18,
    accent: "#f59e0b",
    date: "Created Jun 12",
  },
];

const wave = Array.from(
  { length: 92 },
  (_, i) => 18 + Math.abs(Math.sin(i * 0.54) * 42 + Math.cos(i * 0.21) * 18),
);

function Button({
  children,
  variant = "primary",
  onClick,
  className = "",
  disabled = false,
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <button disabled={disabled} onClick={onClick} className={`button ${variant} ${className}`}>
      {children}
    </button>
  );
}

function Badge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "success" | "warning" | "accent" | "info";
}) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

function SectionTitle({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="section-title">
      <div>
        {eyebrow && <span>{eyebrow}</span>}
        <h2>{title}</h2>
      </div>
      {action}
    </div>
  );
}

function MiniWave({ active = 46 }: { active?: number }) {
  return (
    <div className="mini-wave">
      {wave.map((h, i) => (
        <i key={i} className={i < active ? "played" : ""} style={{ height: `${h}%` }} />
      ))}
    </div>
  );
}

function Dashboard({
  onNavigate,
  onUpload,
}: {
  onNavigate: (s: string) => void;
  onUpload: () => void;
}) {
  const { user } = useAuth();
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const quick = [
    ["Upload video", Upload, onUpload],
    ["Transcribe audio", Captions, () => onNavigate("Transcription Studio")],
    ["Analyze reel", Gauge, () => onNavigate("Reel Analyzer")],
    ["Generate script", PenLine, () => onNavigate("AI Script Studio")],
    ["Optimize bio", Instagram, () => onNavigate("Profile Optimizer")],
  ] as const;
  return (
    <div className="dashboard page-enter">
      <section className="welcome">
        <div>
          <p className="eyebrow">{now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }).toUpperCase()}</p>
          <h1>
            {greeting}, <em>{user?.full_name.trim().split(/\s+/)[0] ?? "Creator"}.</em>
          </h1>
          <p>Three projects are moving. Your poetry reel is ready for a final pacing review.</p>
        </div>
        <div className="focus-brief">
          <span>
            <Sparkles size={15} /> CREATOR BRIEF
          </span>
          <strong>Publish while the idea is still alive.</strong>
          <p>Your audience saves reflective stories 1.8× more often on Thursdays.</p>
          <button onClick={() => onNavigate("Audience Analytics")}>
            View evidence <ChevronRight size={14} />
          </button>
        </div>
      </section>

      <section className="create-strip">
        <div className="create-prompt">
          <div className="prompt-icon">
            <Plus size={22} />
          </div>
          <div>
            <strong>What are we creating today?</strong>
            <span>Start with an idea, file, or blank canvas</span>
          </div>
        </div>
        <div className="quick-actions">
          {quick.map(([label, Icon, fn]) => (
            <button key={label} onClick={fn}>
              <Icon size={17} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="metrics-grid">
        <div className="metric feature">
          <div>
            <span>CONTENT PERFORMANCE</span>
            <Badge tone="success">+12.4%</Badge>
          </div>
          <strong>284.6K</strong>
          <p>Total views · last 30 days</p>
          <svg viewBox="0 0 360 70" preserveAspectRatio="none">
            <path d="M0 59 C30 56,45 42,72 48 S112 57,137 35 S177 21,202 32 S244 45,270 22 S326 11,360 5" />
          </svg>
        </div>
        <div className="metric">
          <span>AVG. WATCH TIME</span>
          <strong>
            18.4<small>s</small>
          </strong>
          <p>
            <TrendingUp size={14} /> 2.1s from last month
          </p>
        </div>
        <div className="metric">
          <span>ENGAGEMENT</span>
          <strong>
            8.7<small>%</small>
          </strong>
          <p>
            <TrendingUp size={14} /> Top 12% of your posts
          </p>
        </div>
        <div className="metric">
          <span>PUBLISHED</span>
          <strong>14</strong>
          <p>of 18 planned this month</p>
          <div className="progress">
            <i style={{ width: "78%" }} />
          </div>
        </div>
      </section>

      <div className="dashboard-columns">
        <section className="panel projects-panel">
          <SectionTitle
            eyebrow="IN MOTION"
            title="Active projects"
            action={
              <button className="text-button" onClick={() => onNavigate("My Projects")}>
                View all <ChevronRight size={14} />
              </button>
            }
          />
          <div className="project-list">
            {projects.slice(0, 3).map((p, i) => (
              <button
                className="project-row"
                key={p.title}
                onClick={() => onNavigate(i === 0 ? "Video Studio" : "My Projects")}
              >
                <div
                  className="project-thumb"
                  style={{ "--accent": p.accent } as React.CSSProperties}
                >
                  {i === 0 ? <span>ख़ामोशी</span> : i === 1 ? <BrainCircuit /> : <FileVideo />}
                </div>
                <div className="project-main">
                  <strong>{p.title}</strong>
                  <span>
                    {p.type} · {p.date}
                  </span>
                  <div className="progress">
                    <i style={{ width: `${p.progress}%`, background: p.accent }} />
                  </div>
                </div>
                <Badge
                  tone={
                    p.status === "Ready" ? "success" : p.status === "Editing" ? "accent" : "neutral"
                  }
                >
                  {p.status}
                </Badge>
                <MoreHorizontal size={18} />
              </button>
            ))}
          </div>
        </section>
        <section className="panel schedule-panel">
          <SectionTitle
            eyebrow="UP NEXT"
            title="Publishing queue"
            action={
              <button className="icon-button">
                <MoreHorizontal size={17} />
              </button>
            }
          />
          <div className="schedule-date">
            <strong>20</strong>
            <span>
              JUN
              <br />
              FRIDAY
            </span>
            <i />
            <Badge tone="accent">2 posts</Badge>
          </div>
          <div className="schedule-item">
            <div className="platform ig">
              <Instagram size={16} />
            </div>
            <div>
              <strong>Khamoshi bhi ek zubaan hai</strong>
              <span>Instagram Reel · 7:30 PM</span>
            </div>
            <Badge tone="warning">Review</Badge>
          </div>
          <div className="schedule-item">
            <div className="platform yt">
              <Play size={15} />
            </div>
            <div>
              <strong>Reading Woolf today</strong>
              <span>YouTube Short · 9:00 PM</span>
            </div>
            <Badge tone="success">Ready</Badge>
          </div>
          <button className="calendar-link" onClick={() => onNavigate("Content Calendar")}>
            <CalendarDays size={16} /> Open content calendar
          </button>
        </section>
      </div>

      <section className="panel insight-row">
        <div className="insight-mark">
          <Sparkles size={19} />
        </div>
        <div>
          <span>CREATOR BRAIN · WEEKLY PATTERN</span>
          <strong>Your strongest openings begin with a quiet contradiction.</strong>
          <p>
            Across your last 12 reels, reflective hooks held 23% more viewers past the 3-second mark
            than direct questions. This is an editorial pattern, not a prediction.
          </p>
        </div>
        <Button variant="secondary" onClick={() => onNavigate("Creator Memory")}>
          Explore pattern
        </Button>
        <button className="icon-button">
          <X size={16} />
        </button>
      </section>
    </div>
  );
}

function ProjectsView({ onOpen }: { onOpen: () => void }) {
  const [view, setView] = useState("grid");
  return (
    <div className="page-enter">
      <div className="page-heading">
        <div>
          <p className="eyebrow">WORKSPACE</p>
          <h1>My Projects</h1>
          <p>Every idea, asset, edit and performance signal in one place.</p>
        </div>
        <Button>
          <Plus size={16} /> New project
        </Button>
      </div>
      <div className="toolbar">
        <div className="inline-search">
          <Search size={16} />
          <input placeholder="Search projects..." />
        </div>
        <Button variant="secondary">
          <Filter size={15} /> Filter
        </Button>
        <Button variant="secondary">
          <ListFilter size={15} /> Last updated
        </Button>
        <div className="segmented">
          <button className={view === "grid" ? "active" : ""} onClick={() => setView("grid")}>
            <Grid2X2 size={15} />
          </button>
          <button className={view === "list" ? "active" : ""} onClick={() => setView("list")}>
            <AlignLeft size={15} />
          </button>
        </div>
      </div>
      <div className={view === "grid" ? "project-grid" : "project-grid list"}>
        {projects.map((p, i) => (
          <button className="project-card" onClick={onOpen} key={p.title}>
            <div className={`project-cover cover-${i}`}>
              <span>
                {i === 0
                  ? "ख़ामोशी भी एक ज़ुबान है"
                  : i === 1
                    ? "MEMORY / STORY"
                    : i === 2
                      ? "VIRGINIA WOOLF"
                      : "MONSOON"}
              </span>
              <div>
                <Play size={16} />
                {i === 0 ? "00:32" : i === 1 ? "00:48" : i === 2 ? "08:24" : "00:27"}
              </div>
            </div>
            <div className="project-info">
              <div>
                <Badge
                  tone={
                    p.status === "Ready" ? "success" : p.status === "Editing" ? "accent" : "neutral"
                  }
                >
                  {p.status}
                </Badge>
                <MoreHorizontal size={17} />
              </div>
              <strong>{p.title}</strong>
              <p>
                {p.type} · {p.date}
              </p>
              <div className="avatars">
                <span>A</span>
                <span>12 assets</span>
                <i />
                <span>{p.progress}%</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function AudioLab() {
  const [playing, setPlaying] = useState(false);
  const [gain, setGain] = useState(3);
  const [processed, setProcessed] = useState(true);
  return (
    <div className="studio-page page-enter">
      <div className="studio-heading">
        <div>
          <p className="eyebrow">AUDIO INTELLIGENCE</p>
          <h1>Audio Lab</h1>
        </div>
        <div>
          <Badge tone="success">
            <CheckCircle2 size={12} /> Changes saved
          </Badge>
          <Button variant="secondary">
            <RotateCcw size={15} /> Reset
          </Button>
          <Button>Export audio</Button>
        </div>
      </div>
      <div className="audio-layout">
        <aside className="tools-panel">
          <p className="panel-label">PROCESSING TOOLS</p>
          {[
            ["Enhance voice", WandSparkles],
            ["Remove noise", AudioLines],
            ["Normalize volume", SlidersHorizontal],
            ["Remove silence", Scissors],
            ["Separate stems", Music2],
            ["Measure loudness", Gauge],
          ].map(([x, I], i) => (
            <button className={i === 0 ? "active" : ""} key={x as string}>
              {<I size={17} />}
              <span>{x as string}</span>
              {i === 0 && <ChevronRight size={15} />}
            </button>
          ))}
          <p className="panel-label top-gap">FILE</p>
          <div className="file-block">
            <FileAudio size={20} />
            <div>
              <strong>khamoshi_voice_03.wav</strong>
              <span>48 kHz · 24-bit · Mono</span>
            </div>
          </div>
        </aside>
        <main className="audio-workspace">
          <div className="audio-title">
            <div>
              <h3>khamoshi_voice_03</h3>
              <span>00:00:32.480 · WAV · 12.4 MB</span>
            </div>
            <div className="before-after">
              <button className={!processed ? "active" : ""} onClick={() => setProcessed(false)}>
                Original
              </button>
              <button className={processed ? "active" : ""} onClick={() => setProcessed(true)}>
                Enhanced
              </button>
            </div>
          </div>
          <div className="wave-ruler">
            {["00:00", "00:05", "00:10", "00:15", "00:20", "00:25", "00:30"].map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
          <div className="large-wave">
            <div className="silence s1">SILENCE</div>
            <div className="silence s2">SILENCE</div>
            {wave.concat(wave.slice(0, 28)).map((h, i) => (
              <i key={i} style={{ height: `${processed ? h : Math.min(98, h * 1.15)}%` }} />
            ))}
            <b style={{ left: "38%" }}>
              <span>00:12.344</span>
            </b>
          </div>
          <div className="transport">
            <button>
              <ChevronLeft size={19} />
            </button>
            <button className="play" onClick={() => setPlaying(!playing)}>
              {playing ? <Pause size={20} /> : <Play size={20} />}
            </button>
            <button>
              <ChevronRight size={19} />
            </button>
            <span className="time">
              00:12.344 <i>/ 00:32.480</i>
            </span>
            <div />
            <button>1×</button>
            <button>
              <AudioLines size={18} />
            </button>
          </div>
          <div className="quality-strip">
            <div>
              <CheckCircle2 size={17} />
              <span>
                <strong>Clean signal</strong>No clipping detected
              </span>
            </div>
            <div>
              <Activity size={17} />
              <span>
                <strong>-14.2 LUFS</strong>Target: -14 LUFS
              </span>
            </div>
            <div>
              <Gauge size={17} />
              <span>
                <strong>92 / 100</strong>Audio quality
              </span>
            </div>
          </div>
        </main>
        <aside className="settings-panel">
          <div className="panel-head">
            <strong>Voice enhancement</strong>
            <button className="icon-button">
              <MoreHorizontal size={16} />
            </button>
          </div>
          <p>Improve clarity while preserving the natural texture of your voice.</p>
          <label>
            <span>
              Enhancement <b>72%</b>
            </span>
            <input type="range" value="72" readOnly />
          </label>
          <label>
            <span>
              Noise reduction <b>Medium</b>
            </span>
            <input type="range" value="48" readOnly />
          </label>
          <label>
            <span>
              Gain{" "}
              <b>
                {gain > 0 ? "+" : ""}
                {gain}.0 dB
              </b>
            </span>
            <input
              type="range"
              min="-12"
              max="12"
              value={gain}
              onChange={(e) => setGain(+e.target.value)}
            />
          </label>
          <div className="setting-row">
            <span>Target loudness</span>
            <button>
              -14 LUFS <ChevronDown size={14} />
            </button>
          </div>
          <div className="setting-row">
            <span>Output format</span>
            <button>
              WAV <ChevronDown size={14} />
            </button>
          </div>
          <div className="setting-row">
            <span>Sample rate</span>
            <button>
              48 kHz <ChevronDown size={14} />
            </button>
          </div>
          <div className="notice">
            <Sparkles size={16} />
            <p>
              <strong>Recommended for spoken word</strong>These settings preserve breath detail and
              natural dynamics.
            </p>
          </div>
          <Button className="wide">Apply enhancement</Button>
        </aside>
      </div>
    </div>
  );
}

function TranscriptionStudio() {
  const [mode, setMode] = useState("Clean transcript");
  const [active, setActive] = useState(1);
  const segments = [
    ["00:00", "कभी-कभी हम जो नहीं कहते, वही सबसे ज़्यादा सुनाई देता है।"],
    ["00:06", "Silence has its own vocabulary — a pause, a glance, the space between two people."],
    ["00:15", "और शायद इसीलिए, कुछ रिश्ते शब्दों से नहीं, ख़ामोशी से याद रहते हैं।"],
    ["00:24", "Maybe the things we never said were the most honest things about us."],
  ];
  return (
    <div className="studio-page page-enter">
      <div className="studio-heading">
        <div>
          <p className="eyebrow">SPEECH INTELLIGENCE</p>
          <h1>Transcription Studio</h1>
        </div>
        <div>
          <Button variant="secondary">
            <Share2 size={15} /> Share
          </Button>
          <Button>
            Export transcript <ChevronDown size={14} />
          </Button>
        </div>
      </div>
      <div className="transcript-layout">
        <aside className="transcript-files">
          <button className="upload-small">
            <Plus size={17} /> New transcription
          </button>
          <p className="panel-label">CURRENT FILE</p>
          <div className="media-preview">
            <div>
              <Play size={18} />
            </div>
            <strong>khamoshi_final.mp4</strong>
            <span>00:32 · Hindi + English</span>
            <Badge tone="success">Complete</Badge>
          </div>
          <p className="panel-label">SETTINGS</p>
          {["Auto-detect language", "Speaker detection", "Word timestamps"].map((x, i) => (
            <div className="toggle-row" key={x}>
              <span>{x}</span>
              <button className={i < 2 ? "on" : ""}>
                <i />
              </button>
            </div>
          ))}
          <div className="field-label">TRANSCRIPT MODE</div>
          <button className="select">
            {mode}
            <ChevronDown size={14} />
          </button>
          <div className="mode-options">
            {[
              "Verbatim",
              "Clean transcript",
              "Subtitle optimized",
              "Roman Hindi",
              "Devanagari Hindi",
            ].map((x) => (
              <button onClick={() => setMode(x)} className={mode === x ? "active" : ""} key={x}>
                {mode === x && <Check size={13} />} {x}
              </button>
            ))}
          </div>
        </aside>
        <main className="transcript-editor">
          <div className="media-bar">
            <button className="round-play">
              <Play size={17} />
            </button>
            <MiniWave active={34} />
            <span>00:12 / 00:32</span>
            <button>1×</button>
            <MoreHorizontal size={17} />
          </div>
          <div className="document-head">
            <div>
              <h2>Khamoshi bhi ek zubaan hai</h2>
              <span>68 words · 00:32 · Auto-saved</span>
            </div>
            <Button variant="ghost">
              <Search size={16} />
            </Button>
          </div>
          <div className="transcript-body">
            {segments.map((s, i) => (
              <div
                className={`segment ${active === i ? "active" : ""}`}
                onClick={() => setActive(i)}
                key={s[0]}
              >
                <button>{s[0]}</button>
                <p contentEditable suppressContentEditableWarning>
                  {s[1].split(" ").map((w, j) => (
                    <span className={active === i && j === 3 ? "spoken" : ""} key={j}>
                      {w}{" "}
                    </span>
                  ))}
                </p>
                <MoreHorizontal size={16} />
              </div>
            ))}
          </div>
          <div className="preserve-note">
            <CheckCircle2 size={16} />
            <span>
              <strong>Original wording preserved</strong>Poetry protection is on. Spoken phrasing
              will not be rewritten automatically.
            </span>
          </div>
        </main>
        <aside className="ai-panel-inner">
          <div className="panel-head">
            <div>
              <Sparkles size={16} />
              <strong>Transcript intelligence</strong>
            </div>
            <button className="icon-button">
              <X size={15} />
            </button>
          </div>
          <div className="ai-tabs">
            <button className="active">Summary</button>
            <button>Tools</button>
          </div>
          <p className="panel-label">SUMMARY</p>
          <p className="summary">
            A reflective bilingual poem about how silence communicates what words cannot, and how
            unspoken feelings shape memory.
          </p>
          <p className="panel-label">KEY IDEAS</p>
          <ul>
            <li>Silence as a language</li>
            <li>Memory beyond words</li>
            <li>Emotional honesty</li>
          </ul>
          <div className="ai-tool">
            <Scissors size={16} />
            <div>
              <strong>2 pauses detected</strong>
              <span>Both feel intentional. Keep them.</span>
            </div>
            <Badge tone="success">Good</Badge>
          </div>
          <div className="ai-tool">
            <Captions size={16} />
            <div>
              <strong>Generate subtitles</strong>
              <span>Optimized for 9:16 video</span>
            </div>
            <ChevronRight size={15} />
          </div>
          <div className="ai-tool">
            <Globe2 size={16} />
            <div>
              <strong>Translate transcript</strong>
              <span>English, Hindi, Urdu +12</span>
            </div>
            <ChevronRight size={15} />
          </div>
          <Button className="wide">
            <Sparkles size={15} /> Repurpose content
          </Button>
        </aside>
      </div>
    </div>
  );
}

function VideoStudio() {
  const [tab, setTab] = useState("Media");
  const [accepted, setAccepted] = useState<number[]>([]);
  return (
    <div className="video-studio page-enter">
      <div className="editor-top">
        <div>
          <button className="icon-button">
            <ChevronLeft size={18} />
          </button>
          <div>
            <strong>Khamoshi bhi ek zubaan hai</strong>
            <span>Saved just now</span>
          </div>
        </div>
        <div>
          <Button variant="secondary">
            <Share2 size={15} /> Share
          </Button>
          <Button>
            Export <ChevronDown size={14} />
          </Button>
        </div>
      </div>
      <div className="video-grid">
        <aside className="asset-rail">
          <div className="rail-tabs">
            {[
              ["Media", Library],
              ["Text", FileText],
              ["Captions", Captions],
              ["Audio", Music2],
              ["Effects", WandSparkles],
            ].map(([x, I]) => (
              <button
                key={x as string}
                onClick={() => setTab(x as string)}
                className={tab === x ? "active" : ""}
              >
                {<I size={19} />}
                <span>{x as string}</span>
              </button>
            ))}
          </div>
          <div className="asset-panel">
            <h3>{tab}</h3>
            <button className="upload-small">
              <Upload size={15} /> Upload media
            </button>
            <div className="asset-grid">
              <div className="asset a1">
                <span>00:32</span>
              </div>
              <div className="asset a2">
                <span>00:08</span>
              </div>
              <div className="asset a3">
                <span>00:14</span>
              </div>
            </div>
            <p className="panel-label">AI EDITING</p>
            {["Remove silence", "Find best clips", "Auto reframe", "Generate B-roll"].map((x) => (
              <button className="tool-row" key={x}>
                <Sparkles size={15} />
                {x}
                <ChevronRight size={14} />
              </button>
            ))}
          </div>
        </aside>
        <main className="video-canvas">
          <div className="canvas-toolbar">
            <button>
              9:16 <ChevronDown size={13} />
            </button>
            <button>
              <Grid2X2 size={15} /> Safe zones
            </button>
            <span>Preview · 1080p</span>
          </div>
          <div className="phone-preview">
            <div className="preview-scene">
              <div className="creator-silhouette" />
              <div className="caption-preview">
                <span>ख़ामोशी भी</span>
                <b>एक ज़ुबान है</b>
              </div>
              <div className="safe-line top" />
              <div className="safe-line bottom" />
            </div>
          </div>
          <div className="preview-controls">
            <button>
              <ChevronLeft size={18} />
            </button>
            <button className="play">
              <Play size={19} />
            </button>
            <button>
              <ChevronRight size={18} />
            </button>
            <span>
              00:12:08 <i>/ 00:32:14</i>
            </span>
            <div />
            <button>
              <Airplay size={17} />
            </button>
          </div>
        </main>
        <aside className="property-panel">
          <div className="property-tabs">
            <button className="active">AI suggestions</button>
            <button>Properties</button>
          </div>
          <div className="suggestion-summary">
            <Sparkles size={17} />
            <div>
              <strong>4 edit suggestions</strong>
              <span>Potentially improve pacing and clarity</span>
            </div>
          </div>
          {[
            [
              "00:03.2",
              "Tighten the opening pause",
              "The first spoken word begins after 0.8s. A shorter pause may strengthen the hook.",
              "High",
            ],
            [
              "00:11.8",
              "Add a subtle push-in",
              "The emotional turn begins here. A 6% zoom can add emphasis.",
              "Medium",
            ],
            [
              "00:22.4",
              "Keep this silence",
              "This 0.6s pause supports the poem’s rhythm.",
              "Editorial",
            ],
          ].map((x, i) => (
            <div className="suggestion" key={x[0]}>
              <div>
                <button>{x[0]}</button>
                <Badge tone={i === 0 ? "warning" : i === 2 ? "info" : "neutral"}>{x[3]}</Badge>
              </div>
              <strong>{x[1]}</strong>
              <p>{x[2]}</p>
              {accepted.includes(i) ? (
                <div className="accepted">
                  <Check size={14} /> Added to timeline
                </div>
              ) : (
                <div className="suggest-actions">
                  <Button variant="secondary" onClick={() => setAccepted([...accepted, i])}>
                    Apply
                  </Button>
                  <Button variant="ghost">Dismiss</Button>
                </div>
              )}
            </div>
          ))}
        </aside>
        <div className="timeline">
          <div className="timeline-toolbar">
            <div>
              <button>
                <MousePointer2 size={16} />
              </button>
              <button>
                <Scissors size={16} />
              </button>
              <button>
                <Trash2 size={16} />
              </button>
              <i />
              <button>
                <RotateCcw size={16} />
              </button>
              <button>
                <Redo2 size={16} />
              </button>
            </div>
            <span>Timeline</span>
            <div>
              <button>Fit</button>
              <input type="range" defaultValue="60" />
            </div>
          </div>
          <div className="time-ruler">
            {["00:00", "00:05", "00:10", "00:15", "00:20", "00:25", "00:30"].map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
          <div className="tracks">
            <div className="track-labels">
              <span>V1</span>
              <span>A1</span>
              <span>CC</span>
            </div>
            <div className="track-content">
              <b className="playhead" style={{ left: "38%" }} />
              <div className="clip video-clip">
                <i />
                <span>khamoshi_final.mp4</span>
              </div>
              <div className="clip audio-clip">
                <MiniWave active={92} />
              </div>
              <div className="clip caption-clip">
                <span>कभी-कभी हम जो नहीं कहते</span>
                <span>Silence has its own vocabulary</span>
                <span>और शायद इसीलिए</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScriptStudio() {
  const [activeTool, setActiveTool] = useState("Review");
  return (
    <div className="script-studio page-enter">
      <div className="studio-heading">
        <div>
          <p className="eyebrow">WRITING WORKSPACE</p>
          <h1>AI Script Studio</h1>
        </div>
        <div>
          <Badge tone="neutral">Instagram Reel · 45 sec</Badge>
          <Button variant="secondary">
            <Copy size={15} /> Duplicate
          </Button>
          <Button>Open teleprompter</Button>
        </div>
      </div>
      <div className="script-layout">
        <aside className="script-outline">
          <button className="upload-small">
            <Plus size={16} /> New script
          </button>
          <p className="panel-label">DOCUMENT</p>
          {[
            "Opening hook",
            "The quiet conflict",
            "Personal moment",
            "Reflection",
            "Closing thought",
          ].map((x, i) => (
            <button className={i === 1 ? "active" : ""} key={x}>
              <span>0{i + 1}</span>
              {x}
            </button>
          ))}
          <p className="panel-label">DETAILS</p>
          <div className="script-detail">
            <span>Words</span>
            <b>124</b>
          </div>
          <div className="script-detail">
            <span>Speaking time</span>
            <b>0:43</b>
          </div>
          <div className="script-detail">
            <span>Reading level</span>
            <b>Simple</b>
          </div>
        </aside>
        <main className="writing-area">
          <div className="editor-format">
            <button>
              <strong>B</strong>
            </button>
            <button>
              <em>I</em>
            </button>
            <button>
              <AlignLeft size={15} />
            </button>
            <i />
            <button>
              <Sparkles size={15} /> Ask AI
            </button>
            <span>Saved</span>
          </div>
          <article contentEditable suppressContentEditableWarning>
            <p className="script-kicker">UNTITLED REFLECTION · DRAFT 04</p>
            <h2>The things we don’t say</h2>
            <p>
              <mark>Here’s an uncomfortable truth:</mark> sometimes silence says more about a
              relationship than a thousand honest conversations.
            </p>
            <p>
              I used to think closeness meant knowing everything about someone. Every thought. Every
              story. Every reason.
            </p>
            <p>
              But the older I get, the more I notice the spaces between words. The pause before
              someone says “I’m fine.” The sentence that changes direction halfway through.
            </p>
            <blockquote>
              कभी-कभी हम जो नहीं कहते,
              <br />
              वही सबसे ज़्यादा सुनाई देता है।
            </blockquote>
            <p>
              Maybe understanding someone isn’t always about asking for more words. Maybe it’s about
              learning how to listen to what remains.
            </p>
          </article>
          <div className="delivery-bar">
            <Mic2 size={16} />
            <span>
              <strong>Natural delivery</strong>Two sentences may feel long when spoken.
            </span>
            <button>Show markers</button>
          </div>
        </main>
        <aside className="script-ai">
          <div className="panel-head">
            <div>
              <Sparkles size={16} />
              <strong>Writing intelligence</strong>
            </div>
            <button className="icon-button">
              <X size={15} />
            </button>
          </div>
          <div className="ai-tabs">
            {["Review", "Hooks", "Voice"].map((x) => (
              <button
                onClick={() => setActiveTool(x)}
                className={activeTool === x ? "active" : ""}
                key={x}
              >
                {x}
              </button>
            ))}
          </div>
          <div className="score-ring">
            <div>
              <strong>82</strong>
              <span>Editorial score</span>
            </div>
            <svg viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" />
              <circle className="value" cx="60" cy="60" r="52" />
            </svg>
          </div>
          <p className="disclaimer">
            Rubric-based editorial assessment, not a performance prediction.
          </p>
          {[
            ["Hook strength", 88],
            ["Clarity", 84],
            ["Emotional resonance", 91],
            ["Natural delivery", 72],
          ].map((x) => (
            <div className="score-row" key={x[0] as string}>
              <span>{x[0]}</span>
              <div>
                <i style={{ width: `${x[1]}%` }} />
              </div>
              <b>{x[1]}</b>
            </div>
          ))}
          <div className="recommendation">
            <span>
              <Lightbulb size={15} /> MOST USEFUL CHANGE
            </span>
            <strong>Give the reflection one concrete image.</strong>
            <p>After “I’m fine,” add a small visual detail to ground the emotional turn.</p>
            <div>
              <Button variant="secondary">Show example</Button>
              <Button variant="ghost">Dismiss</Button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function ReelAnalyzer() {
  const [marker, setMarker] = useState(1);
  const points = [
    ["00:02", "Opening delay", "The spoken hook starts after a quiet 0.8 second lead-in.", "High"],
    [
      "00:08",
      "Strong phrase",
      "“Silence has its own vocabulary” is specific and memorable.",
      "Strong",
    ],
    [
      "00:18",
      "Visual sameness",
      "The frame remains static through an emotional transition.",
      "Medium",
    ],
    ["00:26", "Strong close", "The final line resolves the opening thought cleanly.", "Strong"],
  ];
  return (
    <div className="page-enter">
      <div className="page-heading">
        <div>
          <p className="eyebrow">CONTENT INTELLIGENCE</p>
          <h1>Reel Analyzer</h1>
          <p>Editorial analysis before publishing. No invented performance claims.</p>
        </div>
        <div>
          <Button variant="secondary">
            <Upload size={15} /> Replace video
          </Button>
          <Button>Save analysis</Button>
        </div>
      </div>
      <div className="analyzer-grid">
        <section className="analysis-player panel">
          <div className="analysis-preview">
            <div className="creator-silhouette" />
            <div className="caption-preview">
              <span>Silence has its own</span>
              <b>vocabulary.</b>
            </div>
            <button>
              <Play size={22} />
            </button>
          </div>
          <div className="analysis-transport">
            <Play size={17} />
            <span>00:08 / 00:32</span>
            <MiniWave active={22} />
          </div>
          <div className="marker-track">
            {points.map((p, i) => (
              <button
                onClick={() => setMarker(i)}
                key={p[0]}
                className={`${i === marker ? "active" : ""} ${p[3] === "Strong" ? "strong" : "issue"}`}
                style={{ left: `${8 + i * 27}%` }}
              >
                <i />
                <span>{p[0]}</span>
              </button>
            ))}
          </div>
          <div className="legend">
            <span>
              <i className="strong" /> Strong moment
            </span>
            <span>
              <i className="issue" /> Review point
            </span>
          </div>
        </section>
        <section className="panel report">
          <div className="report-score">
            <div>
              <strong>78</strong>
              <span>Editorial assessment</span>
            </div>
            <p>
              A clear, emotionally consistent reel. The language is strong; visual rhythm can better
              support the middle section.
            </p>
          </div>
          <div className="report-bars">
            {[
              ["Hook", 76],
              ["Pacing", 82],
              ["Audio clarity", 94],
              ["Caption readability", 86],
              ["Visual variety", 58],
              ["Story structure", 84],
            ].map((x) => (
              <div key={x[0] as string}>
                <span>
                  {x[0]} <b>{x[1]}</b>
                </span>
                <i>
                  <b style={{ width: `${x[1]}%` }} />
                </i>
              </div>
            ))}
          </div>
          <div className="assessment-note">
            <Sparkles size={16} />
            <p>
              <strong>Prioritized improvement</strong>Add one meaningful visual change between
              00:16–00:20. Keep the spoken pacing and intentional pauses.
            </p>
          </div>
        </section>
      </div>
      <section className="panel findings">
        <SectionTitle
          eyebrow="TIMELINE REVIEW"
          title="4 editorial findings"
          action={
            <div className="segmented">
              <button className="active">All</button>
              <button>Priority</button>
            </div>
          }
        />
        {points.map((p, i) => (
          <button onClick={() => setMarker(i)} className={i === marker ? "active" : ""} key={p[0]}>
            <span className={p[3] === "Strong" ? "good" : "warn"}>{p[0]}</span>
            <div>
              <strong>{p[1]}</strong>
              <p>{p[2]}</p>
            </div>
            <Badge tone={p[3] === "Strong" ? "success" : p[3] === "High" ? "warning" : "neutral"}>
              {p[3]}
            </Badge>
            <ChevronRight size={16} />
          </button>
        ))}
      </section>
    </div>
  );
}

function ProfileOptimizer() {
  const [bio, setBio] = useState(
    "Poetry, psychology & stories for people who feel too much. New reflections every week.",
  );
  return (
    <div className="page-enter">
      <div className="page-heading">
        <div>
          <p className="eyebrow">PROFILE INTELLIGENCE</p>
          <h1>Profile Optimizer</h1>
          <p>Clarify your positioning without losing your personality.</p>
        </div>
        <Button>
          <Instagram size={16} /> Connect Instagram
        </Button>
      </div>
      <div className="profile-grid">
        <section className="profile-preview panel">
          <p className="panel-label">LIVE PREVIEW</p>
          <div className="ig-profile">
            <div className="ig-top">
              <div className="avatar-large">A</div>
              <div>
                <strong>aarohi.writes</strong>
                <span>Aarohi Mehta · Writer</span>
              </div>
              <MoreHorizontal size={18} />
            </div>
            <div className="ig-stats">
              <span>
                <b>142</b> posts
              </span>
              <span>
                <b>28.4K</b> followers
              </span>
              <span>
                <b>611</b> following
              </span>
            </div>
            <p className="preview-bio">{bio}</p>
            <a>aarohimehta.in</a>
            <div className="highlights">
              {["Poetry", "Stories", "Books", "Makeup"].map((x) => (
                <span key={x}>
                  <i />
                  {x}
                </span>
              ))}
            </div>
            <div className="ig-posts">
              {[1, 2, 3, 4, 5, 6].map((x) => (
                <i className={`post-${x}`} key={x} />
              ))}
            </div>
          </div>
        </section>
        <section className="bio-editor panel">
          <SectionTitle eyebrow="BIO AMPLIFIER" title="Make every character work" />
          <label>
            Current bio <span>{bio.length}/150</span>
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} />
          </label>
          <div className="field-row">
            <label>
              Tone
              <button>
                Literary <ChevronDown size={14} />
              </button>
            </label>
            <label>
              Audience
              <button>
                Reflective creators <ChevronDown size={14} />
              </button>
            </label>
          </div>
          <div className="bio-suggestion">
            <div>
              <Badge tone="accent">Recommended</Badge>
              <span>112/150</span>
            </div>
            <p>
              Stories for people who notice the quiet things.
              <br />
              Poetry · psychology · becoming
              <br />↓ Read the latest reflection
            </p>
            <div>
              <Button
                onClick={() =>
                  setBio(
                    "Stories for people who notice the quiet things. Poetry · psychology · becoming. ↓ Read the latest reflection",
                  )
                }
              >
                Use this bio
              </Button>
              <Button variant="ghost">
                <Copy size={15} />
              </Button>
            </div>
          </div>
          <button className="variation">
            <Sparkles size={16} />
            <span>
              <strong>Generate 3 more directions</strong>Minimal, personal, or authoritative
            </span>
            <ChevronRight size={15} />
          </button>
        </section>
        <aside className="profile-audit panel">
          <div className="audit-score">
            <strong>74</strong>
            <span>Profile clarity</span>
            <Badge tone="neutral">Rubric score</Badge>
          </div>
          {[
            ["Niche clarity", 86],
            ["Reason to follow", 68],
            ["Search discovery", 62],
            ["Brand consistency", 81],
            ["Call to action", 54],
          ].map((x) => (
            <div className="audit-row" key={x[0] as string}>
              <span>{x[0]}</span>
              <b>{x[1]}</b>
              <i>
                <em style={{ width: `${x[1]}%` }} />
              </i>
            </div>
          ))}
          <div className="audit-tip">
            <Target size={16} />
            <p>
              <strong>Highest-impact change</strong>Your name field can carry a searchable phrase.
              Try “Aarohi · Hindi Poetry & Stories”.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function GenericWorkspace({ name }: { name: string }) {
  const item = navigation.flatMap((g) => g.items).find((i) => i.label === name);
  const Icon = item?.icon || Grid2X2;
  const configs: Record<string, [string, string, string[]]> = {
    "Audience Analytics": [
      "Performance intelligence",
      "Understand what resonates, with evidence separated from interpretation.",
      ["Follower growth", "Watch time trends", "Format comparison"],
    ],
    "Content Calendar": [
      "Publishing plan",
      "Build a consistent rhythm across platforms and campaigns.",
      ["June calendar", "Content pillars", "Draft queue"],
    ],
    "Idea Vault": [
      "Creative library",
      "Capture fragments, voice notes and references before they disappear.",
      ["Quick capture", "Semantic search", "Related ideas"],
    ],
    "Creator Copilot": [
      "Contextual assistant",
      "Work across projects, media and creator memory in one conversation.",
      ["Recent conversations", "Suggested tasks", "Tool activity"],
    ],
    "AI Agents": [
      "Agent workspace",
      "Configure specialized collaborators and review every consequential action.",
      ["Creator Supervisor", "Script Agent", "Video Agent"],
    ],
    "Automation Workflows": [
      "Workflow builder",
      "Connect triggers, processing steps, approvals and outputs.",
      ["Video repurposing", "Transcript pipeline", "Publishing checks"],
    ],
    "Creator Memory": [
      "Personalization center",
      "Review exactly what CreatorOS remembers and uses.",
      ["Brand voice", "Creative preferences", "Knowledge sources"],
    ],
    "Processing Jobs": [
      "Background processing",
      "Track queued media, AI and export work in real time.",
      ["Running jobs", "Completed today", "Failed jobs"],
    ],
    "Developer Observability": [
      "System observability",
      "Inspect service health, inference latency and operational cost.",
      ["Service health", "Request latency", "Agent traces"],
    ],
    Integrations: [
      "Connected tools",
      "Manage permissions and understand platform limitations.",
      ["Instagram", "YouTube", "Google Drive"],
    ],
  };
  const c = configs[name] || [
    "Creator workspace",
    `A focused workspace for ${name.toLowerCase()}.`,
    ["Active work", "Recommended next steps", "Recent activity"],
  ];
  return (
    <div className="page-enter">
      <div className="page-heading">
        <div>
          <p className="eyebrow">{c[0].toUpperCase()}</p>
          <h1>{name}</h1>
          <p>{c[1]}</p>
        </div>
        <Button>
          <Plus size={16} /> Create new
        </Button>
      </div>
      <div className="generic-hero panel">
        <div className="generic-icon">
          <Icon size={25} />
        </div>
        <div>
          <Badge tone="accent">CREATOROS WORKSPACE</Badge>
          <h2>{c[0]}</h2>
          <p>
            {c[1]} This prototype uses clearly labeled demonstration data until a production service
            is connected.
          </p>
        </div>
        <Button variant="secondary">View setup guide</Button>
      </div>
      <div className="generic-grid">
        {c[2].map((x, i) => (
          <section className="panel" key={x}>
            <div className="generic-card-head">
              <span>0{i + 1}</span>
              <MoreHorizontal size={17} />
            </div>
            <h3>{x}</h3>
            <p>
              {i === 0
                ? "Continue where you left off and review current progress."
                : i === 1
                  ? "Creator Brain has prepared a contextual recommendation."
                  : "View recent items and workspace activity."}
            </p>
            <div className="skeleton-lines">
              <i />
              <i />
              <i />
            </div>
            <button className="text-button">
              Open view <ChevronRight size={14} />
            </button>
          </section>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = window.localStorage.getItem("creatoros-theme");
    return saved === "light" || saved === "dark" || saved === "system" ? saved : "dark";
  });
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia("(prefers-color-scheme: dark)").matches,
  );
  useEffect(() => {
    window.localStorage.setItem("creatoros-theme", theme);
  }, [theme]);
  useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const updateSystemTheme = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    query.addEventListener("change", updateSystemTheme);
    return () => query.removeEventListener("change", updateSystemTheme);
  }, []);
  const isDark = theme === "dark" || (theme === "system" && systemDark);

  // Apply the resolved theme to the document, including unauthenticated pages.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("light", !isDark);
    root.classList.toggle("dark", isDark);
    root.style.colorScheme = isDark ? "dark" : "light";
    root.dataset.themeMode = theme;
    return () => {
      root.classList.remove("light", "dark");
      root.style.removeProperty("color-scheme");
      delete root.dataset.themeMode;
    };
  }, [isDark, theme]);

  return (
    <ProtectedRoute fallback={<AuthPage />}>
      <CreatorWorkspace theme={theme} setTheme={setTheme} isDark={isDark} />
    </ProtectedRoute>
  );
}

type CreatorWorkspaceProps = {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  isDark: boolean;
};

function CreatorWorkspace({ theme, setTheme, isDark }: CreatorWorkspaceProps) {
  const { user, logout, isSubmitting } = useAuth();
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const fullName = user?.full_name ?? "Creator";
  const initials = fullName.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0] ?? "").join("").toUpperCase();
  async function handleLogout() {
    setLogoutError(null);
    try {
      await logout();
    } catch (error: unknown) {
      setLogoutError(error instanceof Error ? error.message : "Unable to sign out.");
    }
  }
  const [active, setActive] = useState("Overview");
  const [collapsed, setCollapsed] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [upload, setUpload] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const uploadTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (uploadInterval.current !== null) clearInterval(uploadInterval.current);
    if (uploadTimeout.current !== null) clearTimeout(uploadTimeout.current);
  }, []);
  const title = active === "Overview" ? "Creator command center" : active;
  const startUpload = () => {
    fileRef.current?.click();
  };
  const handleFile = () => {
    if (uploadInterval.current !== null) clearInterval(uploadInterval.current);
    if (uploadTimeout.current !== null) clearTimeout(uploadTimeout.current);
    setUpload(8);
    let v = 8;
    uploadInterval.current = setInterval(() => {
      v += Math.ceil(Math.random() * 15);
      if (v >= 100) {
        v = 100;
        if (uploadInterval.current !== null) clearInterval(uploadInterval.current);
        uploadInterval.current = null;
        uploadTimeout.current = setTimeout(() => setUpload(null), 1800);
      }
      setUpload(v);
    }, 350);
  };
  const page = useMemo(() => {
    if (active === "Overview") return <Dashboard onNavigate={setActive} onUpload={startUpload} />;
    if (active === "My Projects") return <ProjectsView onOpen={() => setActive("Video Studio")} />;
    if (active === "Audio Lab") return <AudioLab />;
    if (active === "Transcription Studio") return <TranscriptionStudio />;
    if (active === "Video Studio") return <VideoStudio />;
    if (active === "AI Script Studio") return <ScriptStudio />;
    if (active === "Reel Analyzer") return <ReelAnalyzer />;
    if (active === "Profile Optimizer") return <ProfileOptimizer />;
    return <GenericWorkspace name={active} />;
  }, [active]);
  return (
    <div className={isDark ? "app dark" : "app light"} data-theme-mode={theme}>
      <input
        ref={fileRef}
        type="file"
        hidden
        onChange={handleFile}
        accept=".mp4,.mov,.webm,.mp3,.wav,.m4a,.jpg,.png,.txt,.srt,.vtt"
      />
      <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <span />
            <span />
            <span />
          </div>
          {!collapsed && (
            <strong>
              Creator<span>OS</span>
            </strong>
          )}
          <button onClick={() => setCollapsed(!collapsed)} className="collapse-button">
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        </div>
        {!collapsed && (
          <button className="workspace-switcher">
            <span>{initials}</span>
            <div>
              <strong>{fullName.split(/\s+/)[0]}’s Studio</strong>
              <small>Creator workspace</small>
            </div>
            <ChevronDown size={14} />
          </button>
        )}
        <nav>
          {navigation.map((group) => (
            <div className="nav-group" key={group.group}>
              {!collapsed && <p>{group.group}</p>}
              {group.items.map((item) => (
                <button
                  title={item.label}
                  onClick={() => setActive(item.label)}
                  className={active === item.label ? "active" : ""}
                  key={item.label}
                >
                  <item.icon size={17} />
                  {!collapsed && <span>{item.label}</span>}
                  {!collapsed && item.label === "Processing Jobs" && <i>3</i>}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          {!collapsed && (
            <div className="storage">
              <div>
                <span>STORAGE</span>
                <b>68%</b>
              </div>
              <i>
                <em />
              </i>
              <p>34.2 GB of 50 GB</p>
            </div>
          )}
          {!collapsed && (
            <div className="theme-selector" aria-label="Appearance">
              {(
                [
                  ["light", Sun, "Light"],
                  ["dark", Moon, "Dark"],
                  ["system", Monitor, "System"],
                ] as const
              ).map(([mode, Icon, label]) => (
                <button
                  key={mode}
                  className={theme === mode ? "active" : ""}
                  onClick={() => setTheme(mode)}
                  aria-pressed={theme === mode}
                  title={`${label} theme`}
                >
                  <Icon size={13} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}
          <div className="profile-mini">
            <span className="avatar">
              {initials}
              <i />
            </span>
            {!collapsed && (
              <div>
                <strong>{fullName}</strong>
                <small>{user?.email}</small>
              </div>
            )}
            {collapsed && (
              <button
                title={`Theme: ${theme}`}
                onClick={() =>
                  setTheme(theme === "dark" ? "light" : theme === "light" ? "system" : "dark")
                }
              >
                {theme === "system" ? (
                  <Monitor size={17} />
                ) : theme === "dark" ? (
                  <Moon size={17} />
                ) : (
                  <Sun size={17} />
                )}
              </button>
            )}
          </div>
        </div>
      </aside>
      <main className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button className="mobile-menu" onClick={() => setCollapsed(!collapsed)}>
              <Menu size={18} />
            </button>
            <span>CreatorOS</span>
            <ChevronRight size={13} />
            <strong>{title}</strong>
          </div>
          <div className="top-actions">
            <Button variant="secondary" disabled={isSubmitting} onClick={() => void handleLogout()}>
              <LogOut size={16} /> {isSubmitting ? "Signing out..." : "Sign out"}
            </Button>
            <button className="global-search" onClick={() => setSearchOpen(true)}>
              <Search size={16} />
              <span>Search anything...</span>
              <kbd>
                <Command size={11} /> K
              </kbd>
            </button>
            <Button onClick={() => setActive("My Projects")}>
              <Plus size={16} /> Create new
            </Button>
            <button className="processing" onClick={() => setActive("Processing Jobs")}>
              <span />
              <span>3 processing</span>
            </button>
            <button className="icon-button" onClick={() => setNotifications(!notifications)}>
              <Bell size={18} />
              <i />
            </button>
            <button
              className="icon-button theme-quick"
              title={`Theme: ${theme}`}
              onClick={() =>
                setTheme(theme === "dark" ? "light" : theme === "light" ? "system" : "dark")
              }
            >
              {theme === "system" ? (
                <Monitor size={17} />
              ) : theme === "dark" ? (
                <Moon size={17} />
              ) : (
                <Sun size={17} />
              )}
            </button>
            <button
              className={`copilot-toggle ${aiOpen ? "active" : ""}`}
              onClick={() => setAiOpen(!aiOpen)}
            >
              <Sparkles size={17} />
              <span>Copilot</span>
            </button>
          </div>
        </header>
        {logoutError && (
          <div role="alert" className="px-4 py-2 text-sm text-red-500">
            {logoutError}
          </div>
        )}
        <div className="content">{page}</div>
      </main>
      {aiOpen && (
        <aside className="copilot-panel">
          <div className="copilot-head">
            <div>
              <span>
                <Sparkles size={17} />
              </span>
              <div>
                <strong>Creator Copilot</strong>
                <small>Context: {active}</small>
              </div>
            </div>
            <button className="icon-button" onClick={() => setAiOpen(false)}>
              <X size={17} />
            </button>
          </div>
          <div className="copilot-body">
            <div className="copilot-context">
              <BrainCircuit size={17} />
              <p>Using your creator voice, active project and recent performance patterns.</p>
            </div>
            <div className="assistant-message">
              <span>CO</span>
              <div>
                <p>
                  {active === "Video Studio"
                    ? "I noticed the emotional turn at 00:11.8. Want me to preview a subtle push-in without changing your source clip?"
                    : active === "Profile Optimizer"
                      ? "Your profile is clear about themes, but the reason to follow could be more specific. Want three bio directions in your voice?"
                      : "I can help you move any active project forward. Your poetry reel needs one final review before tomorrow’s publishing slot."}
                </p>
                <button>Show me</button>
              </div>
            </div>
            <div className="suggested-prompts">
              <p>TRY ASKING</p>
              <button>What should I focus on today?</button>
              <button>Review my latest script</button>
              <button>Find patterns in top content</button>
            </div>
          </div>
          <div className="copilot-input">
            <textarea placeholder="Ask about your creative work..." />
            <div>
              <button>
                <Plus size={17} />
              </button>
              <span>Creator Brain on</span>
              <button className="send">
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </aside>
      )}
      {searchOpen && (
        <div className="modal-backdrop" onMouseDown={() => setSearchOpen(false)}>
          <div className="command-modal" onMouseDown={(e) => e.stopPropagation()}>
            <div className="command-search">
              <Search size={19} />
              <input autoFocus placeholder="Search projects, tools, media and actions..." />
              <kbd>ESC</kbd>
            </div>
            <div className="command-content">
              <p>QUICK NAVIGATION</p>
              {navigation
                .flatMap((x) => x.items)
                .slice(0, 7)
                .map((item) => (
                  <button
                    onClick={() => {
                      setActive(item.label);
                      setSearchOpen(false);
                    }}
                    key={item.label}
                  >
                    <span>
                      <item.icon size={17} />
                      {item.label}
                    </span>
                    <ChevronRight size={14} />
                  </button>
                ))}
            </div>
            <div className="command-footer">
              <span>
                <kbd>↑↓</kbd> Navigate
              </span>
              <span>
                <kbd>↵</kbd> Open
              </span>
              <span>Search across your workspace</span>
            </div>
          </div>
        </div>
      )}
      {notifications && (
        <div className="notifications-pop">
          <div>
            <strong>Notifications</strong>
            <button onClick={() => setNotifications(false)}>
              <X size={15} />
            </button>
          </div>
          <section>
            <span className="notif-icon success">
              <Check size={15} />
            </span>
            <p>
              <strong>Export complete</strong>
              <small>Khamoshi_Final_9x16.mp4 is ready.</small>
              <time>4 min ago</time>
            </p>
          </section>
          <section>
            <span className="notif-icon accent">
              <Sparkles size={15} />
            </span>
            <p>
              <strong>Analysis ready</strong>
              <small>4 findings added to your poetry reel.</small>
              <time>18 min ago</time>
            </p>
          </section>
        </div>
      )}
      {upload !== null && (
        <div className="toast">
          <div className="file-toast">
            <FileVideo size={19} />
            <div>
              <strong>{upload === 100 ? "Upload complete" : "Uploading media..."}</strong>
              <span>khamoshi_take_04.mp4 · {upload}%</span>
            </div>
            {upload === 100 ? (
              <CheckCircle2 size={18} />
            ) : (
              <button>
                <X size={15} />
              </button>
            )}
          </div>
          <div className="progress">
            <i style={{ width: `${upload}%` }} />
          </div>
        </div>
      )}
    </div>
  );
}
