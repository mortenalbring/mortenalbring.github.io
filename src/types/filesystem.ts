import {Size} from './desktop';
import type {WindowKind} from './windows';

/**
 * A string that may be provided either as a plain value (same in every
 * language) or as a partial language map. Mirrors `Localizable<string>` from
 * src/i18n/Localized — duplicated here so the types layer doesn't depend on
 * the i18n module.
 */
export type LocalizedString = string | { en?: string; no?: string };

/**
 * Represents a file or folder item in the desktop filesystem.
 * Can be nested recursively via the children property.
 */
export interface FolderItem {
    children?: FolderItem[];
    icon: string;
    id: string;
    link?: string;
    /** Display name. Use a `{ en, no }` map to localize. */
    name: LocalizedString;
    popup?: string;
    position?: { x: number; y: number };
    initialSize?: Size;
    resizable?: boolean;
}

/**
 * Optional per-popup overrides for a window's appearance and behavior.
 * Anything omitted falls back to the desktop/folder item that opens the popup
 * (its name and icon) and to the defaults for the window `kind`.
 * Title, menu items and status text accept `{ en, no }` maps for translation.
 */
export interface PopupConfig {
    icon?: string;
    menu?: LocalizedString[];
    status?: LocalizedString;
    title?: LocalizedString;
    initialSize?: Size;
    resizable?: boolean;
    /** Open maximized (e.g. long articles). The user can still restore it. */
    maximized?: boolean;
    kind?: WindowKind;
}

/**
 * The complete filesystem structure (fileSystem.json plus generated folders).
 */
export interface FileSystem {
    desktopItems: FolderItem[];
    popupConfig: Record<string, PopupConfig>;
}
