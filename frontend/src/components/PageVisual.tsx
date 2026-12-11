import { motion } from "framer-motion";
import { BriefcaseBusiness, ShieldCheck, Users } from "lucide-react";
import { cn } from "../utils";

type Role = "candidate" | "employer" | "admin" | "landing";

const config: Record<Role, { icon: typeof Users; label: string; image: string; alt: string }> = {
  landing: { icon: BriefcaseBusiness, label: "Career network", image: "/images/hero-careers.svg", alt: "Careers illustration" },
  candidate: { icon: BriefcaseBusiness, label: "Your career path", image: "/images/feature-ai-match.svg", alt: "AI matching" },
  employer: { icon: Users, label: "Hiring pipeline", image: "/images/feature-dashboard.svg", alt: "Employer dashboard" },
  admin: { icon: ShieldCheck, label: "Platform control", image: "/images/feature-dashboard.svg", alt: "Admin overview" },
};

export function PageVisual({ role, className }: { role: Role; className?: string }) {
  const { icon: Icon, label, image, alt } = config[role];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={cn("visual-frame", className)}
    >
      <div className="visual-frame-glow" />
      <img src={image} alt={alt} className="visual-frame-img" loading="lazy" />
      <div className="visual-frame-badge">
        <Icon size={14} />
        <span>{label}</span>
      </div>
    </motion.div>
  );
}

export function FeatureImageCard({
  image,
  title,
  description,
  delay = 0,
}: {
  image: string;
  title: string;
  description: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay }}
      className="feature-image-card ui-card glass-panel ui-card-pad-md"
    >
      <div className="feature-image-wrap">
        <img src={image} alt={title} className="h-full w-full object-cover" loading="lazy" />
      </div>
      <h3 className="heading-card mt-4">{title}</h3>
      <p className="body-md mt-2">{description}</p>
    </motion.div>
  );
}
