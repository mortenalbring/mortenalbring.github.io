import {FolderItem, IconPositions} from '../types';

export interface DesktopGrid {
    /** Width/height of one icon cell. Icons snap to this grid. */
    cellW: number;
    cellH: number;
    /** Gap between the desktop edge and the first cell. */
    margin: number;
}

const COMPACT_QUERY = '(max-width: 600px), (max-height: 600px)';

/** Grid matching the icon/label sizes in Desktop.css (smaller on compact screens). */
export function getDesktopGrid(): DesktopGrid {
    const compact = typeof window !== 'undefined' && window.matchMedia?.(COMPACT_QUERY).matches;
    return compact
        ? {cellW: 90, cellH: 88, margin: 4}
        : {cellW: 108, cellH: 100, margin: 8};
}

/** Taskbar height, read from the `--win95-taskbar-height` CSS variable. */
export function getTaskbarHeight(): number {
    if (typeof window === 'undefined') return 44;
    const raw = getComputedStyle(document.documentElement).getPropertyValue('--win95-taskbar-height');
    return parseFloat(raw) || 44;
}

/** Snap a point to the nearest grid cell origin. */
export function snapToGrid(x: number, y: number, grid: DesktopGrid = getDesktopGrid()) {
    return {
        x: grid.margin + Math.round((x - grid.margin) / grid.cellW) * grid.cellW,
        y: grid.margin + Math.round((y - grid.margin) / grid.cellH) * grid.cellH,
    };
}

/**
 * Lays icons out top-to-bottom, then left-to-right, like Win95's
 * "Arrange Icons". An explicit `position` in fileSystem.json still wins.
 */
export function buildInitialPositions(
    desktopItems: FolderItem[],
    availableHeight: number = typeof window !== 'undefined' ? window.innerHeight - getTaskbarHeight() : 600
): IconPositions {
    const grid = getDesktopGrid();
    const rows = Math.max(1, Math.floor((availableHeight - grid.margin) / grid.cellH));
    const positions: IconPositions = {};
    desktopItems.forEach((item, i) => {
        positions[item.id] = item.position ?? {
            x: grid.margin + Math.floor(i / rows) * grid.cellW,
            y: grid.margin + (i % rows) * grid.cellH,
        };
    });
    return positions;
}
