import { motion, useMotionValue, useSpring, useTransform, HTMLMotionProps } from "framer-motion";
import { MouseEvent, ReactNode } from "react";
import { cn } from "../utils";

type Props = HTMLMotionProps<"div"> & {
  children: ReactNode;
  depth?: number;
};

export function TiltCard({ children, className, depth = 12, ...props }: Props) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [depth, -depth]), { stiffness: 260, damping: 22 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-depth, depth]), { stiffness: 260, damping: 22 });

  function onMove(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - rect.left) / rect.width - 0.5);
    y.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function onLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      className={cn("tilt-card", className)}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      whileHover={{ scale: 1.01 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      {...props}
    >
      <div className="tilt-card-shine" />
      {children}
    </motion.div>
  );
}
