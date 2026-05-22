import { create } from 'zustand';
import { fetchSheetData } from './utils/sheetsParser';

// ---------------------------------------------------------------------------
// DEFAULT SHEETS URL — replace with your published Google Sheets CSV link
// ---------------------------------------------------------------------------
const DEFAULT_SHEETS_URL = ''; // e.g. 'https://docs.google.com/spreadsheets/d/e/.../pub?output=csv'

// ---------------------------------------------------------------------------
// Mock Data — used when no Google Sheets URL is configured
// ---------------------------------------------------------------------------
const generateMockComponents = () => [
  // Foundations
  { id: 'FND-001', name: 'West Foundation Pad',  type: 'Foundation', phase: 1,  status: 'COMPLETED',   startDate: '2026-04-01', endDate: '2026-04-03', metadata: { profile: '2000x2000x400mm', material: 'Concrete C30', rebar: 'T16@150', notes: '' } },
  { id: 'FND-002', name: 'East Foundation Pad',  type: 'Foundation', phase: 1,  status: 'COMPLETED',   startDate: '2026-04-01', endDate: '2026-04-03', metadata: { profile: '2000x2000x400mm', material: 'Concrete C30', rebar: 'T16@150', notes: '' } },
  { id: 'FND-003', name: 'North Foundation Pad', type: 'Foundation', phase: 1,  status: 'COMPLETED',   startDate: '2026-04-02', endDate: '2026-04-04', metadata: { profile: '2000x2000x400mm', material: 'Concrete C30', rebar: 'T16@150', notes: '' } },
  { id: 'FND-004', name: 'South Foundation Pad', type: 'Foundation', phase: 1,  status: 'COMPLETED',   startDate: '2026-04-02', endDate: '2026-04-04', metadata: { profile: '2000x2000x400mm', material: 'Concrete C30', rebar: 'T16@150', notes: '' } },
  // Columns
  { id: 'COL-001', name: 'West Column A1',       type: 'Column',     phase: 3,  status: 'COMPLETED',   startDate: '2026-04-07', endDate: '2026-04-10', metadata: { profile: '400x400mm', material: 'Concrete C40', rebar: '8x T20', notes: '' } },
  { id: 'COL-002', name: 'East Column B1',       type: 'Column',     phase: 3,  status: 'COMPLETED',   startDate: '2026-04-07', endDate: '2026-04-10', metadata: { profile: '400x400mm', material: 'Concrete C40', rebar: '8x T20', notes: '' } },
  { id: 'COL-003', name: 'North Column C1',      type: 'Column',     phase: 3,  status: 'IN-PROGRESS', startDate: '2026-04-09', endDate: '2026-04-12', metadata: { profile: '400x400mm', material: 'Concrete C40', rebar: '8x T20', notes: '' } },
  { id: 'COL-004', name: 'South Column D1',      type: 'Column',     phase: 4,  status: 'PENDING',     startDate: '2026-04-14', endDate: '2026-04-17', metadata: { profile: '400x400mm', material: 'Concrete C40', rebar: '8x T20', notes: '' } },
  // Beams
  { id: 'BM-001',  name: 'Main Ring Beam West',  type: 'Beam',       phase: 5,  status: 'PENDING',     startDate: '2026-04-21', endDate: '2026-04-24', metadata: { profile: '300x500mm', material: 'Concrete C35', rebar: '4x T16 Top + 4x T20 Bot', notes: '' } },
  { id: 'BM-002',  name: 'Main Ring Beam East',  type: 'Beam',       phase: 5,  status: 'PENDING',     startDate: '2026-04-21', endDate: '2026-04-24', metadata: { profile: '300x500mm', material: 'Concrete C35', rebar: '4x T16 Top + 4x T20 Bot', notes: '' } },
  { id: 'BM-003',  name: 'Main Ring Beam North', type: 'Beam',       phase: 6,  status: 'PENDING',     startDate: '2026-04-28', endDate: '2026-05-01', metadata: { profile: '300x500mm', material: 'Concrete C35', rebar: '4x T16 Top + 4x T20 Bot', notes: '' } },
  { id: 'BM-004',  name: 'Main Ring Beam South', type: 'Beam',       phase: 6,  status: 'PENDING',     startDate: '2026-04-28', endDate: '2026-05-01', metadata: { profile: '300x500mm', material: 'Concrete C35', rebar: '4x T16 Top + 4x T20 Bot', notes: '' } },
  // Roof
  { id: 'RF-001',  name: 'Roof Truss 1',         type: 'Roof',       phase: 9,  status: 'PENDING',     startDate: '2026-05-12', endDate: '2026-05-15', metadata: { profile: 'W200x46', material: 'Steel S355', rebar: 'N/A', notes: 'Pre-fab' } },
  { id: 'RF-002',  name: 'Roof Truss 2',         type: 'Roof',       phase: 9,  status: 'PENDING',     startDate: '2026-05-12', endDate: '2026-05-15', metadata: { profile: 'W200x46', material: 'Steel S355', rebar: 'N/A', notes: 'Pre-fab' } },
  { id: 'RF-003',  name: 'Roof Truss 3',         type: 'Roof',       phase: 10, status: 'PENDING',     startDate: '2026-05-19', endDate: '2026-05-22', metadata: { profile: 'W200x46', material: 'Steel S355', rebar: 'N/A', notes: 'Pre-fab' } },
  { id: 'RF-004',  name: 'Roof Decking',         type: 'Roof',       phase: 11, status: 'PENDING',     startDate: '2026-05-26', endDate: '2026-05-29', metadata: { profile: 'Ribbed Steel', material: 'Galvanized 0.8mm', rebar: 'N/A', notes: 'Includes insulation' } },
  // Slabs
  { id: 'SL-001',  name: 'Ground Floor Slab',    type: 'Slab',       phase: 2,  status: 'COMPLETED',   startDate: '2026-04-05', endDate: '2026-04-07', metadata: { profile: '4400x200x4400mm', material: 'Concrete C30', rebar: 'T12@200 BW', notes: '' } },
  { id: 'SL-002',  name: 'First Floor Slab',     type: 'Slab',       phase: 8,  status: 'PENDING',     startDate: '2026-05-05', endDate: '2026-05-09', metadata: { profile: '4400x200x4400mm', material: 'Concrete C35', rebar: 'T16@150 BW', notes: '' } },
  // Walls
  { id: 'WL-001',  name: 'North Wall Panel',     type: 'Wall',       phase: 7,  status: 'PENDING',     startDate: '2026-05-04', endDate: '2026-05-07', metadata: { profile: '4000x3000x150mm', material: 'Concrete Block', rebar: 'N/A', notes: 'Brick infill' } },
  { id: 'WL-002',  name: 'South Wall Panel',     type: 'Wall',       phase: 7,  status: 'PENDING',     startDate: '2026-05-04', endDate: '2026-05-07', metadata: { profile: '4000x3000x150mm', material: 'Concrete Block', rebar: 'N/A', notes: 'Brick infill' } },
  { id: 'WL-003',  name: 'West Wall Panel',      type: 'Wall',       phase: 7,  status: 'PENDING',     startDate: '2026-05-06', endDate: '2026-05-09', metadata: { profile: '4000x3000x150mm', material: 'Concrete Block', rebar: 'N/A', notes: 'Brick infill' } },
  { id: 'WL-004',  name: 'East Wall Panel',      type: 'Wall',       phase: 7,  status: 'PENDING',     startDate: '2026-05-06', endDate: '2026-05-09', metadata: { profile: '4000x3000x150mm', material: 'Concrete Block', rebar: 'N/A', notes: 'Brick infill' } },
];

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------
export const useAppStore = create((set, get) => ({

  // ── AR Session ────────────────────────────────────────────────────────────
  arMode: false,
  setArMode: (arMode) => set({ arMode }),

  placementConfirmed: false,
  setPlacementConfirmed: (v) => set({ placementConfirmed: v }),

  // ── Transform ─────────────────────────────────────────────────────────────
  modelPosition:  [0, 0, 0],
  setModelPosition: (pos) => set({ modelPosition: pos }),

  modelScale:    0.05,          // diorama default
  setModelScale: (s) => set({ modelScale: Math.min(0.5, Math.max(0.01, s)) }),

  modelRotation: 0,             // Y-axis rotation in radians
  setModelRotation: (r) => set({ modelRotation: r }),

  // ── App Modes ─────────────────────────────────────────────────────────────
  // 'PLACEMENT' | 'INSPECT' | 'PROGRESS' | 'TIMELINE'
  activeMode: 'PLACEMENT',
  setActiveMode: (mode) => set({ activeMode: mode }),

  // ── Model / Component Data ────────────────────────────────────────────────
  components: generateMockComponents(),

  selectedComponentId: null,
  setSelectedComponentId: (id) => set({ selectedComponentId: id }),

  /** Update the construction status of a single component */
  updateComponentStatus: (id, status) =>
    set((state) => ({
      components: state.components.map((c) =>
        c.id === id ? { ...c, status } : c
      ),
    })),

  // ── Visibility ────────────────────────────────────────────────────────────
  /** Ghost opacity: 0 = solid, 1 = fully transparent; UI shows as 0=see-through, 1=solid */
  ghostOpacity: 1.0,            // 1 = fully opaque (ghost OFF)
  setGhostOpacity: (v) => set({ ghostOpacity: Math.min(1, Math.max(0, v)) }),

  layerVisibility: {
    Foundation: true,
    Column:     true,
    Beam:       true,
    Roof:       true,
    Slab:       true,
    Wall:       true,
  },
  toggleLayer: (typeName) =>
    set((state) => ({
      layerVisibility: {
        ...state.layerVisibility,
        [typeName]: !state.layerVisibility[typeName],
      },
    })),

  // ── Timeline ──────────────────────────────────────────────────────────────
  currentWeek: 6,               // Default mid-way so some components are visible
  setCurrentWeek: (week) => set({ currentWeek: week }),

  // ── Google Sheets ─────────────────────────────────────────────────────────
  sheetsUrl: DEFAULT_SHEETS_URL,
  setSheetsUrl: (url) => set({ sheetsUrl: url }),

  sheetsLoading: false,
  sheetsError: null,

  /** Fetch and merge schedule data from a published Google Sheets CSV */
  loadScheduleFromSheets: async (url) => {
    const targetUrl = url || get().sheetsUrl;
    if (!targetUrl) return;
    set({ sheetsLoading: true, sheetsError: null });
    try {
      const rows = await fetchSheetData(targetUrl);
      set((state) => ({
        // Merge fetched rows into existing components by id; add new ones
        components: (() => {
          const existing = [...state.components];
          rows.forEach((row) => {
            const idx = existing.findIndex((c) => c.id === row.id);
            if (idx >= 0) {
              existing[idx] = { ...existing[idx], ...row };
            } else {
              existing.push(row);
            }
          });
          return existing;
        })(),
        sheetsUrl: targetUrl,
        sheetsLoading: false,
      }));
    } catch (err) {
      set({ sheetsLoading: false, sheetsError: err.message });
    }
  },

  // ── Computed Helpers ──────────────────────────────────────────────────────
  getSelectedComponent: () => {
    const { components, selectedComponentId } = get();
    return components.find((c) => c.id === selectedComponentId) || null;
  },

  getCompletionStats: () => {
    const components = get().components;
    const total      = components.length;
    const completed  = components.filter((c) => c.status === 'COMPLETED').length;
    const inProgress = components.filter((c) => c.status === 'IN-PROGRESS').length;
    const pending    = components.filter((c) => c.status === 'PENDING').length;
    return {
      total,
      completed,
      inProgress,
      pending,
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  },

  /**
   * Returns calendar date info for the active timeline week.
   * Looks at all components whose phase === currentWeek.
   */
  getActivePhaseInfo: () => {
    const { components, currentWeek } = get();
    const phaseComps = components.filter((c) => c.phase === currentWeek);
    if (phaseComps.length === 0) return null;

    const dates = phaseComps
      .flatMap((c) => [c.startDate, c.endDate])
      .filter(Boolean)
      .map((d) => new Date(d))
      .filter((d) => !isNaN(d));

    if (dates.length === 0) return null;

    const start = new Date(Math.min(...dates));
    const end   = new Date(Math.max(...dates));
    const durationDays = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;

    const fmt = (d) => d.toISOString().slice(0, 10);
    const phaseLabel =
      currentWeek <= 2 ? 'Foundation Works' :
      currentWeek <= 4 ? 'Structural Columns' :
      currentWeek <= 6 ? 'Ring Beams' :
      currentWeek <= 8 ? 'Slab Works' :
      'Roofing';

    return {
      week: currentWeek,
      label: phaseLabel,
      startDate: fmt(start),
      endDate: fmt(end),
      durationDays,
      components: phaseComps,
    };
  },
}));
