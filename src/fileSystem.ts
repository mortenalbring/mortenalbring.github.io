import rawFileSystem from './fileSystem.json';
import type {FileSystem, FolderItem, LocalizedString, PopupConfig, Size, WindowKind} from './types';
import {blogFolderItems} from './popups/blog/blogPosts';

/**
 * The desktop filesystem: `fileSystem.json` plus generated folder contents.
 * Folders whose children are produced in code (e.g. one file per blog post)
 * are filled in here so the JSON stays hand-editable.
 */
const generatedChildren: Record<string, FolderItem[]> = {
    blog: blogFolderItems,
};

function inject(items: FolderItem[]): FolderItem[] {
    return items.map(item => {
        const generated = generatedChildren[item.id];
        const children = item.children ? inject(item.children) : undefined;
        if (generated) {
            return {...item, children: [...(children ?? []), ...generated]};
        }
        return children ? {...item, children} : item;
    });
}

const base = rawFileSystem as unknown as FileSystem;

export const fileSystem: FileSystem = {
    ...base,
    desktopItems: inject(base.desktopItems),
};

export const {desktopItems, popupConfig} = fileSystem;

/** Depth-first search for the first item that opens the given popup. */
export function findItemForPopup(popupId: string, items: FolderItem[] = desktopItems): FolderItem | undefined {
    for (const item of items) {
        if (item.popup === popupId) return item;
        if (item.children) {
            const found = findItemForPopup(popupId, item.children);
            if (found) return found;
        }
    }
    return undefined;
}

export function isKnownPopup(popupId: string): boolean {
    return Boolean(popupConfig[popupId] || findItemForPopup(popupId));
}

const DEFAULT_MENUS: Record<WindowKind, LocalizedString[]> = {
    document: [
        {en: 'File', no: 'Fil'},
        {en: 'Edit', no: 'Rediger'},
        {en: 'Search', no: 'Søk'},
        {en: 'Help', no: 'Hjelp'},
    ],
    dialog: [],
    app: [],
    folder: [],
};

export interface ResolvedPopupMeta {
    title: LocalizedString;
    icon: string;
    kind: WindowKind;
    menu: LocalizedString[];
    status?: LocalizedString;
    initialSize?: Size;
    resizable?: boolean;
    maximized: boolean;
}

/**
 * Everything needed to draw a popup's window chrome. `popupConfig` entries
 * win; otherwise the name/icon of the desktop/folder item that opens it is used.
 */
export function resolvePopupMeta(popupId: string): ResolvedPopupMeta {
    const cfg: PopupConfig = popupConfig[popupId] ?? {};
    const item = findItemForPopup(popupId);
    const kind = cfg.kind ?? 'document';
    return {
        title: cfg.title ?? item?.name ?? popupId,
        icon: cfg.icon ?? item?.icon ?? '📄',
        kind,
        menu: cfg.menu ?? DEFAULT_MENUS[kind],
        status: cfg.status,
        initialSize: cfg.initialSize ?? item?.initialSize,
        resizable: cfg.resizable ?? item?.resizable,
        maximized: cfg.maximized ?? false,
    };
}
