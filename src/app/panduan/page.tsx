import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BowlFood, Compass, Drop, Eye, HandSoap, SunHorizon, WarningCircle, Wrench } from "@/components/Icons";
import { GuideReader } from "@/components/GuideReader";
import { GuideSources } from "@/components/GuideSources";
import { ALL_GUIDE_SECTIONS, CARE_DISCLAIMER, EQUIPMENT_GUIDE_ITEMS, GUIDE_REVIEWED_AT } from "@/content/guides";
import { withoutTrailingPeriod } from "@/lib/ui-copy";

export const metadata: Metadata = {
  title: "Panduan Perawatan dan Fungsi Perlengkapan",
  description: "Panduan merawat kura-kura, dari mengenali jenis, menyiapkan habitat, memilih pakan, sampai memahami fungsi perlengkapan",
};

const TOPICS = [
  { label: "Kenali jenis", icon: Compass },
  { label: "Habitat", icon: Drop },
  { label: "Cahaya & suhu", icon: SunHorizon },
  { label: "Pakan", icon: BowlFood },
  { label: "Kebersihan", icon: HandSoap },
  { label: "Pengamatan", icon: Eye },
  { label: "Perlengkapan", icon: Wrench },
];

export default function GuidesPage() {
  const chapters = ALL_GUIDE_SECTIONS.map((section, index) => {
    const Icon = TOPICS[index].icon;
    return {
      key: section.key,
      label: TOPICS[index].label,
      content: (
        <article id={section.key} className="reader-article" aria-labelledby={`heading-${section.key}`}>
          <div className="reader-article-heading"><span className="reader-topic-icon"><Icon size={27} weight="duotone" aria-hidden="true" /></span><h2 id={`heading-${section.key}`} tabIndex={-1}>{section.title}</h2></div>
          <div className="reader-takeaway"><strong>Yang perlu diingat</strong><p>{withoutTrailingPeriod(section.summary)}</p></div>
          <div className="reader-prose">{section.paragraphs.map(paragraph => <p key={paragraph}>{withoutTrailingPeriod(paragraph)}</p>)}</div>
          {section.key === "perlengkapan" && <div className="reader-equipment-list">
            {EQUIPMENT_GUIDE_ITEMS.map(item => <details key={item.name} name="equipment-guide"><summary><Wrench size={19} aria-hidden="true" /><span>{item.name}</span><span className="equipment-expand" aria-hidden="true">+</span></summary><div><p>{withoutTrailingPeriod(item.summary)}</p><div className="reader-equipment-check"><strong>Periksa sebelum membeli</strong><p>{withoutTrailingPeriod(item.verifyPoints)}</p></div><Link href="/produk?kategori=equipment" className="text-action-link">Lihat perlengkapan di katalog</Link></div></details>)}
          </div>}
          <details className="reader-scope"><summary>Cakupan panduan ini</summary><p>{withoutTrailingPeriod(section.scope)}</p></details>
          <GuideSources sources={section.sources} reviewedAt={section.reviewedAt} />
        </article>
      ),
    };
  });

  return <>
    <section className="guide-start" aria-labelledby="guide-page-title">
      <div className="container guide-start-grid">
        <div className="guide-start-copy"><h1 id="guide-page-title">Panduan merawat kura-kura</h1><p>Kenali jenisnya, siapkan habitatnya, lalu pahami kebutuhan hariannya</p><span className="guide-start-meta">7 topik perawatan dan perlengkapan</span></div>
        <div className="guide-start-photo"><Image src="/images/kurakita-guide-banner.webp" alt="Perlengkapan untuk menyiapkan habitat kura-kura" width={1280} height={720} priority sizes="(max-width: 767px) 100vw, 45vw" /></div>
      </div>
    </section>
    <section className="guide-reading-section">
      <div className="container">
        <GuideReader chapters={chapters} />
        <div className="reader-care-note" role="note"><WarningCircle size={23} aria-hidden="true" /><div><strong>Kebutuhan tiap jenis bisa berbeda</strong><p>{withoutTrailingPeriod(CARE_DISCLAIMER)}</p><span>Materi diperiksa {GUIDE_REVIEWED_AT}</span></div></div>
      </div>
    </section>
  </>;
}
