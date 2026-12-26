import Lenis from 'lenis';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const DEFAULT_HEADER_OFFSET = 96;
let lenisInstance: Lenis | null = null;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function getTopChromeOffset(): number {
  const header = document.querySelector<HTMLElement>('[data-fixed-top-chrome]');
  return header ? header.offsetHeight : DEFAULT_HEADER_OFFSET;
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function initLenis(): () => void {
  const instance = new Lenis({
    autoRaf: false,
    lerp: 0.1,
    smoothWheel: true,
    allowNestedScroll: true,
  });

  lenisInstance = instance;

  const onTick = (time: number) => {
    instance.raf(time * 1000);
  };

  instance.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(onTick);
    gsap.ticker.lagSmoothing(500, 33);
    instance.off('scroll', ScrollTrigger.update);
    instance.destroy();
    if (lenisInstance === instance) {
      lenisInstance = null;
    }
  };
}

export function scrollToSection(id: string): void {
  const element = document.getElementById(id);
  if (!element) return;

  const offset = getTopChromeOffset();

  if (lenisInstance && !prefersReducedMotion()) {
    lenisInstance.scrollTo(element, {
      offset: -offset,
      duration: 0.9,
    });
    return;
  }

  const targetY = Math.max(
    0,
    element.getBoundingClientRect().top + window.scrollY - offset
  );

  window.scrollTo({
    top: targetY,
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  });
}

export function scrollToTop(): void {
  if (lenisInstance && !prefersReducedMotion()) {
    lenisInstance.scrollTo(0, {
      duration: 0.9,
    });
    return;
  }

  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  });
}

export { gsap, useGSAP, ScrollTrigger };
