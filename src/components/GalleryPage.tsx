import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Images,
  Maximize2,
  Pause,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import type { GalleryItem } from '../types';
import { GALLERY_CATEGORY_DETAILS } from '../data/defaultSiteData';

interface GalleryPageProps {
  items: GalleryItem[];
}

const CAT_LABELS: Record<GalleryItem['cat'], string> = {
  f2f: GALLERY_CATEGORY_DETAILS.f2f.label,
  online: GALLERY_CATEGORY_DETAILS.online.label,
  achievements: GALLERY_CATEGORY_DETAILS.achievements.label,
  tournaments: GALLERY_CATEGORY_DETAILS.tournaments.label,
  clinic: GALLERY_CATEGORY_DETAILS.clinic.label,
  officiating: GALLERY_CATEGORY_DETAILS.officiating.label,
};

export const GalleryPage: React.FC<GalleryPageProps> = ({ items }) => {
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxSource, setLightboxSource] = useState<'highlights' | 'all'>(
    'highlights'
  );
  const [lightboxItemId, setLightboxItemId] = useState<string>('');
  const highlightRef = useRef<HTMLDivElement>(null);

  const highlightItems = useMemo(
    () => items.filter((i) => Boolean(i.featured)),
    [items]
  );

  const defaultHighlightId = useMemo(
    () => highlightItems[0]?.id || '',
    [highlightItems]
  );

  const [selectedHighlightId, setSelectedHighlightId] = useState<string>(
    defaultHighlightId
  );

  const activeHighlightIndex = useMemo(() => {
    if (highlightItems.length === 0) return -1;
    const idx = highlightItems.findIndex((i) => i.id === selectedHighlightId);
    return idx >= 0 ? idx : 0;
  }, [highlightItems, selectedHighlightId]);

  const activeHighlight =
    activeHighlightIndex >= 0 ? highlightItems[activeHighlightIndex] : null;

  const lightboxItems = useMemo(
    () =>
      lightboxSource === 'highlights' && highlightItems.length > 0
        ? highlightItems
        : items,
    [lightboxSource, highlightItems, items]
  );

  const activeLightboxIndex = useMemo(() => {
    if (lightboxItems.length === 0) return -1;
    const idx = lightboxItems.findIndex((i) => i.id === lightboxItemId);
    return idx >= 0 ? idx : 0;
  }, [lightboxItems, lightboxItemId]);

  const activeLightboxItem =
    activeLightboxIndex >= 0 ? lightboxItems[activeLightboxIndex] : null;

  // Category carousels active index state
  const [catIndices, setCatIndices] = useState<Record<string, number>>({
    f2f: 0,
    online: 0,
    achievements: 0,
    tournaments: 0,
    clinic: 0,
    officiating: 0,
  });

  // Auto-advance top highlights when not paused, hovered, or in lightbox
  useEffect(() => {
    if (
      isPaused ||
      isHovered ||
      lightboxOpen ||
      highlightItems.length <= 1
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setSelectedHighlightId((prev) => {
        const idx = highlightItems.findIndex((i) => i.id === prev);
        const cur = idx >= 0 ? idx : 0;
        return highlightItems[(cur + 1) % highlightItems.length].id;
      });
    }, 4500);
    return () => window.clearInterval(id);
  }, [isPaused, isHovered, lightboxOpen, highlightItems]);

  // Keyboard & scroll lock for lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowRight' && lightboxItems.length > 1) {
        setLightboxItemId((prev) => {
          const idx = lightboxItems.findIndex((i) => i.id === prev);
          return lightboxItems[((idx >= 0 ? idx : 0) + 1) % lightboxItems.length]
            .id;
        });
      } else if (e.key === 'ArrowLeft' && lightboxItems.length > 1) {
        setLightboxItemId((prev) => {
          const idx = lightboxItems.findIndex((i) => i.id === prev);
          return lightboxItems[
            ((idx >= 0 ? idx : 0) - 1 + lightboxItems.length) %
              lightboxItems.length
          ].id;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen, lightboxItems]);

  const handleSelectHighlight = (id: string, shouldScroll = false) => {
    setSelectedHighlightId(id);
    if (shouldScroll && highlightRef.current) {
      highlightRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleStepHighlight = (dir: -1 | 1) => {
    if (highlightItems.length <= 1) return;
    const nextIdx =
      (activeHighlightIndex + dir + highlightItems.length) %
      highlightItems.length;
    setSelectedHighlightId(highlightItems[nextIdx].id);
  };

  const handleStepLightbox = (dir: -1 | 1) => {
    if (lightboxItems.length <= 1) return;
    const nextIdx =
      (activeLightboxIndex + dir + lightboxItems.length) %
      lightboxItems.length;
    setLightboxItemId(lightboxItems[nextIdx].id);
  };

  const categories: { cat: GalleryItem['cat']; label: string }[] = [
    { cat: 'f2f', label: 'Face to Face' },
    { cat: 'online', label: 'Online' },
    { cat: 'achievements', label: 'Students Achievements & Play' },
    { cat: 'tournaments', label: 'Tournaments' },
    { cat: 'clinic', label: 'Sports Clinic & Workshop' },
    { cat: 'officiating', label: 'Officiating' },
  ];

  return (
    <section className="mca-page-fade">
      <div className="mca-page-header mb-10 pb-8 pt-10">
        <div className="mca-container text-center">
          <span className="mb-1.5 inline-block text-[0.76rem] font-bold uppercase tracking-[0.1em] text-[var(--gold-light)]">
            Our Gallery
          </span>
          <h1 className="mb-1.5 text-[clamp(1.9rem,3.6vw,2.75rem)] font-extrabold leading-[1.15] tracking-[-0.025em]">
            Inside Merilles Chess Academy
          </h1>
          <p className="mx-auto my-0 max-w-[64ch] text-[var(--text-muted)]">
            Photos from our face-to-face classes, online lessons, and tournaments.
          </p>
        </div>
      </div>

      <div className="mca-container pb-16">
        {/* Top Academy Highlights Carousel */}
        {activeHighlight ? (
          <div
            ref={highlightRef}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="mca-card-shadow mb-12 scroll-mt-24 overflow-hidden rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)]"
          >
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-alt)] px-4 py-3 sm:px-5">
              <div className="inline-flex items-center gap-2 text-[0.78rem] font-extrabold uppercase tracking-[0.08em] text-[var(--gold-light)]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Academy Highlights</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[0.8rem] font-semibold text-[var(--text-muted)]">
                  {activeHighlightIndex + 1} of {highlightItems.length}
                </span>
                {highlightItems.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setIsPaused((p) => !p)}
                    aria-pressed={isPaused}
                    className={`${
                      isPaused ? 'mca-btn-primary' : 'mca-btn-secondary'
                    } inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-[0.78rem] font-bold transition hover:brightness-110`}
                  >
                    {isPaused ? (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" />
                        Play
                      </>
                    ) : (
                      <>
                        <Pause className="h-3.5 w-3.5" />
                        Pause
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Center Stage */}
            <div className="relative flex h-[300px] items-center justify-center overflow-hidden bg-[var(--bg-alt)] sm:h-[420px] lg:h-[490px]">
              {activeHighlight.imageDataUrl ? (
                <>
                  <img
                    src={activeHighlight.imageDataUrl}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-black/25"
                    aria-hidden="true"
                  />
                  <img
                    src={activeHighlight.imageDataUrl}
                    alt={activeHighlight.title}
                    className="relative z-10 h-full w-auto max-w-full object-contain px-14 py-0 sm:px-20"
                  />
                </>
              ) : (
                <div className="mca-gallery-thumb relative z-10 flex h-full w-full flex-col items-center justify-center px-16 text-center text-[var(--gold-light)]">
                  <span className="text-[4.5rem] leading-none">
                    {activeHighlight.icon}
                  </span>
                  <strong className="mt-4 text-[1.25rem] font-extrabold text-[var(--text)]">
                    {activeHighlight.title}
                  </strong>
                  <small className="mt-1.5 max-w-[46ch] text-[0.88rem] text-[var(--text-muted)]">
                    {activeHighlight.desc}
                  </small>
                </div>
              )}

              {highlightItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => handleStepHighlight(-1)}
                    aria-label="Previous highlight"
                    className="absolute left-3 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[var(--border-gold)] bg-[var(--surface)]/85 text-[var(--gold-light)] backdrop-blur-xs transition hover:scale-105 hover:brightness-110 sm:left-4"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepHighlight(1)}
                    aria-label="Next highlight"
                    className="absolute right-3 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[var(--border-gold)] bg-[var(--surface)]/85 text-[var(--gold-light)] backdrop-blur-xs transition hover:scale-105 hover:brightness-110 sm:right-4"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Bottom Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] bg-[var(--bg-alt)] px-4 py-3 sm:px-5">
              <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                <span className="shrink-0 rounded-md bg-[var(--gold)] px-2.5 py-1 text-[0.7rem] font-extrabold uppercase tracking-[0.05em] text-[var(--btn-primary-text)]">
                  {CAT_LABELS[activeHighlight.cat]}
                </span>
                <span className="truncate text-[0.86rem] font-semibold text-[var(--text)]">
                  {GALLERY_CATEGORY_DETAILS[activeHighlight.cat].title}
                </span>
              </div>

              {highlightItems.length > 1 && (
                <div
                  className="flex flex-wrap items-center justify-center gap-1.5"
                  role="tablist"
                  aria-label="Highlight slides"
                >
                  {highlightItems.map((item, idx) => {
                    const isSelected = item.id === activeHighlight.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        aria-label={`View highlight ${idx + 1}: ${item.title}`}
                        onClick={() => handleSelectHighlight(item.id)}
                        className={`h-2 cursor-pointer rounded-full transition-all ${
                          isSelected
                            ? 'w-7 bg-[var(--gold)]'
                            : 'w-2 bg-[var(--text-muted)]/40 hover:bg-[var(--gold-light)]/75'
                        }`}
                      />
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setLightboxSource('highlights');
                  setLightboxItemId(activeHighlight.id);
                  setLightboxOpen(true);
                }}
                className="mca-btn-secondary inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[0.78rem] font-bold transition hover:brightness-110"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                View Fullscreen
              </button>
            </div>
          </div>
        ) : (
          <div className="mca-card-shadow mb-10 overflow-hidden rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)]">
            <div className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--bg-alt)] px-4 py-3 text-[0.78rem] font-extrabold uppercase tracking-[0.08em] text-[var(--gold-light)] sm:px-5">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Academy Highlights</span>
            </div>
            <div className="px-6 py-8 text-center text-[0.88rem] text-[var(--text-muted)]">
              No highlight photos selected yet. Star photos in{' '}
              <strong className="text-[var(--gold-light)]">
                Admin → Gallery &amp; Achievements
              </strong>{' '}
              to feature them here.
            </div>
          </div>
        )}

        {/* Category-by-Category Compact 3-Column Grid with Arrow Navigation */}
        <div className="space-y-8">
          <div className="border-b border-[var(--border)] pb-3">
            <h2 className="text-[1.35rem] font-extrabold text-[var(--text)]">
              Browse by Category
            </h2>
            <p className="m-0 text-[0.84rem] text-[var(--text-muted)]">
              Explore photos per category in a clean, compact layout with arrow navigation.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {categories.map(({ cat, label }) => {
              const catItems = items.filter((i) => i.cat === cat);
              const hasItems = catItems.length > 0;
              const currentIndex = hasItems ? (catIndices[cat] || 0) % catItems.length : 0;
              const currentCatItem = hasItems ? catItems[currentIndex] : null;

              const handleCatStep = (dir: -1 | 1) => {
                if (catItems.length <= 1) return;
                setCatIndices((prev) => {
                  const cur = prev[cat] || 0;
                  const next = (cur + dir + catItems.length) % catItems.length;
                  return { ...prev, [cat]: next };
                });
              };

              return (
                <div
                  key={cat}
                  className="mca-card-shadow flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
                >
                  {/* Category Header */}
                  <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--bg-alt)] px-4 py-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--gold)]" />
                      <h3 className="m-0 truncate text-[0.9rem] font-extrabold text-[var(--text)]">
                        {label}
                      </h3>
                    </div>
                    {catItems.length > 1 && (
                      <span className="shrink-0 text-[0.74rem] font-semibold text-[var(--text-muted)]">
                        {currentIndex + 1} / {catItems.length}
                      </span>
                    )}
                  </div>

                  {/* Landscape Category Photo Frame */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-alt)]">
                    {currentCatItem ? (
                      currentCatItem.imageDataUrl ? (
                        <img
                          src={currentCatItem.imageDataUrl}
                          alt={currentCatItem.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="mca-gallery-thumb relative z-10 flex h-full w-full flex-col items-center justify-center px-8 text-center text-[var(--gold-light)]">
                          <span className="text-[3.2rem] leading-none">
                            {currentCatItem.icon}
                          </span>
                          <strong className="mt-2 text-[1rem] font-extrabold text-[var(--text)]">
                            {currentCatItem.title}
                          </strong>
                          <small className="mt-1 text-[0.78rem] text-[var(--text-muted)]">
                            {currentCatItem.desc}
                          </small>
                        </div>
                      )
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center px-8 text-center text-[var(--text-muted)]">
                        <Images
                          className="mb-2.5 h-10 w-10 text-[var(--gold-light)] opacity-55"
                          aria-hidden="true"
                        />
                        <span className="text-[0.88rem] font-bold text-[var(--text)]">
                          No photos yet
                        </span>
                        <span className="mt-1 text-[0.76rem] text-[var(--text-muted)]">
                          Photos uploaded under {label} will appear here.
                        </span>
                      </div>
                    )}

                    {catItems.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCatStep(-1);
                          }}
                          aria-label="Previous photo"
                          className="absolute left-2 top-1/2 z-20 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[var(--border-gold)] bg-[var(--surface)]/90 text-[var(--gold-light)] shadow-xs backdrop-blur-xs transition hover:scale-105"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCatStep(1);
                          }}
                          aria-label="Next photo"
                          className="absolute right-2 top-1/2 z-20 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[var(--border-gold)] bg-[var(--surface)]/90 text-[var(--gold-light)] shadow-xs backdrop-blur-xs transition hover:scale-105"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>

                  {/* Fixed Footer — Standardized Card Description + View Full Photo */}
                  <div className="mt-auto flex flex-col gap-2.5 border-t border-[var(--border)] bg-[var(--bg-alt)] px-4 py-3">
                    <p className="m-0 line-clamp-2 min-h-[2.35rem] text-[0.78rem] leading-snug text-[var(--text-muted)]">
                      {GALLERY_CATEGORY_DETAILS[cat].desc}
                    </p>
                    <div className="flex items-center justify-end">
                      <button
                        type="button"
                        disabled={!currentCatItem}
                        onClick={() => {
                          if (!currentCatItem) return;
                          setLightboxSource('all');
                          setLightboxItemId(currentCatItem.id);
                          setLightboxOpen(true);
                        }}
                        className={`mca-btn-secondary inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[0.78rem] font-bold transition ${
                          currentCatItem
                            ? 'cursor-pointer hover:brightness-110'
                            : 'cursor-not-allowed opacity-45'
                        }`}
                      >
                        <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                        View Full Photo
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen && activeLightboxItem && (
        <div
          className="fixed inset-0 z-[110] flex flex-col justify-between bg-black/94 p-4 backdrop-blur-xs sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title}
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="flex items-center justify-between gap-3 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-md bg-[var(--gold)] px-2.5 py-1 text-[0.72rem] font-extrabold uppercase tracking-[0.05em] text-[#07142e]">
                {CAT_LABELS[activeLightboxItem.cat]}
              </span>
              <span className="text-[0.86rem] font-semibold text-white/80">
                {activeLightboxIndex + 1} of {lightboxItems.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close fullscreen view"
              className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            className="relative my-4 flex min-h-0 flex-1 items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {activeLightboxItem.imageDataUrl ? (
              <img
                src={activeLightboxItem.imageDataUrl}
                alt={activeLightboxItem.title}
                className="max-h-full max-w-full rounded-lg object-contain"
              />
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] px-10 py-14 text-center">
                <span className="text-[5rem] leading-none">
                  {activeLightboxItem.icon}
                </span>
                <strong className="mt-4 text-[1.4rem] font-extrabold text-[var(--text)]">
                  {activeLightboxItem.title}
                </strong>
                <p className="mb-0 mt-2 max-w-[46ch] text-[0.92rem] text-[var(--text-muted)]">
                  {activeLightboxItem.desc}
                </p>
              </div>
            )}

            {lightboxItems.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => handleStepLightbox(-1)}
                  aria-label="Previous photo"
                  className="absolute left-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/60 text-white transition hover:bg-black/90 sm:left-4"
                >
                  <ChevronLeft className="h-7 w-7" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStepLightbox(1)}
                  aria-label="Next photo"
                  className="absolute right-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/60 text-white transition hover:bg-black/90 sm:right-4"
                >
                  <ChevronRight className="h-7 w-7" />
                </button>
              </>
            )}
          </div>

          <div
            className="mx-auto max-w-[72ch] text-center text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <strong className="block text-[1.08rem] font-bold">
              {GALLERY_CATEGORY_DETAILS[activeLightboxItem.cat].title}
            </strong>
          </div>
        </div>
      )}
    </section>
  );
};
