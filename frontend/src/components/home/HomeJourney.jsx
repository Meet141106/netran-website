import { useEffect, useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Play, Sparkles, RotateCcw, Trophy, Gamepad2, Bot, Mail } from "lucide-react";
import { toast } from "sonner";
import { Reveal, SectionHead, Badge, Magnetic } from "../fx";
import { PROCESS, SITE } from "../../data/content";
import { MumbaiClock } from "../Footer";
import { streamIdea } from "../../lib/api";
import { usePrefersReducedMotion } from "../../lib/hooks";

/* ---------- Process: draggable timeline ---------- */
export const ProcessTimeline = () => {
  const [idx, setIdx] = useState(0);
  const [pct, setPct] = useState(0);
  const trackRef = useRef(null);
  const dragging = useRef(false);
  const step = PROCESS[idx];

  const setFromClientX = useCallback((clientX) => {
    const rect = trackRef.current.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    setPct(p);
    setIdx(Math.round(p * (PROCESS.length - 1)));
  }, []);

  useEffect(() => {
    const move = (e) => dragging.current && setFromClientX(e.clientX);
    const up = () => (dragging.current = false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [setFromClientX]);

  return (
    <section id="process" className="mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32" data-testid="process-timeline">
      <SectionHead
        eyebrow="how we work"
        lines={["Pick a line. Paddle. Ship."]}
        desc="Five stations from first call to long-term support. Drag the marker — or tap a waypoint."
      />

      <div className="mt-14">
        <div
          ref={trackRef}
          className="relative cursor-grab select-none active:cursor-grabbing"
          data-testid="process-track"
          data-cursor="drag"
          onPointerDown={(e) => { dragging.current = true; setFromClientX(e.clientX); }}
        >
          <div className="relative h-1 rounded-full bg-border">
            <motion.div className="absolute inset-y-0 left-0 rounded-full bg-peri" style={{ width: `${pct * 100}%` }} />
          </div>
          <div className="relative h-10">
            <motion.div
              className="absolute -top-[22px] flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full border border-peri bg-surface shadow-[0_0_24px_rgba(120,112,255,0.5)]"
              style={{ left: `${pct * 100}%` }}
              data-testid="process-knob"
            >
              <span className="h-3 w-3 rounded-full bg-peri" />
            </motion.div>
            {PROCESS.map((s, i) => (
              <button
                key={s.id}
                data-testid={`process-step-${s.id}`}
                onClick={() => { setIdx(i); setPct(i / (PROCESS.length - 1)); }}
                aria-label={`Go to ${s.title}`}
                className="absolute -top-1 h-3 w-3 -translate-x-1/2"
                style={{ left: `${(i / (PROCESS.length - 1)) * 100}%` }}
              >
                <span className={`block h-full w-full rounded-full transition-all ${i <= idx ? "scale-125 bg-peri" : "bg-border"}`} />
                <span className="label-mono absolute left-1/2 top-4 -translate-x-1/2 whitespace-nowrap text-[9px] text-muted-foreground">{s.step}</span>
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 grid gap-6 rounded-3xl border border-border bg-card p-8 sm:p-10 lg:grid-cols-[1fr_1.4fr]"
            data-testid="process-step-content"
          >
            <div>
              <span className="font-display text-6xl font-extrabold text-peri/30">{step.step}</span>
              <h3 className="mt-2 font-display text-3xl font-extrabold tracking-tightest">{step.title}</h3>
              <p className="label-mono mt-2 text-[10px] text-peri">{step.river}</p>
            </div>
            <div>
              <p className="leading-relaxed text-muted-foreground">{step.desc}</p>
              <ul className="mt-5 space-y-2">
                {step.out.map((o) => (
                  <li key={o} className="flex items-center gap-2.5 text-sm">
                    <span className="h-1.5 w-1.5 rotate-45 bg-peri" /> {o}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};

/* ---------- Playground: mini-game + AI copilot ---------- */
const GAME_W = 480;
const GAME_H = 520;

const ShardfallMini = () => {
  const canvasRef = useRef(null);
  const [phase, setPhase] = useState("idle"); // idle | run | over
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem("netran-shardfall-best") || 0));
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (phase !== "run" || reduced) return undefined;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio, 2);
    canvas.width = GAME_W * dpr;
    canvas.height = GAME_H * dpr;
    ctx.scale(dpr, dpr);

    let raf;
    let last = performance.now();
    const player = { x: GAME_W / 2, target: GAME_W / 2, w: 46 };
    let shards = [];
    let s = 0;
    let lives = 3;
    let spawn = 0;
    let speed = 150;

    const keys = { l: false, r: false };
    const kd = (e) => {
      if (e.key === "ArrowLeft" || e.key === "a") keys.l = true;
      if (e.key === "ArrowRight" || e.key === "d") keys.r = true;
    };
    const ku = (e) => {
      if (e.key === "ArrowLeft" || e.key === "a") keys.l = false;
      if (e.key === "ArrowRight" || e.key === "d") keys.r = false;
    };
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    const pm = (e) => {
      const r = canvas.getBoundingClientRect();
      player.target = ((e.clientX - r.left) / r.width) * GAME_W;
    };
    canvas.addEventListener("pointermove", pm);

    const stop = (finalScore) => {
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
      canvas.removeEventListener("pointermove", pm);
      setPhase("over");
      setScore(finalScore);
      setBest((b) => {
        const nb = Math.max(b, finalScore);
        localStorage.setItem("netran-shardfall-best", String(nb));
        return nb;
      });
      cancelAnimationFrame(raf);
    };

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      speed = 150 + s * 3.2;

      if (keys.l) player.target -= 420 * dt;
      if (keys.r) player.target += 420 * dt;
      player.target = Math.max(24, Math.min(GAME_W - 24, player.target));
      player.x += (player.target - player.x) * Math.min(1, dt * 14);

      spawn -= dt;
      if (spawn <= 0) {
        spawn = Math.max(0.28, 0.75 - s * 0.006);
        shards.push({ x: 30 + Math.random() * (GAME_W - 60), y: -16, vy: speed * (0.85 + Math.random() * 0.5), good: Math.random() < 0.42, r: 9 + Math.random() * 6, rot: Math.random() * Math.PI });
      }

      ctx.clearRect(0, 0, GAME_W, GAME_H);
      // river lines
      ctx.strokeStyle = "rgba(120,112,255,0.08)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const y = ((now / (26 + i * 9)) % (GAME_H + 80)) - 40;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(GAME_W * 0.3, y - 26, GAME_W * 0.7, y + 26, GAME_W, y);
        ctx.stroke();
      }

      shards = shards.filter((sh) => sh.y < GAME_H + 30);
      for (const sh of shards) {
        sh.y += sh.vy * dt;
        sh.rot += dt * 2;
        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.rotate(sh.rot);
        ctx.fillStyle = sh.good ? "#7870FF" : "#0B0F14";
        ctx.strokeStyle = sh.good ? "#FFFFFF" : "rgba(120,112,255,0.5)";
        ctx.beginPath();
        ctx.moveTo(0, -sh.r);
        ctx.lineTo(sh.r * 0.8, sh.r);
        ctx.lineTo(-sh.r * 0.8, sh.r);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        const caught = Math.abs(sh.x - player.x) < player.w / 2 + sh.r * 0.6 && Math.abs(sh.y - (GAME_H - 42)) < 18;
        if (caught) {
          sh.y = GAME_H + 999;
          if (sh.good) s += 10;
          else {
            lives -= 1;
            if (lives <= 0) return stop(s);
          }
        }
      }

      // raft
      ctx.fillStyle = "#7870FF";
      ctx.beginPath();
      ctx.moveTo(player.x - player.w / 2, GAME_H - 34);
      ctx.lineTo(player.x + player.w / 2, GAME_H - 34);
      ctx.lineTo(player.x + player.w / 3.2, GAME_H - 26);
      ctx.lineTo(player.x - player.w / 3.2, GAME_H - 26);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.font = "600 13px 'JetBrains Mono', monospace";
      ctx.fillText(`SCORE ${s}`, 14, 24);
      for (let i = 0; i < lives; i++) {
        ctx.fillStyle = "#0B0F14";
        ctx.strokeStyle = "#7870FF";
        ctx.beginPath();
        ctx.moveTo(GAME_W - 26 - i * 20, 14);
        ctx.lineTo(GAME_W - 19 - i * 20, 26);
        ctx.lineTo(GAME_W - 33 - i * 20, 26);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      setScore(s);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase, reduced]);

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[480px]">
        <canvas
          ref={canvasRef}
          className="w-full touch-none rounded-2xl border border-border bg-deep"
          style={{ aspectRatio: `${GAME_W}/${GAME_H}` }}
          data-testid="shardfall-canvas"
        />
        {phase !== "run" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-2xl bg-ink/80 p-6 text-center backdrop-blur-sm">
            {phase === "idle" ? (
              <>
                <p className="label-mono text-peri">shardfall — mini run</p>
                <p className="max-w-xs text-sm text-muted-foreground">Steer the raft. Catch the glowing shards, dodge the dark ones. Arrows, A/D, or your finger.</p>
              </>
            ) : (
              <>
                <p className="label-mono text-muted-foreground">run over</p>
                <p className="font-display text-4xl font-extrabold text-peri" data-testid="shardfall-final-score">{score}</p>
                {score >= best && score > 0 && <p className="text-sm text-emerald-300">New personal best!</p>}
              </>
            )}
            <button
              data-testid="shardfall-start-btn"
              onClick={() => { setScore(0); setPhase("run"); }}
              className="btn-primary px-6 py-3 text-sm"
            >
              <Play size={14} /> {phase === "idle" ? "Start the run" : "Run it again"}
            </button>
            <p className="label-mono flex items-center gap-1.5 text-[10px] text-muted-foreground"><Trophy size={11} /> best {best}</p>
          </div>
        )}
      </div>
    </div>
  );
};

const IdeaRenderer = ({ text }) => {
  const labels = { PITCH: "Pitch", FEATURES: "Core features", STACK: "Tiny stack", PLAN: "2-week MVP plan", HONEST: "The honest risk" };
  const parts = [];
  text.split("\n").forEach((raw) => {
    const m = raw.match(/^(PITCH|FEATURES|STACK|PLAN|HONEST):\s*(.*)$/);
    if (m) parts.push([labels[m[1]], m[2]]);
    else if (parts.length && raw.trim()) parts[parts.length - 1][1] += ` ${raw}`;
  });
  if (!parts.length) return <p className="text-sm text-muted-foreground">{text}<span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-peri align-middle" /></p>;
  return (
    <div className="space-y-4">
      {parts.map(([label, body], i) => (
        <div key={i}>
          <p className="label-mono text-[10px] text-peri">{label}</p>
          <p className="mt-1 text-sm leading-relaxed text-foreground/90">
            {body}
            {i === parts.length - 1 && <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-peri align-middle" />}
          </p>
        </div>
      ))}
    </div>
  );
};

const IdeaCopilot = () => {
  const [idea, setIdea] = useState("");
  const [out, setOut] = useState("");
  const [state, setState] = useState("idle");
  const boxRef = useRef(null);

  const run = async () => {
    if (idea.trim().length < 4) {
      toast.error("Give the copilot a few more words to work with.");
      return;
    }
    setState("streaming");
    setOut("");
    await streamIdea(idea.trim(), {
      onDelta: (d) => setOut((o) => o + d),
      onDone: () => setState("done"),
      onError: (msg) => {
        setState("idle");
        toast.error(msg);
      },
    });
  };

  useEffect(() => {
    if (boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight;
  }, [out]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <p className="label-mono text-peri">idea → MVP, in one prompt</p>
        <h3 className="mt-3 font-display text-2xl font-extrabold tracking-tightest">Pitch an idea. Get an MVP plan.</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          The same copilot we wish we had on day one: a pitch, three features, a stack, a two-week plan and the honest risk — powered by a real LLM. This is what "we ship AI" means.
        </p>
        <textarea
          data-testid="copilot-idea-input"
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          rows={4}
          maxLength={400}
          placeholder="Try: a booking app for trek rentals in Rishikesh"
          className="field mt-4 resize-none"
        />
        <div className="mt-3 flex items-center justify-between">
          <span className="label-mono text-[10px] text-muted-foreground">{idea.length}/400</span>
          <button data-testid="copilot-run-btn" onClick={run} disabled={state === "streaming"} className="btn-primary px-5 py-2.5 text-sm">
            {state === "streaming" ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Sparkles size={14} />}
            {state === "streaming" ? "Paddling…" : state === "done" ? "Run again" : "Launch copilot"}
          </button>
        </div>
      </div>
      <div ref={boxRef} className="min-h-[280px] overflow-y-auto rounded-2xl border border-border bg-surface p-5" data-testid="copilot-output">
        {state === "idle" && !out && (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center gap-3 text-center">
            <Bot size={22} className="text-peri" />
            <p className="max-w-[240px] text-sm text-muted-foreground">The copilot is idle. Feed it your idea and watch a plan come downstream.</p>
          </div>
        )}
        {out ? <IdeaRenderer text={out} /> : state === "streaming" && (
          <div className="flex h-full min-h-[260px] items-center justify-center">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-peri/30 border-t-peri" />
          </div>
        )}
      </div>
    </div>
  );
};

export const Playground = () => {
  const [tab, setTab] = useState("game");
  return (
    <section id="playground" className="border-y border-border bg-surface/40">
      <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead
            eyebrow="playground"
            lines={["Don't take our word. Play."]}
            desc="Two working toys that prove we ship real things: a mini game, and a live AI copilot."
          />
          <Reveal>
            <div className="flex rounded-full border border-border p-1" role="tablist" data-testid="playground-tabs">
              {[
                ["game", "Mini-game", Gamepad2],
                ["ai", "AI copilot", Bot],
              ].map(([id, label, Icon]) => (
                <button
                  key={id}
                  role="tab"
                  aria-selected={tab === id}
                  data-testid={`playground-tab-${id}`}
                  onClick={() => setTab(id)}
                  className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${tab === id ? "bg-peri text-white" : "text-muted-foreground hover:text-foreground"}`}
                >
                  <Icon size={14} /> {label}
                </button>
              ))}
            </div>
          </Reveal>
        </div>
        <Reveal className="mt-10">
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-10">
            {tab === "game" ? <ShardfallMini /> : <IdeaCopilot />}
          </div>
        </Reveal>
      </div>
    </section>
  );
};

/* ---------- Founder note ---------- */
export const FounderNote = () => (
  <section id="meet" className="mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32">
    <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.3fr]">
      <Reveal>
        <div className="relative mx-auto w-64 sm:w-72" data-testid="founder-photo-area">
          <div className="glow-ring flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-raised to-deep">
            <svg viewBox="0 0 48 48" className="w-32 opacity-80" aria-hidden="true">
              <polygon points="10,9 17,9 17,39 10,39" fill="#7870FF" opacity="0.85" />
              <polygon points="17,9 23.5,9 40,39 33.5,39" fill="#7870FF" opacity="0.55" />
              <polygon points="34,9 40,9 40,39 34,39" fill="#7870FF" opacity="0.35" />
            </svg>
          </div>
          <span className="label-mono absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-peri/40 bg-surface px-3 py-1.5 text-[9px] text-peri font-semibold">
            Meet Patel — Founder &amp; Developer
          </span>
        </div>
      </Reveal>
      <div>
        <Reveal><p className="eyebrow">the founder</p></Reveal>
        <Reveal delay={0.08}>
          <blockquote className="mt-6 font-display text-2xl font-bold leading-snug tracking-tight sm:text-[1.75rem]" data-testid="founder-quote">
            "Hi, I'm Meet Patel — B.Tech IT student at D.J. Sanghvi College of Engineering (following a 94.6% Diploma from S.B.M.P.). Netran is my studio in Mumbai where we build full-stack web platforms, cross-platform mobile apps, and applied AI tools."
          </blockquote>
        </Reveal>
        <Reveal delay={0.16}>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Magnetic>
              <Link to="/about" data-testid="founder-about-link" className="btn-ghost px-5 py-3 text-sm">The full story <ArrowUpRight size={14} /></Link>
            </Magnetic>
            {SITE.socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="label-mono text-muted-foreground transition-colors hover:text-peri">
                {s.label} ↗
              </a>
            ))}
            <a href={`mailto:${SITE.email}`} data-testid="founder-email-link" className="label-mono flex items-center gap-2 text-muted-foreground transition-colors hover:text-peri">
              <Mail size={13} /> {SITE.email}
            </a>
            <span className="label-mono text-muted-foreground/70"><MumbaiClock /></span>
          </div>
        </Reveal>
      </div>
    </div>
  </section>
);
