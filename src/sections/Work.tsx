import { ArrowUpRight } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { ALSO_BUILT, PROJECTS } from '../content'
import type { ProjectMeta } from '../content'
import { CityPrices } from '../demos/CityPrices'
import { JobMatch } from '../demos/JobMatch'
import { ReviewCheck } from '../demos/ReviewCheck'
import { TicketRouter } from '../demos/TicketRouter'
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion'
import type { TourismRow } from './RawFeed'

interface WorkProps {
  tourismRows: TourismRow[]
}

type FolderId = ProjectMeta['id'] | 'archive'
type SliceTheme = 'editorial' | 'cobalt' | 'monochrome' | 'crimson' | 'scanline'

interface FolderItem {
  id: FolderId
  numeral: string
  name: string
  shortLabel: string
  summary: string
  stack: string
  codeUrl?: string
  liveUrl?: string
  frameBg: string
  tabTop: string
  accentColor: string
  sliceTheme: SliceTheme
}

const FOLDER_CONFIG: Record<
  FolderId,
  Pick<FolderItem, 'numeral' | 'shortLabel' | 'frameBg' | 'tabTop' | 'accentColor' | 'sliceTheme'>
> = {
  truthlens: {
    numeral: '01',
    shortLabel: 'TruthLens',
    frameBg: '#E4E2DD',
    tabTop: '18%',
    accentColor: '#F3F1FF',
    sliceTheme: 'editorial',
  },
  opsmind: {
    numeral: '02',
    shortLabel: 'OpsMind',
    frameBg: '#6F6E6D',
    tabTop: '10%',
    accentColor: '#2F4BD8',
    sliceTheme: 'cobalt',
  },
  tourism: {
    numeral: '03',
    shortLabel: 'Tourism',
    frameBg: '#D4D2CD',
    tabTop: '17%',
    accentColor: '#FFB02E',
    sliceTheme: 'monochrome',
  },
  alloynext: {
    numeral: '04',
    shortLabel: 'AlloyNext',
    frameBg: '#EAE8E3',
    tabTop: '23%',
    accentColor: '#C9332B',
    sliceTheme: 'crimson',
  },
  archive: {
    numeral: '05',
    shortLabel: 'More Built',
    frameBg: '#7A7876',
    tabTop: '11%',
    accentColor: '#A79E9A',
    sliceTheme: 'scanline',
  },
}

function renderDemo(
  id: FolderId,
  tourismRows: TourismRow[],
  onSelectFolder: (id: FolderId) => void,
): ReactNode {
  switch (id) {
    case 'truthlens':
      return <ReviewCheck />
    case 'opsmind':
      return <TicketRouter />
    case 'tourism':
      return <CityPrices rows={tourismRows} />
    case 'alloynext':
      return <JobMatch />
    case 'archive':
      return (
        <div className="flex flex-col gap-5 h-full justify-between">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <a
              href={ALSO_BUILT.smartCity.url}
              target="_blank"
              rel="noreferrer"
              className="group rounded-[16px] border border-white/15 bg-pupil p-5 flex flex-col justify-between gap-4 hover:border-iris transition-colors duration-150"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[12px] uppercase tracking-[0.12em] text-ash">
                    Web App · Gemini
                  </span>
                  <h4 className="font-display text-[28px] leading-[0.95] text-white mt-1.5 group-hover:text-iris transition-colors">
                    {ALSO_BUILT.smartCity.name}
                  </h4>
                </div>
                <ArrowUpRight className="w-5 h-5 text-ash group-hover:text-iris shrink-0 transition-colors" />
              </div>
              <p className="text-[15px] leading-[1.45] text-white/80">
                An interactive trip planner powered by Gemini for multi-city Indian itineraries.
              </p>
              <span className="text-[14px] font-medium text-iris underline underline-offset-4">
                Open live deployment
              </span>
            </a>

            <a
              href={ALSO_BUILT.wanderWise.url}
              target="_blank"
              rel="noreferrer"
              className="group rounded-[16px] border border-white/15 bg-pupil p-5 flex flex-col justify-between gap-4 hover:border-iris transition-colors duration-150"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[12px] uppercase tracking-[0.12em] text-ash">
                    Repository · Mapping
                  </span>
                  <h4 className="font-display text-[28px] leading-[0.95] text-white mt-1.5 group-hover:text-iris transition-colors">
                    {ALSO_BUILT.wanderWise.name}
                  </h4>
                </div>
                <ArrowUpRight className="w-5 h-5 text-ash group-hover:text-iris shrink-0 transition-colors" />
              </div>
              <p className="text-[15px] leading-[1.45] text-white/80">
                A visual travel map companion for exploring destinations and routes.
              </p>
              <span className="text-[14px] font-medium text-iris underline underline-offset-4">
                View code on GitHub
              </span>
            </a>
          </div>

          <div className="rounded-[16px] border border-white/12 bg-pupil/80 p-4 flex flex-col gap-3">
            <p className="text-[13px] uppercase tracking-[0.12em] text-ash">
              Jump directly to an interactive folder
            </p>
            <div className="flex flex-wrap gap-2">
              {PROJECTS.map((project, idx) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => onSelectFolder(project.id)}
                  className="min-h-[40px] rounded-[10px] border border-white/20 px-3.5 text-[14px] text-white hover:border-iris hover:text-iris transition-colors cursor-pointer"
                >
                  0{idx + 1} · {project.name}
                </button>
              ))}
            </div>
          </div>

          <p className="text-[13px] text-ash">
            Additional builds and experiments archived alongside the four interactive demos.
          </p>
        </div>
      )
  }
}

function SliceArtwork({ item }: { item: FolderItem }) {
  switch (item.sliceTheme) {
    case 'editorial':
      return (
        <div className="relative h-full w-full bg-[#F2F0EC] text-[#141312] overflow-hidden select-none">
          {/* Subtle vertical editorial watermark aligned below the spine tab */}
          <span
            aria-hidden="true"
            className="writing-vertical-rl rotate-180 absolute top-5 right-2.5 text-[10px] font-medium tracking-[0.2em] uppercase text-[#141312]/45"
          >
            NLP · SCORE
          </span>
          {/* Glossy dark geometric curve echoing sculptural focal point */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-[22%] top-[28%] left-[14%] rounded-tl-[72px] rounded-bl-[20px] bg-[radial-gradient(circle_at_32%_30%,#4B4947_0%,#151413_42%,#070707_100%)] shadow-[inset_4px_4px_14px_rgba(255,255,255,0.22)]"
          />
          <span className="writing-vertical-rl rotate-180 absolute bottom-4 right-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#141312]/80">
            {item.shortLabel}
          </span>
        </div>
      )

    case 'cobalt':
      return (
        <div className="relative h-full w-full bg-[#1C3CD4] text-white overflow-hidden select-none">
          {/* Dark silhouette edge */}
          <div
            aria-hidden="true"
            className="absolute inset-y-[18%] left-0 w-[68%] rounded-r-[44px] bg-[linear-gradient(145deg,#0B144A_0%,#050924_70%)] opacity-85"
          />
          <div className="absolute inset-x-0 top-[51%] px-2 flex justify-between font-mono text-[11px] tracking-[0.2em] text-white/85">
            <span>5</span>
            <span>6</span>
            <span>4</span>
            <span>0</span>
          </div>
          <span className="writing-vertical-rl rotate-180 absolute bottom-4 right-2.5 text-[11px] uppercase tracking-[0.16em] text-white/75">
            {item.shortLabel}
          </span>
        </div>
      )

    case 'monochrome':
      return (
        <div className="relative h-full w-full bg-[#2B2A29] text-white overflow-hidden select-none">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_55%_28%,rgba(235,233,229,0.26)_0%,rgba(62,60,58,0.65)_36%,rgba(20,19,18,0.96)_85%)]"
          />
          {/* Subtle iris ring detail */}
          <div
            aria-hidden="true"
            className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[54px] h-[54px] rounded-full border border-white/25 bg-[radial-gradient(circle,#0E0807_32%,rgba(255,255,255,0.16)_66%,transparent_72%)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-25 binder-grain"
          />
          <span className="writing-vertical-rl rotate-180 absolute bottom-4 right-2.5 text-[11px] uppercase tracking-[0.16em] text-white/70">
            {item.shortLabel}
          </span>
        </div>
      )

    case 'crimson':
      return (
        <div className="relative h-full w-full bg-[#C9342B] text-white overflow-hidden select-none">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-[46%] bottom-[16%] bg-[radial-gradient(circle_at_30%_35%,#141212_0%,#2B1211_48%,transparent_78%)] opacity-85"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-20 binder-grain"
          />
          <span className="writing-vertical-rl rotate-180 absolute bottom-4 right-2.5 text-[11px] uppercase tracking-[0.16em] text-white/85">
            {item.shortLabel}
          </span>
        </div>
      )

    case 'scanline':
      return (
        <div className="relative h-full w-full bg-[#141416] text-white overflow-hidden select-none">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_40%_28%,rgba(47,75,216,0.28)_0%,transparent_45%),radial-gradient(circle_at_60%_56%,rgba(255,176,46,0.18)_0%,transparent_42%),linear-gradient(180deg,#18181A_0%,#2E2F31_50%,#0E0E0F_100%)]"
          />
          {/* Horizontal scanlines */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-30 bg-[repeating-linear-gradient(0deg,transparent,transparent_3px,rgba(0,0,0,0.65)_3px,rgba(0,0,0,0.65)_4px)]"
          />
          <span className="writing-vertical-rl rotate-180 absolute bottom-4 right-2.5 text-[11px] uppercase tracking-[0.16em] text-white/65">
            {item.shortLabel}
          </span>
        </div>
      )
  }
}

export function Work({ tourismRows }: WorkProps) {
  const [activeId, setActiveId] = useState<FolderId>('truthlens')
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  )
  const reduced = usePrefersReducedMotion()
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const sync = () => setIsDesktop(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const folders: FolderItem[] = useMemo(() => {
    const projectFolders: FolderItem[] = PROJECTS.map((project) => ({
      id: project.id,
      name: project.name,
      summary: project.summary,
      stack: project.stack,
      codeUrl: project.codeUrl,
      liveUrl: project.liveUrl,
      ...FOLDER_CONFIG[project.id],
    }))

    return [
      ...projectFolders,
      {
        id: 'archive',
        name: 'Also Built',
        summary: 'Two more travel and AI tools shipped alongside the four live demos.',
        stack: 'Gemini, React, Vite and Leaflet',
        ...FOLDER_CONFIG.archive,
      },
    ]
  }, [])

  const handleTabKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      let nextIndex: number | null = null
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        nextIndex = (index + 1) % folders.length
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        nextIndex = (index - 1 + folders.length) % folders.length
      } else if (event.key === 'Home') {
        nextIndex = 0
      } else if (event.key === 'End') {
        nextIndex = folders.length - 1
      }

      if (nextIndex !== null) {
        event.preventDefault()
        const target = folders[nextIndex]
        if (target) {
          setActiveId(target.id)
          tabRefs.current[nextIndex]?.focus()
        }
      }
    },
    [folders],
  )

  return (
    <section
      id="work"
      data-surface="iris"
      aria-label="Work"
      className="page-pad relative z-20 w-full bg-iris text-pupil rounded-t-[40px] -mt-10 pt-20 sm:pt-28 pb-24 sm:pb-32"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="mb-10 sm:mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-3">
            <h2 className="section-heading text-pupil">Work</h2>
            <p className="text-[20px] sm:text-[22px] leading-[1.4] text-pupil max-w-[46ch]">
              Five indexed folders. Pick any tab to open the project and try its live demo.
            </p>
          </div>

          <p className="text-[14px] font-medium uppercase tracking-[0.12em] text-pupil/75">
            Index 01 — 05
          </p>
        </div>

        {/* Desktop horizontal physical binder (lg+) */}
        {isDesktop ? (
          <div
            role="tablist"
            aria-label="Project archive folders"
            className="flex items-stretch w-full h-[700px] xl:h-[720px] rounded-[20px] overflow-hidden shadow-[0_28px_64px_rgba(14,8,7,0.32)] bg-[#111010] border border-pupil/20 select-none"
          >
          {/* Left Black Cover Spine */}
          <div className="relative z-[60] w-[92px] xl:w-[108px] shrink-0 bg-[#121111] binder-grain flex flex-col justify-between py-7 px-4 shadow-[8px_0_24px_rgba(0,0,0,0.58)] border-r border-white/10">
            {/* Protruding rounded-right dark tab (mirrors "Délavé" cover tab) */}
            <div
              aria-hidden="true"
              className="absolute left-[calc(100%-1px)] top-[6.5%] w-[36px] xl:w-[40px] h-[132px] rounded-r-[12px] bg-[#141313] binder-grain shadow-[6px_6px_16px_rgba(0,0,0,0.55)] border-y border-r border-white/10 flex items-center justify-center"
            >
              <span className="writing-vertical-rl rotate-180 font-display text-[24px] tracking-[0.04em] text-[#EAE8E3]">
                Projects
              </span>
            </div>

            {/* Top vertical micro subtitle */}
            <span className="writing-vertical-rl rotate-180 text-[11px] italic tracking-[0.08em] text-white/60 self-center mt-2">
              From Noise To Signal
            </span>

            {/* Bottom minimal geometric mark + archival colophon */}
            <div className="flex flex-col items-center gap-6">
              <svg
                aria-hidden="true"
                viewBox="0 0 32 52"
                className="w-7 h-11 text-[#EAE8E3]"
                fill="currentColor"
              >
                <path d="M4 2 L24 14 L24 27 L4 15 Z" opacity="0.95" />
                <path d="M8 25 L28 37 L28 50 L8 38 Z" opacity="0.78" />
              </svg>

              <p className="writing-vertical-rl rotate-180 text-[9px] uppercase tracking-[0.14em] leading-[1.45] text-white/55">
                HEMANKUMAR C
                <br />
                ©2026ARCHIVE
                <br />
                FROM MESSY TEXT
                <br />
                TO WORKING TOOLS.
              </p>
            </div>
          </div>

          {/* 5 Layered Die-Cut Folders */}
          {folders.map((folder, index) => {
            const isActive = folder.id === activeId
            const zIndex = 50 - index * 10

            return (
              <div
                key={folder.id}
                style={{ zIndex }}
                className={`relative h-full ${
                  reduced
                    ? ''
                    : 'transition-[flex-grow,width,min-width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'
                } ${
                  isActive
                    ? 'flex-1 min-w-0'
                    : 'w-[66px] xl:w-[78px] shrink-0'
                }`}
              >
                {/* Protruding Die-Cut Chamfered Tab (always overlaps the folder to its right) */}
                <span
                  style={{ top: folder.tabTop }}
                  className="absolute left-[calc(100%-1px)] z-30 pointer-events-none drop-shadow-[5px_4px_9px_rgba(0,0,0,0.48)]"
                >
                  <button
                    ref={(el) => {
                      tabRefs.current[index] = el
                    }}
                    type="button"
                    role="tab"
                    id={`work-tab-${folder.id}`}
                    aria-selected={isActive}
                    aria-controls={`work-panel-${folder.id}`}
                    aria-label={`${folder.numeral} ${folder.name}`}
                    onClick={() => setActiveId(folder.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, index)}
                    style={{
                      backgroundColor: folder.frameBg,
                      clipPath: 'polygon(0 0, 100% 13%, 100% 87%, 0 100%)',
                    }}
                    className={`pointer-events-auto relative flex items-center justify-center w-[28px] xl:w-[32px] h-[98px] cursor-pointer binder-grain transition-transform duration-150 focus-visible:outline-offset-[-3px] ${
                      isActive
                        ? 'brightness-105'
                        : 'hover:translate-x-0.5 hover:brightness-105'
                    }`}
                  >
                    <span className="writing-vertical-rl rotate-180 text-[13px] font-semibold tracking-[0.08em] text-[#141312] tabular-nums">
                      {folder.numeral}
                    </span>
                  </button>
                </span>

                {/* Cardstock Outer Frame */}
                <div
                  style={{ backgroundColor: folder.frameBg }}
                  className="h-full w-full p-[7px] xl:p-[9px] binder-grain shadow-[6px_0_22px_rgba(0,0,0,0.45)] relative overflow-hidden"
                >
                  {!isActive ? (
                    /* Collapsed Folder Spine Artwork (auxiliary click target for semantic tab) */
                    <div
                      aria-hidden="true"
                      onClick={() => {
                        setActiveId(folder.id)
                        tabRefs.current[index]?.focus()
                      }}
                      className="group relative h-full w-full overflow-hidden cursor-pointer block text-left"
                    >
                      <SliceArtwork item={folder} />
                      <span className="pointer-events-none absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors duration-150" />
                    </div>
                  ) : (
                    /* Expanded Active Folder Sheet + Live Demo */
                    <div
                      id={`work-panel-${folder.id}`}
                      role="tabpanel"
                      aria-labelledby={`work-tab-${folder.id}`}
                      data-surface="pupil"
                      className="h-full w-full bg-pupil text-white overflow-y-auto pl-11 xl:pl-12 pr-5 xl:pr-7 py-5 xl:py-6 flex flex-col gap-4 select-text"
                    >
                      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-white/15 pb-4">
                        <div className="flex flex-col gap-1.5 min-w-0">
                          <div className="flex items-center gap-2.5">
                            <span
                              aria-hidden="true"
                              style={{ backgroundColor: folder.accentColor }}
                              className="inline-block w-2.5 h-2.5 rounded-[3px] shrink-0"
                            />
                            <span className="text-[13px] font-semibold uppercase tracking-[0.14em] text-ash tabular-nums">
                              Folder {folder.numeral} / 05
                            </span>
                          </div>
                          <h3 className="font-display text-[clamp(2rem,3.2vw,3rem)] leading-[0.92] tracking-[0.015em] text-white">
                            {folder.name}
                          </h3>
                          <p className="text-[15px] leading-[1.45] text-white/85 max-w-[54ch]">
                            {folder.summary}
                          </p>
                          <p className="text-[13px] text-ash">{folder.stack}</p>
                        </div>

                        {(folder.codeUrl || folder.liveUrl) && (
                          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 shrink-0">
                            {folder.codeUrl ? (
                              <a
                                href={folder.codeUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-medium text-white underline decoration-2 underline-offset-4 hover:text-iris transition-colors"
                              >
                                Code on GitHub
                                <ArrowUpRight className="w-4 h-4" />
                              </a>
                            ) : null}
                            {folder.liveUrl ? (
                              <a
                                href={folder.liveUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-medium text-iris underline decoration-2 underline-offset-4 hover:text-white transition-colors"
                              >
                                Open the live app
                                <ArrowUpRight className="w-4 h-4" />
                              </a>
                            ) : null}
                          </div>
                        )}
                      </header>

                      <div className="flex-1 min-h-0 rounded-[16px] border border-white/12 bg-[#141110] p-4 flex flex-col">
                        {renderDemo(folder.id, tourismRows, setActiveId)}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )
          })}

          {/* Dark Textured Back Cover Margin (catches tab 05 just like the reference image) */}
          <div
            aria-hidden="true"
            className="relative z-[5] w-[44px] xl:w-[60px] shrink-0 bg-[#121111] binder-grain border-l border-white/5"
          />
        </div>
        ) : (
        /* Mobile / Tablet Vertical Stacked Folder Binder (< lg) */
        <div className="flex flex-col rounded-[20px] overflow-hidden bg-[#121111] border border-pupil/20 shadow-[0_20px_48px_rgba(14,8,7,0.28)]">
          {/* Top Spine Header */}
          <div className="px-5 py-4 bg-[#121111] binder-grain border-b border-white/12 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="rounded-[8px] bg-white/10 px-2.5 py-1 font-display text-[18px] tracking-[0.04em] text-white">
                Projects
              </span>
              <span className="text-[12px] italic text-ash">
                From Noise To Signal
              </span>
            </div>
            <span className="text-[11px] uppercase tracking-[0.12em] text-white/55">
              ©2026 Archive
            </span>
          </div>

          <div className="flex flex-col divide-y divide-pupil/15">
            {folders.map((folder) => {
              const isOpen = folder.id === activeId
              return (
                <div
                  key={folder.id}
                  style={{ backgroundColor: folder.frameBg }}
                  className="binder-grain p-[6px]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setActiveId(folder.id)}
                    className="w-full min-h-[64px] bg-pupil text-white px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: folder.accentColor }}
                        className="w-2 h-8 rounded-[3px] shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-ash tabular-nums">
                          {folder.numeral} · {folder.stack}
                        </span>
                        <span className="block font-display text-[26px] leading-[1.02] text-white truncate">
                          {folder.name}
                        </span>
                      </div>
                    </div>

                    <span
                      style={{
                        backgroundColor: folder.frameBg,
                        clipPath: 'polygon(14% 0, 100% 0, 100% 100%, 14% 100%, 0 50%)',
                      }}
                      className="shrink-0 pl-4 pr-3 py-1.5 text-[13px] font-semibold text-[#141312] tabular-nums"
                    >
                      {folder.numeral}
                    </span>
                  </button>

                  {isOpen ? (
                    <div
                      data-surface="pupil"
                      className="bg-pupil text-white px-4 pb-5 pt-2 flex flex-col gap-4 border-t border-white/10"
                    >
                      <p className="text-[15px] leading-[1.5] text-white/85">
                        {folder.summary}
                      </p>

                      {(folder.codeUrl || folder.liveUrl) && (
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                          {folder.codeUrl ? (
                            <a
                              href={folder.codeUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-medium text-white underline decoration-2 underline-offset-4 hover:text-iris"
                            >
                              Code on GitHub
                              <ArrowUpRight className="w-4 h-4" />
                            </a>
                          ) : null}
                          {folder.liveUrl ? (
                            <a
                              href={folder.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-medium text-iris underline decoration-2 underline-offset-4 hover:text-white"
                            >
                              Open the live app
                              <ArrowUpRight className="w-4 h-4" />
                            </a>
                          ) : null}
                        </div>
                      )}

                      <div className="rounded-[14px] border border-white/12 bg-[#141110] p-3.5">
                        {renderDemo(folder.id, tourismRows, setActiveId)}
                      </div>
                    </div>
                  ) : null}
                </div>
              )
            })}
          </div>
        </div>
        )}
      </div>
    </section>
  )
}
