"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowsClockwise,
  ArrowSquareOut,
  BowlFood,
  CheckCircle,
  Compass,
  Drop,
  HouseLine,
  Info,
  Leaf,
  PlusCircle,
  Ruler,
  Sparkle,
  SunHorizon,
  Thermometer,
  Trash,
  WarningCircle,
  WhatsappLogo,
  Wrench,
} from "@/components/Icons";
import { ProductImage } from "@/components/ProductImage";
import { mergeSpeciesWithDb } from "@/content/species";
import {
  analyzeLayoutTips,
  buildHabitatRecommendations,
  buildPlannerWhatsAppAction,
  CANVAS_ELEMENT_LIBRARY,
  clampDimensions,
  clampItemToBounds,
  createDefaultLayout,
  evaluateHabitatSpace,
  getElementSpec,
  HABITAT_LIMITS,
  TURTLE_SIZE_OPTIONS,
  type CanvasItemKind,
  type HabitatType,
  type PlacedCanvasItem,
  type TurtleSizeTier,
} from "@/lib/habitat-planner";
import type { Product } from "@/lib/types";
import { withoutTrailingPeriod } from "@/lib/ui-copy";
import { formatRupiah } from "@/lib/validation";

interface HabitatPlannerProps {
  dbProducts: Product[];
  whatsappNumber: string;
  origin: string;
  initialSpeciesSlug?: string;
}

const SIZE_PRESETS: Array<{ label: string; lengthCm: number; widthCm: number }> = [
  { label: "80 x 50 cm", lengthCm: 80, widthCm: 50 },
  { label: "100 x 60 cm", lengthCm: 100, widthCm: 60 },
  { label: "140 x 80 cm", lengthCm: 140, widthCm: 80 },
  { label: "200 x 100 cm", lengthCm: 200, widthCm: 100 },
];

function ElementIcon({ kind }: { kind: CanvasItemKind }) {
  switch (kind) {
    case "basking_lamp":
      return <SunHorizon size={17} weight="duotone" aria-hidden="true" />;
    case "uvb_lamp":
      return <Sparkle size={17} weight="duotone" aria-hidden="true" />;
    case "hideout":
    case "basking_dock":
      return <HouseLine size={17} weight="duotone" aria-hidden="true" />;
    case "food_dish":
      return <BowlFood size={17} weight="duotone" aria-hidden="true" />;
    case "soak_dish":
    case "water_filter":
      return <Drop size={17} weight="duotone" aria-hidden="true" />;
    case "thermometer":
      return <Thermometer size={17} weight="duotone" aria-hidden="true" />;
    default:
      return <Leaf size={17} weight="duotone" aria-hidden="true" />;
  }
}

export function HabitatPlanner({
  dbProducts,
  whatsappNumber,
  origin,
  initialSpeciesSlug,
}: HabitatPlannerProps) {
  const speciesEntries = useMemo(() => mergeSpeciesWithDb(dbProducts), [dbProducts]);

  const defaultEntry =
    speciesEntries.find((entry) => entry.product.slug === initialSpeciesSlug) ??
    speciesEntries[0];

  const [habitat, setHabitat] = useState<HabitatType>(defaultEntry.habitat);
  const [speciesSlug, setSpeciesSlug] = useState<string>(defaultEntry.product.slug);
  const [sizeTier, setSizeTier] = useState<TurtleSizeTier>("baby");
  const [lengthCm, setLengthCm] = useState<number>(defaultEntry.habitat === "land" ? 100 : 90);
  const [widthCm, setWidthCm] = useState<number>(defaultEntry.habitat === "land" ? 60 : 45);
  const [canvasItems, setCanvasItems] = useState<PlacedCanvasItem[]>(() =>
    createDefaultLayout(
      defaultEntry.habitat,
      defaultEntry.habitat === "land" ? 100 : 90,
      defaultEntry.habitat === "land" ? 60 : 45
    )
  );
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [excludedKeys, setExcludedKeys] = useState<Record<string, boolean>>({});
  const nextIdCounter = useRef(1);
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    id: string;
    startClientX: number;
    startClientY: number;
    startXCm: number;
    startYCm: number;
  } | null>(null);

  const visibleSpecies = useMemo(
    () => speciesEntries.filter((entry) => entry.habitat === habitat),
    [speciesEntries, habitat]
  );

  const activeSpecies = useMemo(
    () =>
      speciesEntries.find((entry) => entry.product.slug === speciesSlug) ??
      visibleSpecies[0] ??
      speciesEntries[0],
    [speciesEntries, speciesSlug, visibleSpecies]
  );

  const evaluation = useMemo(
    () => evaluateHabitatSpace(activeSpecies.product.slug, lengthCm, widthCm, sizeTier),
    [activeSpecies.product.slug, lengthCm, widthCm, sizeTier]
  );

  const recommendations = useMemo(
    () =>
      buildHabitatRecommendations(
        activeSpecies.product.slug,
        lengthCm,
        widthCm,
        dbProducts,
        sizeTier
      ),
    [activeSpecies.product.slug, lengthCm, widthCm, dbProducts, sizeTier]
  );

  const selectedRecommendations = useMemo(
    () => recommendations.filter((item) => !excludedKeys[item.key]),
    [recommendations, excludedKeys]
  );

  const estimatedTotal = useMemo(
    () =>
      selectedRecommendations.reduce(
        (sum, item) => sum + item.priceRupiah * item.quantity,
        0
      ),
    [selectedRecommendations]
  );

  const layoutTips = useMemo(
    () => analyzeLayoutTips(habitat, canvasItems, lengthCm),
    [habitat, canvasItems, lengthCm]
  );

  const paletteElements = useMemo(
    () =>
      CANVAS_ELEMENT_LIBRARY.filter(
        (el) => el.habitat === "both" || el.habitat === habitat
      ),
    [habitat]
  );

  const selectedCanvasItem =
    canvasItems.find((item) => item.id === selectedItemId) ?? null;

  const sizeTierOption =
    TURTLE_SIZE_OPTIONS.find((opt) => opt.id === sizeTier) ?? TURTLE_SIZE_OPTIONS[0];

  const whatsappAction = useMemo(
    () =>
      buildPlannerWhatsAppAction({
        phoneNumber: whatsappNumber,
        speciesName: activeSpecies.product.name,
        sizeTierLabel: `${sizeTierOption.label} (${sizeTierOption.rangeText})`,
        lengthCm,
        widthCm,
        enclosureName: evaluation.enclosure.name,
        selectedItems: selectedRecommendations,
        canvasItems,
        plannerUrl: `${origin}/desain-kandang`,
      }),
    [
      whatsappNumber,
      activeSpecies.product.name,
      sizeTierOption.label,
      sizeTierOption.rangeText,
      lengthCm,
      widthCm,
      evaluation.enclosure.name,
      selectedRecommendations,
      canvasItems,
      origin,
    ]
  );

  function handleSwitchHabitat(nextHabitat: HabitatType) {
    if (nextHabitat === habitat) return;
    setHabitat(nextHabitat);
    const firstInHabitat = speciesEntries.find((entry) => entry.habitat === nextHabitat);
    if (firstInHabitat) {
      setSpeciesSlug(firstInHabitat.product.slug);
    }
    const nextL = nextHabitat === "land" ? Math.max(lengthCm, 100) : Math.min(lengthCm, 100);
    const nextW = nextHabitat === "land" ? Math.max(widthCm, 60) : Math.min(widthCm, 50);
    const clamped = clampDimensions(nextL, nextW);
    setLengthCm(clamped.lengthCm);
    setWidthCm(clamped.widthCm);
    setCanvasItems(createDefaultLayout(nextHabitat, clamped.lengthCm, clamped.widthCm));
    setSelectedItemId(null);
    setExcludedKeys({});
  }

  function handleSelectSpecies(slug: string) {
    const target = speciesEntries.find((entry) => entry.product.slug === slug);
    if (!target) return;
    if (target.habitat !== habitat) {
      setHabitat(target.habitat);
      setCanvasItems(createDefaultLayout(target.habitat, lengthCm, widthCm));
      setSelectedItemId(null);
    }
    setSpeciesSlug(slug);
    setExcludedKeys({});
  }

  function handleUpdateDimensions(nextLength: number, nextWidth: number) {
    const clamped = clampDimensions(nextLength, nextWidth);
    setLengthCm(clamped.lengthCm);
    setWidthCm(clamped.widthCm);
    setCanvasItems((prev) =>
      prev.map((item) => clampItemToBounds(item, clamped.lengthCm, clamped.widthCm))
    );
  }

  function handleAutoArrange() {
    setCanvasItems(createDefaultLayout(habitat, lengthCm, widthCm));
    setSelectedItemId(null);
  }

  function handleAddElement(kind: CanvasItemKind) {
    const spec = getElementSpec(kind);
    const id = `custom-${kind}-${nextIdCounter.current++}`;
    const offset = ((canvasItems.length * 6) % 24);
    const newItem = clampItemToBounds(
      {
        id,
        kind,
        label: spec.label,
        shortLabel: spec.shortLabel,
        xCm: Math.round(lengthCm * 0.35 + offset),
        yCm: Math.round(widthCm * 0.3 + offset * 0.5),
        widthCm: spec.defaultWidthCm,
        heightCm: spec.defaultHeightCm,
        tone: spec.tone,
      },
      lengthCm,
      widthCm
    );
    setCanvasItems((prev) => [...prev, newItem]);
    setSelectedItemId(id);
  }

  function handleRotateSelected() {
    if (!selectedItemId) return;
    setCanvasItems((prev) =>
      prev.map((item) => {
        if (item.id !== selectedItemId) return item;
        return clampItemToBounds(
          { ...item, widthCm: item.heightCm, heightCm: item.widthCm },
          lengthCm,
          widthCm
        );
      })
    );
  }

  function handleDeleteSelected() {
    if (!selectedItemId) return;
    setCanvasItems((prev) => prev.filter((item) => item.id !== selectedItemId));
    setSelectedItemId(null);
  }

  function handleItemPointerDown(
    event: React.PointerEvent<HTMLButtonElement>,
    item: PlacedCanvasItem
  ) {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setSelectedItemId(item.id);
    dragStateRef.current = {
      id: item.id,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startXCm: item.xCm,
      startYCm: item.yCm,
    };
  }

  function handleItemPointerMove(event: React.PointerEvent<HTMLButtonElement>) {
    const drag = dragStateRef.current;
    const canvas = canvasRef.current;
    if (!drag || !canvas) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dxCm = ((event.clientX - drag.startClientX) / rect.width) * lengthCm;
    const dyCm = ((event.clientY - drag.startClientY) / rect.height) * widthCm;

    setCanvasItems((prev) =>
      prev.map((item) => {
        if (item.id !== drag.id) return item;
        return clampItemToBounds(
          {
            ...item,
            xCm: drag.startXCm + dxCm,
            yCm: drag.startYCm + dyCm,
          },
          lengthCm,
          widthCm
        );
      })
    );
  }

  function handleItemPointerUp() {
    dragStateRef.current = null;
  }

  function handleItemKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    item: PlacedCanvasItem
  ) {
    const step = event.shiftKey ? 10 : 2;
    let dx = 0;
    let dy = 0;
    if (event.key === "ArrowLeft") dx = -step;
    else if (event.key === "ArrowRight") dx = step;
    else if (event.key === "ArrowUp") dy = -step;
    else if (event.key === "ArrowDown") dy = step;
    else if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      setCanvasItems((prev) => prev.filter((it) => it.id !== item.id));
      setSelectedItemId(null);
      return;
    } else {
      return;
    }

    event.preventDefault();
    setSelectedItemId(item.id);
    setCanvasItems((prev) =>
      prev.map((it) =>
        it.id === item.id
          ? clampItemToBounds(
              { ...it, xCm: it.xCm + dx, yCm: it.yCm + dy },
              lengthCm,
              widthCm
            )
          : it
      )
    );
  }

  function toggleRecommendation(key: string) {
    setExcludedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  const canvasAspectRatio = `${lengthCm} / ${widthCm}`;
  const gridCols = Math.max(4, Math.round(lengthCm / 10));
  const gridRows = Math.max(3, Math.round(widthCm / 10));

  return (
    <section className="planner-page" aria-labelledby="planner-title">
      <div className="container">
        <div className="planner-hero">
          <div>
            <span className="planner-eyebrow">
              <Compass size={16} weight="duotone" aria-hidden="true" />
              <span>Perancang habitat 2D</span>
            </span>
            <h1 id="planner-title">Desain kandang sesuai ukuran lahanmu</h1>
            <p>
              Masukkan panjang dan lebar ruang yang tersedia, pilih jenis kura-kura, lalu atur
              posisi perlengkapan langsung di denah berskala cm sebelum memesan
            </p>
          </div>
          <div className="planner-hero-metrics" aria-label="Ringkasan ukuran saat ini">
            <div>
              <span>Ukuran lahan</span>
              <strong>
                {lengthCm} x {widthCm} cm
              </strong>
            </div>
            <div>
              <span>Luas area</span>
              <strong>{evaluation.areaM2.toFixed(2)} m²</strong>
            </div>
          </div>
        </div>

        <div className="planner-grid">
          <div className="planner-main">
            {/* Step 1: Habitat, Species & Dimensions */}
            <section className="planner-card" aria-labelledby="planner-step-1">
              <div className="planner-card-head">
                <div>
                  <span className="planner-step-badge">Langkah 1</span>
                  <h2 id="planner-step-1">Pilih jenis kura-kura dan ukuran lahan</h2>
                </div>
                <div
                  className="species-habitat-tabs"
                  role="tablist"
                  aria-label="Pilih tipe habitat"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={habitat === "land"}
                    className="species-habitat-tab"
                    onClick={() => handleSwitchHabitat("land")}
                  >
                    <Leaf size={17} weight="duotone" aria-hidden="true" />
                    <span>Kura-kura darat</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={habitat === "water"}
                    className="species-habitat-tab"
                    onClick={() => handleSwitchHabitat("water")}
                  >
                    <Drop size={17} weight="duotone" aria-hidden="true" />
                    <span>Kura-kura air</span>
                  </button>
                </div>
              </div>

              <div
                className="planner-species-strip"
                role="radiogroup"
                aria-label="Pilih spesies kura-kura"
              >
                {visibleSpecies.map((entry) => {
                  const isActive = entry.product.slug === activeSpecies.product.slug;
                  return (
                    <button
                      key={entry.product.slug}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      className={`planner-species-chip${isActive ? " is-active" : ""}`}
                      onClick={() => handleSelectSpecies(entry.product.slug)}
                    >
                      <span className="planner-species-chip-name">{entry.shortName}</span>
                      {entry.cautionBadge && (
                        <span
                          className={`species-caution-chip is-${entry.cautionLevel}`}
                        >
                          <WarningCircle size={11} weight="fill" aria-hidden="true" />
                          <span>{entry.cautionBadge}</span>
                        </span>
                      )}
                      <span className="planner-species-chip-price">
                        {formatRupiah(entry.product.price_rupiah)}
                      </span>
                    </button>
                  );
                })}
              </div>

              {activeSpecies.careWarning && (
                <div
                  className={`species-warning-box is-${activeSpecies.cautionLevel}`}
                  role="note"
                >
                  <WarningCircle size={20} weight="duotone" aria-hidden="true" />
                  <div>
                    <strong>
                      {activeSpecies.cautionLevel === "high"
                        ? "Peringatan keamanan & pemeliharaan khusus"
                        : "Catatan ukuran & kesiapan ruang"}
                    </strong>
                    <p>{withoutTrailingPeriod(activeSpecies.careWarning)}</p>
                  </div>
                </div>
              )}

              <div className="planner-size-row">
                <span className="planner-size-heading">Ukuran kura-kura yang direncanakan:</span>
                <div
                  className="planner-size-options"
                  role="radiogroup"
                  aria-label="Pilih ukuran kura-kura"
                >
                  {TURTLE_SIZE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={sizeTier === opt.id}
                      className={`planner-size-btn${sizeTier === opt.id ? " is-active" : ""}`}
                      onClick={() => setSizeTier(opt.id)}
                    >
                      <strong>{opt.label}</strong>
                      <span>{opt.rangeText}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="planner-dims-row">
                <div className="planner-dim-control">
                  <div className="planner-dim-label">
                    <label htmlFor="planner-length">
                      <Ruler size={16} weight="duotone" aria-hidden="true" />
                      <span>Panjang lahan (cm)</span>
                    </label>
                    <div className="planner-number-wrap">
                      <input
                        id="planner-length"
                        type="number"
                        min={HABITAT_LIMITS.minLengthCm}
                        max={HABITAT_LIMITS.maxLengthCm}
                        value={lengthCm}
                        onChange={(e) =>
                          handleUpdateDimensions(Number(e.target.value), widthCm)
                        }
                      />
                      <span>cm</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    aria-label="Slider panjang lahan dalam sentimeter"
                    min={HABITAT_LIMITS.minLengthCm}
                    max={HABITAT_LIMITS.maxLengthCm}
                    step={5}
                    value={lengthCm}
                    onChange={(e) =>
                      handleUpdateDimensions(Number(e.target.value), widthCm)
                    }
                  />
                </div>

                <div className="planner-dim-control">
                  <div className="planner-dim-label">
                    <label htmlFor="planner-width">
                      <Ruler size={16} weight="duotone" aria-hidden="true" />
                      <span>Lebar lahan (cm)</span>
                    </label>
                    <div className="planner-number-wrap">
                      <input
                        id="planner-width"
                        type="number"
                        min={HABITAT_LIMITS.minWidthCm}
                        max={HABITAT_LIMITS.maxWidthCm}
                        value={widthCm}
                        onChange={(e) =>
                          handleUpdateDimensions(lengthCm, Number(e.target.value))
                        }
                      />
                      <span>cm</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    aria-label="Slider lebar lahan dalam sentimeter"
                    min={HABITAT_LIMITS.minWidthCm}
                    max={HABITAT_LIMITS.maxWidthCm}
                    step={5}
                    value={widthCm}
                    onChange={(e) =>
                      handleUpdateDimensions(lengthCm, Number(e.target.value))
                    }
                  />
                </div>
              </div>

              <div className="planner-presets" aria-label="Contoh ukuran lahan cepat">
                <span>Ukuran cepat:</span>
                {SIZE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    className={`planner-preset-btn${
                      lengthCm === preset.lengthCm && widthCm === preset.widthCm
                        ? " is-active"
                        : ""
                    }`}
                    onClick={() =>
                      handleUpdateDimensions(preset.lengthCm, preset.widthCm)
                    }
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div
                className={`planner-evaluation is-${evaluation.status}`}
                role="status"
                aria-live="polite"
              >
                <div className="planner-evaluation-icon">
                  {evaluation.status === "too_small" ? (
                    <WarningCircle size={22} weight="duotone" aria-hidden="true" />
                  ) : evaluation.status === "ideal" ? (
                    <CheckCircle size={22} weight="duotone" aria-hidden="true" />
                  ) : (
                    <Info size={22} weight="duotone" aria-hidden="true" />
                  )}
                </div>
                <div className="planner-evaluation-copy">
                  <strong>{evaluation.headline}</strong>
                  <p>{withoutTrailingPeriod(evaluation.summary)}</p>
                  <p className="planner-growth-note">
                    <strong>Rekomendasi ukuran kura-kura:</strong>{" "}
                    {withoutTrailingPeriod(evaluation.sizeRecommendationNote)}
                  </p>
                  <p className="planner-growth-note">
                    {withoutTrailingPeriod(evaluation.growthNote)}
                  </p>
                  <div className="planner-enclosure-callout">
                    <HouseLine size={18} weight="duotone" aria-hidden="true" />
                    <div>
                      <strong>Rekomendasi {habitat === "land" ? "kandang indoor" : "akuarium indoor"}: {evaluation.enclosure.name}</strong>
                      <span>
                        {evaluation.enclosure.dimensionsSpec} | {evaluation.enclosure.materialSpec}
                      </span>
                    </div>
                  </div>
                  {evaluation.suggestedAlternativeSlug && (
                    <button
                      type="button"
                      className="planner-alt-btn"
                      onClick={() =>
                        handleSelectSpecies(evaluation.suggestedAlternativeSlug!)
                      }
                    >
                      <span>
                        Coba jenis lebih ringkas (
                        {habitat === "land" ? "Russian" : "Common Musk"})
                      </span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* Step 2: Interactive 2D Blueprint Designer */}
            <section className="planner-card" aria-labelledby="planner-step-2">
              <div className="planner-card-head">
                <div>
                  <span className="planner-step-badge">Langkah 2</span>
                  <h2 id="planner-step-2">Atur tata letak kandang (denah 2D)</h2>
                  <p className="planner-card-sub">
                    Geser elemen langsung di denah atau gunakan tombol panah keyboard. Setiap kotak
                    grid mewakili 10 x 10 cm
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary planner-reset-btn"
                  onClick={handleAutoArrange}
                >
                  <ArrowsClockwise size={17} aria-hidden="true" />
                  <span>Auto-tata rapi</span>
                </button>
              </div>

              <div className="planner-palette" aria-label="Tambah elemen ke denah">
                <span className="planner-palette-label">Tambah elemen:</span>
                <div className="planner-palette-list">
                  {paletteElements.map((el) => (
                    <button
                      key={el.kind}
                      type="button"
                      className="planner-palette-btn"
                      onClick={() => handleAddElement(el.kind)}
                    >
                      <PlusCircle size={15} weight="duotone" aria-hidden="true" />
                      <span>{el.shortLabel}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="planner-blueprint-frame">
                <div className="planner-dim-top" aria-hidden="true">
                  <span>Panjang: {lengthCm} cm</span>
                </div>

                <div className="planner-blueprint-middle">
                  <div className="planner-dim-left" aria-hidden="true">
                    <span>Lebar: {widthCm} cm</span>
                  </div>

                  <div
                    ref={canvasRef}
                    className={`planner-canvas is-${habitat}`}
                    style={{
                      aspectRatio: canvasAspectRatio,
                      backgroundSize: `${100 / gridCols}% ${100 / gridRows}%`,
                    }}
                    role="region"
                    aria-label={`Denah kandang ${habitat === "land" ? "kura-kura darat" : "kura-kura air"} berukuran ${lengthCm} kali ${widthCm} sentimeter`}
                    onClick={(event) => {
                      if (event.target === event.currentTarget) {
                        setSelectedItemId(null);
                      }
                    }}
                  >
                    <div className="planner-zone-labels" aria-hidden="true">
                      <span>{habitat === "land" ? "Zona hangat" : "Area berjemur"}</span>
                      <span>{habitat === "land" ? "Zona teduh" : "Area renang & filter"}</span>
                    </div>

                    {canvasItems.map((item) => {
                      const isSelected = item.id === selectedItemId;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={`planner-item tone-${item.tone}${
                            isSelected ? " is-selected" : ""
                          }`}
                          style={{
                            left: `${(item.xCm / lengthCm) * 100}%`,
                            top: `${(item.yCm / widthCm) * 100}%`,
                            width: `${(item.widthCm / lengthCm) * 100}%`,
                            height: `${(item.heightCm / widthCm) * 100}%`,
                          }}
                          aria-label={`${item.label}, posisi ${item.xCm} cm dari kiri dan ${item.yCm} cm dari atas, ukuran ${item.widthCm} kali ${item.heightCm} cm`}
                          onPointerDown={(event) => handleItemPointerDown(event, item)}
                          onPointerMove={handleItemPointerMove}
                          onPointerUp={handleItemPointerUp}
                          onPointerCancel={handleItemPointerUp}
                          onKeyDown={(event) => handleItemKeyDown(event, item)}
                        >
                          <ElementIcon kind={item.kind} />
                          <span className="planner-item-label">{item.shortLabel}</span>
                          <span className="planner-item-size">
                            {item.widthCm}x{item.heightCm}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {selectedCanvasItem ? (
                <div className="planner-inspector" role="region" aria-label="Detail elemen terpilih">
                  <div className="planner-inspector-info">
                    <strong>{selectedCanvasItem.label}</strong>
                    <span>
                      Posisi: {selectedCanvasItem.xCm} cm dari kiri, {selectedCanvasItem.yCm} cm
                      dari atas | Ukuran: {selectedCanvasItem.widthCm} x{" "}
                      {selectedCanvasItem.heightCm} cm
                    </span>
                    <p>{withoutTrailingPeriod(getElementSpec(selectedCanvasItem.kind).tip)}</p>
                  </div>
                  <div className="planner-inspector-actions">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleRotateSelected}
                    >
                      <ArrowsClockwise size={16} aria-hidden="true" />
                      <span>Putar 90°</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary planner-delete-btn"
                      onClick={handleDeleteSelected}
                    >
                      <Trash size={16} aria-hidden="true" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              ) : (
                <p className="planner-inspector-hint">
                  Klik elemen mana saja pada denah untuk melihat tips penempatan, memutar 90°, atau
                  menghapusnya
                </p>
              )}

              {layoutTips.length > 0 && (
                <ul className="planner-tips-list" aria-label="Catatan tata letak">
                  {layoutTips.map((tip) => (
                    <li key={tip}>
                      <Wrench size={16} weight="duotone" aria-hidden="true" />
                      <span>{withoutTrailingPeriod(tip)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Step 3: Live Recommendations & WhatsApp Order Summary */}
          <aside className="planner-sidebar" aria-labelledby="planner-step-3">
            <div className="planner-card planner-summary-card">
              <div className="planner-summary-head">
                <span className="planner-step-badge">Langkah 3</span>
                <h2 id="planner-step-3">Rekomendasi kebutuhanmu</h2>
                <p>
                  Disesuaikan otomatis untuk <strong>{activeSpecies.shortName}</strong> pada lahan{" "}
                  <strong>
                    {lengthCm} x {widthCm} cm
                  </strong>
                  . Hapus centang pada barang yang sudah kamu punya
                </p>
              </div>

              <ul className="planner-rec-list">
                {recommendations.map((item) => {
                  const checked = !excludedKeys[item.key];
                  return (
                    <li
                      key={item.key}
                      className={`planner-rec-item${checked ? "" : " is-unchecked"}`}
                    >
                      <label className="planner-rec-check">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleRecommendation(item.key)}
                        />
                        <div className="planner-rec-thumb">
                          <ProductImage
                            src={item.imagePath}
                            productName={item.name}
                            sizes="64px"
                          />
                        </div>
                        <div className="planner-rec-body">
                          <div className="planner-rec-title-row">
                            <span className="planner-rec-name">{item.name}</span>
                            {item.quantity > 1 && (
                              <span className="planner-rec-qty">{item.quantity}x</span>
                            )}
                          </div>
                          <p className="planner-rec-reason">
                            {withoutTrailingPeriod(item.reason)}
                          </p>
                          <div className="planner-rec-bottom">
                            <strong>
                              {formatRupiah(item.priceRupiah * item.quantity)}
                            </strong>
                            {item.slug && (
                              <Link
                                href={`/produk/${item.slug}`}
                                className="planner-rec-link"
                              >
                                Detail
                              </Link>
                            )}
                          </div>
                        </div>
                      </label>
                    </li>
                  );
                })}
              </ul>

              <div className="planner-total-box">
                <div className="planner-total-row">
                  <span>Item terpilih ({selectedRecommendations.length})</span>
                  <strong>{formatRupiah(estimatedTotal)}</strong>
                </div>
                <p className="planner-total-note">
                  Harga mengikuti katalog aktif KuraKita. Kamu bisa konsultasi penyesuaian kandang
                  atau langsung memesan lewat WhatsApp
                </p>

                {whatsappAction.enabled ? (
                  <a
                    href={whatsappAction.href}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary planner-wa-btn"
                  >
                    <WhatsappLogo size={20} weight="duotone" aria-hidden="true" />
                    <span>Kirim desain &amp; pesan via WhatsApp</span>
                    <ArrowSquareOut size={16} aria-hidden="true" />
                  </a>
                ) : (
                  <div className="planner-wa-disabled">
                    <button
                      type="button"
                      className="btn btn-primary planner-wa-btn"
                      disabled
                    >
                      <WhatsappLogo size={20} weight="duotone" aria-hidden="true" />
                      <span>Kirim desain via WhatsApp</span>
                    </button>
                    <p>{withoutTrailingPeriod(whatsappAction.reason)}</p>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
