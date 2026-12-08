"use client";

import { useEffect, useRef, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { gsap } from "gsap";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpenText } from "@/components/Icons";

interface Chapter {
  key: string;
  label: string;
  content: ReactNode;
}

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  window.addEventListener("kurakita:guide", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
    window.removeEventListener("kurakita:guide", onChange);
  };
}

function getHash() {
  return window.location.hash.slice(1);
}

export function GuideReader({ chapters }: { chapters: Chapter[] }) {
  const hash = useSyncExternalStore(subscribe, getHash, () => "");
  const index = Math.max(0, chapters.findIndex(chapter => chapter.key === hash));
  const active = chapters[index];
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const element = scope.current;
    const context = gsap.context(() => gsap.fromTo(element, { opacity: 0.55, y: 6 }, { opacity: 1, y: 0, duration: 0.22, clearProps: "opacity,transform" }));
    return () => context.revert();
  }, [active.key]);

  useEffect(() => {
    if (!hash || !chapters.some(chapter => chapter.key === hash)) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(`heading-${hash}`)?.focus({ preventScroll: true });
      document.getElementById(hash)?.scrollIntoView({ block: "start", behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, chapters]);

  function choose(key: string) {
    if (key === hash) {
      document.getElementById(`heading-${key}`)?.focus({ preventScroll: true });
      document.getElementById(key)?.scrollIntoView({ block: "start", behavior: "instant" });
      return;
    }
    window.history.pushState(null, "", `#${key}`);
    window.dispatchEvent(new Event("kurakita:guide"));
  }

  function follow(event: MouseEvent<HTMLAnchorElement>, key: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    choose(key);
  }

  return (
    <div className="guide-reader">
      <noscript><style>{`.guide-reader [data-guide-panel][hidden]{display:block}.guide-reader .reader-mobile-picker,.guide-reader .reader-pagination,.guide-reader .reader-position{display:none}.guide-reader [data-guide-panel]{margin-bottom:2rem}.guide-reader .reader-index{display:block;position:static}.guide-reader .reader-index a{display:flex;align-items:center;gap:12px;min-height:44px}.guide-reader .reader-index h2{font-size:1.1rem}.guide-reader .reader-index>p{display:none}`}</style></noscript>
      <aside className="reader-index" aria-label="Topik panduan">
        <div className="reader-index-heading"><BookOpenText size={22} aria-hidden="true" /><h2>Topik panduan</h2></div>
        <ol>{chapters.map((chapter, position) => (
          <li key={chapter.key}><a href={`#${chapter.key}`} aria-current={active.key === chapter.key ? "location" : undefined} onClick={event => follow(event, chapter.key)}><span aria-hidden="true">{String(position + 1).padStart(2, "0")}</span>{chapter.label}</a></li>
        ))}</ol>
        <p>Baca berurutan atau langsung pilih topik yang kamu butuhkan</p>
      </aside>
      <div className="reader-content">
        <div className="reader-mobile-picker"><label htmlFor="guide-topic">Topik yang dibaca</label><select id="guide-topic" value={active.key} onChange={event => choose(event.target.value)}>{chapters.map((chapter, position) => <option key={chapter.key} value={chapter.key}>{position + 1} / {chapters.length} · {chapter.label}</option>)}</select></div>
        <div className="reader-position" aria-live="polite"><span>Bagian {index + 1} dari {chapters.length}</span><span>{active.label}</span></div>
        <div ref={scope}>
          {chapters.map(chapter => <div key={chapter.key} data-guide-panel hidden={chapter.key !== active.key}>{chapter.content}</div>)}
        </div>
        <nav className="reader-pagination" aria-label="Lanjut membaca">
          {index > 0 ? <a href={`#${chapters[index - 1].key}`} onClick={event => follow(event, chapters[index - 1].key)}><ArrowLeft size={20} aria-hidden="true" /><span><small>Sebelumnya</small>{chapters[index - 1].label}</span></a> : <span />}
          {index < chapters.length - 1 ? <a href={`#${chapters[index + 1].key}`} onClick={event => follow(event, chapters[index + 1].key)}><span><small>Berikutnya</small>{chapters[index + 1].label}</span><ArrowRight size={20} aria-hidden="true" /></a> : <Link href="/produk"><span><small>Sudah selesai membaca</small>Lihat katalog</span><ArrowRight size={20} aria-hidden="true" /></Link>}
        </nav>
      </div>
    </div>
  );
}
