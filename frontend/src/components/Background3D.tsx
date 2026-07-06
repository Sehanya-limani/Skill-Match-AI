import { motion } from "framer-motion";

const orbs = [
  { size: 420, x: "8%", y: "10%", color: "rgba(179,196,204,0.45)", delay: 0 },
  { size: 320, x: "82%", y: "8%", color: "rgba(40,81,114,0.08)", delay: 1.2 },
  { size: 280, x: "70%", y: "75%", color: "rgba(143,160,170,0.25)", delay: 0.6 },
  { size: 360, x: "5%", y: "70%", color: "rgba(229,234,238,0.8)", delay: 1.8 },
];

const cubes = [
  { x: "14%", y: "28%", rotate: 20, delay: 0 },
  { x: "84%", y: "20%", rotate: -22, delay: 1 },
  { x: "58%", y: "82%", rotate: 30, delay: 1.5 },
];

const rings = [
  { size: 200, x: "75%", y: "45%", delay: 0.4 },
  { size: 140, x: "20%", y: "55%", delay: 1.1 },
];

const particles = Array.from({ length: 18 }, (_, i) => ({
  x: `${8 + (i * 5.2) % 88}%`,
  y: `${10 + (i * 7.3) % 80}%`,
  size: 3 + (i % 4),
  delay: i * 0.3,
}));

export function Background3D() {
  return (
    <div className="scene-3d pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="mesh-gradient absolute inset-0" />

      {particles.map((p, i) => (
        <motion.div
          key={`snow-${i}`}
          className="snow-particle absolute rounded-full bg-white"
          style={{ width: p.size, height: p.size, left: p.x, top: p.y }}
          animate={{ y: [0, -30, 0], opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 6 + (i % 4), repeat: Infinity, delay: p.delay }}
        />
      ))}

      {orbs.map((orb, i) => (
        <motion.div
          key={`orb-${i}`}
          className="absolute rounded-full blur-3xl"
          style={{ width: orb.size, height: orb.size, left: orb.x, top: orb.y, background: orb.color }}
          animate={{ y: [0, -20, 0, 14, 0], x: [0, 10, -8, 6, 0], scale: [1, 1.04, 0.98, 1.02, 1] }}
          transition={{ duration: 16 + i * 2, repeat: Infinity, ease: "easeInOut", delay: orb.delay }}
        />
      ))}

      <div className="cube-stage absolute inset-0 hidden sm:block">
        {cubes.map((cube, i) => (
          <motion.div
            key={`cube-${i}`}
            className="cube-3d absolute"
            style={{ left: cube.x, top: cube.y }}
            animate={{ rotateX: [0, 360], rotateY: [cube.rotate, cube.rotate + 360] }}
            transition={{ duration: 24 + i * 4, repeat: Infinity, ease: "linear", delay: cube.delay }}
          >
            {(["front", "back", "right", "left", "top", "bottom"] as const).map((face) => (
              <div key={face} className={`cube-face cube-face-${face}`} />
            ))}
          </motion.div>
        ))}
      </div>

      <div className="absolute inset-0 hidden md:block">
        {rings.map((ring, i) => (
          <motion.div
            key={`ring-${i}`}
            className="ring-3d absolute animate-spin-slow"
            style={{ width: ring.size, height: ring.size, left: ring.x, top: ring.y }}
            animate={{ opacity: [0.15, 0.35, 0.15] }}
            transition={{ duration: 8, repeat: Infinity, delay: ring.delay }}
          />
        ))}
      </div>

      <div className="grid-floor absolute inset-x-0 bottom-0 h-[40vh] opacity-20" />
    </div>
  );
}
