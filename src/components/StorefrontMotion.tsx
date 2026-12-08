"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function StorefrontMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      // 1. Staggered full-bleed hero entrance + subtle desktop parallax
      const heroBanner = document.querySelector<HTMLElement>(".hero-banner");
      if (heroBanner) {
        const copyItems = heroBanner.querySelectorAll(".hero-banner-copy > *");
        gsap.fromTo(
          copyItems,
          { y: 18, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "opacity,transform",
          }
        );

        const heroImg = heroBanner.querySelector<HTMLElement>(".hero-banner-img");
        if (heroImg && window.matchMedia("(min-width: 1024px)").matches) {
          gsap.fromTo(
            heroImg,
            { scale: 1.05 },
            { scale: 1.01, duration: 0.9, ease: "power2.out" }
          );
          gsap.to(heroImg, {
            yPercent: 8,
            ease: "none",
            scrollTrigger: {
              trigger: heroBanner,
              start: "top top",
              end: "bottom top",
              scrub: 0.5,
            },
          });
        }
      }

      // 2. Scroll-triggered reveals (safe: visible by default until real scroll triggers onEnter)
      const revealGroups: Array<{ selector: string; y: number; stagger: number }> = [
        { selector: ".showcase-tile", y: 16, stagger: 0.06 },
        { selector: ".habitat-poster", y: 20, stagger: 0.12 },
        { selector: ".guide-split-inner > *", y: 18, stagger: 0.1 },
        { selector: ".product-grid > li", y: 16, stagger: 0.05 },
        { selector: ".bundle-card", y: 18, stagger: 0.1 },
      ];

      for (const group of revealGroups) {
        const nodes = Array.from(document.querySelectorAll<HTMLElement>(group.selector));
        if (!nodes.length) continue;
        const container = nodes[0].parentElement;
        if (!container) continue;
        if (container.getBoundingClientRect().top < window.innerHeight * 0.9) continue;

        ScrollTrigger.create({
          trigger: container,
          start: "top 90%",
          once: true,
          onEnter: () => {
            gsap.fromTo(
              nodes,
              { y: group.y, opacity: 0.3 },
              {
                y: 0,
                opacity: 1,
                duration: 0.5,
                stagger: group.stagger,
                ease: "power2.out",
                clearProps: "opacity,transform",
              }
            );
          },
        });
      }

      // 3. Reading progress hairline on /panduan
      const progressBar = document.querySelector<HTMLElement>(".reading-progress");
      if (progressBar) {
        gsap.set(progressBar, { scaleX: 0, transformOrigin: "left center" });
        gsap.to(progressBar, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.15,
          },
        });
      }
    });

    return () => {
      media.revert();
    };
  }, [pathname]);

  return null;
}
