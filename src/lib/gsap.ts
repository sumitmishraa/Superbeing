"use client";

/** GSAP with the plugins this site uses (ScrollTrigger, SplitText, Flip), registered once in the browser. */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";
import { motionOff } from "@/lib/mode";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip, useGSAP);
  gsap.defaults({ ease: "expo.out", duration: 0.9 });
}

/** Reduced motion: the visitor's system setting, or an experience mode that asks for stillness (src/lib/mode.ts). */
export const reduceMotion = () => typeof window !== "undefined" && (window.matchMedia("(prefers-reduced-motion: reduce)").matches || motionOff());

export { gsap, ScrollTrigger, SplitText, Flip, useGSAP };
