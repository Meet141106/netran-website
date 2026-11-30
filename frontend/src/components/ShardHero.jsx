import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import * as THREE from "three";
import { Magnetic, SplitLines } from "./fx";
import { SITE } from "../data/content";
import { usePrefersReducedMotion } from "../lib/hooks";

/* N shard polygons, centered around origin */
const SHARDS = [
  // N mark: left leg, diagonal slash, right leg — both legs end high, indigo blades drop lower
  { pts: [[-15, -7], [-9, -7], [-9, 9], [-15, 9]], accent: false },
  { pts: [[-9, 9], [-4, 9], [9, -9], [4, -9]], accent: false },
  { pts: [[6, -7], [12, -7], [12, 9], [6, 9]], accent: false },
  { pts: [[-8, 3], [-4, 3], [-4, -11], [-8, -11]], accent: true },
  { pts: [[11, 3], [15, 3], [15, -12], [11, -12]], accent: true },
];

const ShardScene = ({ explodeRef }) => {
  const mountRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let renderer;
    try {
      const mount = mountRef.current;
      const W = () => mount.clientWidth;
      const H = () => mount.clientHeight;
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
      renderer.setSize(W(), H());
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, W() / H(), 0.1, 100);
      camera.position.set(0, 0, 34);

      scene.add(new THREE.AmbientLight(0xffffff, 0.55));
      const key = new THREE.DirectionalLight(0xffffff, 1.4);
      key.position.set(4, 6, 8);
      scene.add(key);
      const periLight = new THREE.PointLight(0x7870ff, 60, 0, 2);
      periLight.position.set(-8, 6, 10);
      scene.add(periLight);
      const indigoLight = new THREE.PointLight(0x2501fd, 50, 0, 2);
      indigoLight.position.set(10, -8, 8);
      scene.add(indigoLight);

      const shapeFrom = (pts) => {
        const s = new THREE.Shape();
        s.moveTo(pts[0][0], pts[0][1]);
        pts.slice(1).forEach((p) => s.lineTo(p[0], p[1]));
        s.closePath();
        return s;
      };

      const meshes = [];
      const group = new THREE.Group();
      SHARDS.forEach((shard, i) => {
        const geo = new THREE.ExtrudeGeometry(shapeFrom(shard.pts), { depth: 1.6, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 2 });
        const mat = new THREE.MeshStandardMaterial({
          color: shard.accent ? 0x7870ff : 0x1c2440,
          metalness: 0.45,
          roughness: 0.22,
          emissive: shard.accent ? 0x7870ff : 0x2501fd,
          emissiveIntensity: shard.accent ? 0.9 : 0.18,
        });
        const mesh = new THREE.Mesh(geo, mat);
        const zOff = (i % 2 ? 1 : -1) * (0.4 + i * 0.06);
        mesh.position.set(0, 0, zOff);
        const dir = new THREE.Vector3(
          shard.pts.reduce((a, p) => a + p[0], 0) / shard.pts.length,
          shard.pts.reduce((a, p) => a + p[1], 0) / shard.pts.length,
          0
        ).normalize();
        meshes.push({ mesh, dir, zOff, seed: i * 1.7 });
        group.add(mesh);
      });
      scene.add(group);
      group.scale.setScalar(0.42);

      // particle dust
      const count = 500;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 40;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 26;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 18 - 4;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const pMat = new THREE.PointsMaterial({ color: 0x7870ff, size: 0.07, transparent: true, opacity: 0.55, sizeAttenuation: true });
      const points = new THREE.Points(pGeo, pMat);
      scene.add(points);

      let mouse = { x: 0, y: 0 };
      const onMouse = (e) => {
        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("mousemove", onMouse, { passive: true });

      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.05 });
      io.observe(mount);

      let raf;
      const t0 = performance.now();
      const loop = () => {
        raf = requestAnimationFrame(loop);
        const t = (performance.now() - t0) / 1000;
        if (!visible) return;
        const ex = explodeRef.current || 0;
        group.rotation.y += (mouse.x * 0.55 - group.rotation.y) * 0.045;
        group.rotation.x += (-mouse.y * 0.3 - group.rotation.x) * 0.045;
        group.position.y = Math.sin(t * 0.8) * 0.5 - ex * 3;
        group.scale.setScalar(0.42 * (1 + ex * 0.25));
        meshes.forEach(({ mesh, dir, zOff, seed }) => {
          const wob = Math.sin(t * 1.1 + seed) * 0.18;
          mesh.position.x += (dir.x * ex * 9 + wob * (1 - ex) - mesh.position.x) * 0.06;
          mesh.position.y += (dir.y * ex * 9 - mesh.position.y) * 0.06;
          mesh.position.z += (zOff + dir.z + ex * 5 - mesh.position.z) * 0.06;
          mesh.rotation.z = Math.sin(t * 0.7 + seed) * 0.06 * (1 - ex) + ex * dir.x * 0.8;
        });
        points.rotation.y = t * 0.02;
        renderer.render(scene, camera);
      };
      loop();

      const onResize = () => {
        camera.aspect = W() / H();
        camera.updateProjectionMatrix();
        renderer.setSize(W(), H());
      };
      window.addEventListener("resize", onResize);

      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("mousemove", onMouse);
        window.removeEventListener("resize", onResize);
        io.disconnect();
        meshes.forEach(({ mesh }) => {
          mesh.geometry.dispose();
          mesh.material.dispose();
        });
        pGeo.dispose();
        pMat.dispose();
        renderer.dispose();
        mount.contains(renderer.domElement) && mount.removeChild(renderer.domElement);
      };
    } catch (e) {
      console.error("ShardScene fell back to SVG:", e);
      setFailed(true);
      return undefined;
    }
  }, [explodeRef]);

  if (failed)
    return (
      <div className="flex h-full items-center justify-center" aria-hidden="true">
        <motion.img
          src={SITE.assets.appIcon}
          alt=""
          className="w-64 rounded-[22%] opacity-90 drop-shadow-[0_0_60px_rgba(120,112,255,0.4)] sm:w-80"
          animate={{ y: [0, -10, 0], rotate: [-2, 2, -2] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    );
  return <div ref={mountRef} className="h-full w-full" aria-hidden="true" />;
};

const Hero = () => {
  const reduced = usePrefersReducedMotion();
  const explodeRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      explodeRef.current = Math.min(1, window.scrollY / Math.max(window.innerHeight * 0.55, 1));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section id="origin" className="relative flex min-h-[100svh] items-center overflow-hidden" data-testid="hero">
      {/* glow bed */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute right-[8%] top-1/2 h-[540px] w-[540px] -translate-y-1/2 rounded-full bg-peri/15 blur-[140px]" />
        <div className="absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-indigoelectric/20 blur-[120px]" />
      </div>

      {/* 3D N */}
      <div className="absolute inset-y-0 right-[-6%] w-full opacity-40 sm:w-[62%] sm:opacity-70 lg:right-[2%] lg:w-[52%] lg:opacity-90" data-testid="hero-shard-n">
        {!reduced && <ShardScene explodeRef={explodeRef} />}
        {reduced && <ShardScene.FallbackStatic />}
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pt-28 lg:px-8">
        <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.7, ease: [0.16, 1, 0.3, 1] }} className="label-mono text-peri" data-testid="hero-status">
          ● {SITE.location} — available for select builds · replies in 24h
        </motion.p>

        <SplitLines
          as="h1"
          lines={["Building AI products", "from India."]}
          className="mt-6 max-w-4xl font-display text-[clamp(2.6rem,7.5vw,5.6rem)] font-extrabold leading-[0.98] tracking-tightest"
          delay={0.3}
          testid="hero-headline"
        />

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground"
          data-testid="hero-subline"
        >
          We build things people keep. From idea to shipped, fast — with straight answers, fast replies, and no surprises.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mt-9 flex flex-wrap items-center gap-4"
        >
          <Magnetic>
            <Link to="/products" data-testid="hero-explore-products-btn" data-cursor="view" className="btn-primary px-7 py-3.5 text-base">
              Explore our products <ArrowUpRight size={16} />
            </Link>
          </Magnetic>
          <Magnetic>
            <Link to="/contact" data-testid="hero-work-with-us-btn" data-cursor="open" className="btn-ghost px-7 py-3.5 text-base">
              Work with us
            </Link>
          </Magnetic>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 1 }}
          className="absolute bottom-8 left-5 hidden items-center gap-3 text-muted-foreground sm:flex lg:left-8"
          data-testid="hero-scroll-cue"
        >
          <motion.span animate={{ y: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}>
            <ArrowDown size={14} />
          </motion.span>
          <span className="label-mono text-[10px]">scroll — run the river</span>
        </motion.div>
      </div>
    </section>
  );
};

ShardScene.FallbackStatic = () => (
  <div className="flex h-full items-center justify-center" aria-hidden="true">
    <motion.img
      src={SITE.assets.appIcon}
      alt=""
      className="w-64 rounded-[22%] opacity-90 drop-shadow-[0_0_60px_rgba(120,112,255,0.4)] sm:w-80"
      animate={{ y: [0, -10, 0], rotate: [-2, 2, -2] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
    />
  </div>
);

export default Hero;
