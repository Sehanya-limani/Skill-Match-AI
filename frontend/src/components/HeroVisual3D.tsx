import { motion } from "framer-motion";
import { BriefcaseBusiness, Sparkles, TrendingUp } from "lucide-react";

/** Premium 3D hero — metallic ring + floating glass card (watch-inspired palette) */
export function HeroVisual3D() {
  return (
    <div className="hero-visual-3d relative mx-auto aspect-square w-full max-w-[320px]">
      {/* Snow glow base */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white via-brand-snow to-brand-steel/30 blur-2xl" />

      {/* Metallic torus ring */}
      <motion.div
        className="metallic-ring absolute left-1/2 top-1/2"
        animate={{ rotateY: [0, 360], rotateX: [12, 18, 12] }}
        transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
      >
        <div className="ring-outer" />
        <div className="ring-inner" />
        <div className="ring-blue-accent" />
      </motion.div>

      {/* Center glass orb */}
      <motion.div
        className="glass-orb absolute left-1/2 top-1/2"
        animate={{ y: [0, -10, 0], scale: [1, 1.03, 1] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        <Sparkles className="text-brand-teal" size={28} />
      </motion.div>

      {/* Floating stat chips */}
      <motion.div
        className="hero-chip absolute left-0 top-[18%] ui-card-pad-sm shadow-card"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0, y: [0, -8, 0] }}
        transition={{ y: { duration: 4, repeat: Infinity }, opacity: { delay: 0.3 } }}
      >
        <p className="eyebrow !text-[0.6rem]">Match</p>
        <p className="font-display text-2xl font-semibold text-brand-teal">94%</p>
      </motion.div>

      <motion.div
        className="hero-chip absolute bottom-[20%] right-0 ui-card-pad-sm shadow-card"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0, y: [0, 8, 0] }}
        transition={{ y: { duration: 5, repeat: Infinity, delay: 0.5 }, opacity: { delay: 0.5 } }}
      >
        <div className="flex items-center gap-2">
          <TrendingUp size={16} className="text-brand-peach" />
          <span className="body-sm font-semibold text-ink">AI ranked</span>
        </div>
      </motion.div>

      <motion.div
        className="hero-chip absolute bottom-[8%] left-[10%] ui-card-pad-sm shadow-card"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 6, repeat: Infinity, delay: 1 }}
      >
        <div className="flex items-center gap-2">
          <BriefcaseBusiness size={16} className="text-brand-teal" />
          <span className="body-sm font-semibold">Live jobs</span>
        </div>
      </motion.div>
    </div>
  );
}
