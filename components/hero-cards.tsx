"use client";

import { MotionConfig, motion } from "motion/react";
import { CardImage } from "@/components/card-image";

/**
 * Home hero: a hand of real cards that fans out once on load. Decorative.
 * Only transforms animate, so the art is visible before hydration, and
 * reduced-motion visitors get the fanned hand without the movement.
 */
export function HeroCards({ images }: { images: string[] }) {
  const middle = (images.length - 1) / 2;
  return (
    <MotionConfig reducedMotion="user">
      <div aria-hidden="true" className="relative h-64 overflow-x-clip sm:h-80">
        {images.map((src, i) => {
          const offset = i - middle;
          return (
            <motion.div
              key={src}
              className="absolute top-4 left-[calc(50%-3.5rem)] aspect-[5/7] w-28 overflow-hidden rounded-xl bg-muted shadow-lg sm:left-[calc(50%-5rem)] sm:w-40"
              style={{ zIndex: i }}
              initial={{ x: "0%", y: 24, rotate: 0 }}
              animate={{
                x: `${offset * 40}%`,
                y: offset * offset * 7,
                rotate: offset * 7,
              }}
              transition={{
                type: "spring",
                stiffness: 120,
                damping: 18,
                delay: i * 0.06,
              }}
              whileHover={{ y: offset * offset * 7 - 10 }}
            >
              <CardImage
                src={src}
                alt=""
                sizes="(max-width: 640px) 112px, 160px"
                priority
              />
            </motion.div>
          );
        })}
      </div>
    </MotionConfig>
  );
}
