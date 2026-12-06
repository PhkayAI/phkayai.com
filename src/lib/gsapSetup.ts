import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

// Register once; imported by every component that animates with GSAP.
gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

/** Only animate for users who have not asked for reduced motion. */
export const MOTION_OK = '(prefers-reduced-motion: no-preference)';
