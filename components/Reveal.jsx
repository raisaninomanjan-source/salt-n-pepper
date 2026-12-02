"use client";

import { motion } from "framer-motion";

/**
 * Reveal
 * ------
 * Adds a scroll-entrance animation (fade + slide) to an element WITHOUT
 * changing the element itself: the wrapper renders the *same* tag that the
 * original markup used, keeps the same className / attributes and never adds
 * an extra node, so the produced DOM (and therefore the layout) is identical
 * to the original static HTML version.
 *
 *   <Reveal as="section" className="our-brand"> ... </Reveal>
 *
 * props:
 *  - as:       tag to render (div, section, h1, p, img, ...)
 *  - delay:    seconds before the animation starts
 *  - y:        starting vertical offset in px (negative = slides down)
 *  - amount:   viewport fraction that triggers the animation
 *  - duration: animation length in seconds
 *  - hover:    subtle scale on hover (buttons / cards)
 *  - entrance: set false for hover-only elements (no scroll animation,
 *              the element renders exactly like the original static markup)
 *  - to:       route to open when the element is clicked (client-side
 *              navigation via window.location - the rendered DOM is
 *              unchanged, `to` is consumed here and never reaches it)
 */
export default function Reveal({
  as = "div",
  children,
  delay = 0,
  y = 40,
  amount = 0.15,
  duration = 0.7,
  hover = false,
  entrance = true,
  to = null,
  ...rest
}) {
  const MotionTag = motion[as];

  const entranceProps = entrance
    ? {
        initial: { opacity: 0, y },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount },
        transition: { duration, delay, ease: "easeOut" },
      }
    : { initial: false };

  const hoverProps = hover
    ? { whileHover: { scale: 1.03, transition: { duration: 0.25, ease: "easeOut" } } }
    : {};

  const navigateProps = to
    ? {
        onClick: () => {
          window.location.href = to;
        },
      }
    : {};

  return (
    <MotionTag {...entranceProps} {...hoverProps} {...navigateProps} {...rest}>
      {children}
    </MotionTag>
  );
}
