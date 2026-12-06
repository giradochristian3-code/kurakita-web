import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowSquareOut,
  BowlFood,
  Compass,
  Drop,
  Eye,
  HandSoap,
  SunHorizon,
  WarningCircle,
  Wrench,
} from "@/components/Icons";
import {
  ALL_GUIDE_SECTIONS,
  CARE_DISCLAIMER,
  EQUIPMENT_GUIDE_ITEMS,
  EQUIPMENT_GUIDE_SECTION,
  GUIDE_REVIEWED_AT,
  GUIDE_SECTIONS,
} from "@/content/guides";

export const metadata: Metadata = {
  title: "Panduan Perawatan dan Fungsi Perlengkapan",
  description:
    "Panduan dasar perawatan kura-kura dan ringkasan fungsi perlengkapan berdasarkan sumber rujukan resmi yang telah diperiksa.",
};

function renderSectionIcon(key: string, size = 20) {
  const props = {
    size,
    weight: "duotone" as const,
    className: "guide-heading-icon",
    "aria-hidden": true as const,
  };
  switch (key) {
    case "kenali-jenis":
      return <Compass {...props} />;
    case "habitat":
      return <Drop {...props} />;
    case "cahaya-suhu":
      return <SunHorizon {...props} />;
    case "pakan":
      return <BowlFood {...props} />;
    case "kebersihan":
      return <HandSoap {...props} />;
    case "pengamatan":
      return <Eye {...props} />;
    default:
      return <Wrench {...props} />;
  }
}

export default function GuidesPage() {
  return (
    <>
      <section className="guide-hero" aria-labelledby="guide-page-title">
        <div className="container guide-hero-grid">
          <div>
            <h1 id="guide-page-title">Panduan Perawatan &amp; Perlengkapan</h1>
            <p className="guide-hero-lead">
              Ringkasan pemeliharaan kura-kura dan fungsi perlengkapan KuraKita.
              Setiap topik mencantumkan cakupan jenis, sumber rujukan langsung,
              dan tanggal pemeriksaan materi ({GUIDE_REVIEWED_AT}).
            </p>
            <div className="guide-disclaimer" role="note">
              <WarningCircle
                size={20}
                weight="duotone"
                className="icon"
                aria-hidden="true"
              />
              <div>
                <strong>Catatan perawatan:</strong> {CARE_DISCLAIMER}
              </div>
            </div>
          </div>

          <div className="guide-hero-visual">
            <Image
              src="/images/kurakita-guide-banner.jpg"
              alt="Batu sungai, wadah air bersih, lumut air, dan mangkuk keramik di atas meja batu"
              width={1280}
              height={720}
              priority
              sizes="(max-width: 1023px) 100vw, 45vw"
            />
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container guide-layout">
          <aside className="toc-box" aria-label="Daftar isi panduan">
            <h2>Daftar isi</h2>
            <ul className="toc-list">
              {ALL_GUIDE_SECTIONS.map((section) => (
                <li key={section.key}>
                  <a href={`#${section.key}`}>
                    {renderSectionIcon(section.key, 18)}
                    <span>{section.title}</span>
                  </a>
                </li>
              ))}
            </ul>
            <div style={{ marginTop: "1.25rem" }}>
              <Link href="/" className="text-action-link">
                <ArrowLeft
                  size={16}
                  weight="regular"
                  className="icon"
                  aria-hidden="true"
                />
                <span>Kembali ke katalog</span>
              </Link>
            </div>
          </aside>

          <div className="guide-articles">
            {GUIDE_SECTIONS.map((section) => (
              <article
                key={section.key}
                id={section.key}
                className="guide-article"
              >
                <div className="guide-article-heading">
                  {renderSectionIcon(section.key, 24)}
                  <h2>{section.title}</h2>
                </div>
                <p className="guide-scope">
                  <strong>Cakupan:</strong> {section.scope}
                </p>

                {section.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}

                <div className="guide-sources">
                  <strong>Sumber rujukan:</strong>
                  <ul>
                    {section.sources.map((source) => (
                      <li key={source.url}>
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <span>{source.title}</span>
                          <ArrowSquareOut
                            size={14}
                            weight="regular"
                            className="icon"
                            aria-hidden="true"
                          />
                        </a>
                      </li>
                    ))}
                  </ul>
                  <span>Terakhir diperiksa: {section.reviewedAt}</span>
                </div>
              </article>
            ))}

            <article
              id={EQUIPMENT_GUIDE_SECTION.key}
              className="guide-article"
            >
              <div className="guide-article-heading">
                {renderSectionIcon(EQUIPMENT_GUIDE_SECTION.key, 24)}
                <h2>{EQUIPMENT_GUIDE_SECTION.title}</h2>
              </div>
              <p className="guide-scope">
                <strong>Cakupan:</strong> {EQUIPMENT_GUIDE_SECTION.scope}
              </p>

              {EQUIPMENT_GUIDE_SECTION.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}

              <ul className="equipment-guide-list">
                {EQUIPMENT_GUIDE_ITEMS.map((item) => (
                  <li key={item.name} className="equipment-guide-card">
                    <h3>{item.name}</h3>
                    <p>{item.summary}</p>
                    <p>
                      <strong>Periksa pada produk:</strong>{" "}
                      {item.verifyPoints}
                    </p>
                  </li>
                ))}
              </ul>

              <div className="guide-sources">
                <strong>Sumber rujukan:</strong>
                <ul>
                  {EQUIPMENT_GUIDE_SECTION.sources.map((source) => (
                    <li key={source.url}>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span>{source.title}</span>
                        <ArrowSquareOut
                          size={14}
                          weight="regular"
                          className="icon"
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
                <span>
                  Terakhir diperiksa: {EQUIPMENT_GUIDE_SECTION.reviewedAt}
                </span>
              </div>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
