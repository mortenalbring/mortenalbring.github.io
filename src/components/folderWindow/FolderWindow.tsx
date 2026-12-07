import React from 'react';
import {useTranslation} from 'react-i18next';
import PopupWindow from '../popupWindow/PopupWindow';
import DesktopIcon from '../desktopIcon/DesktopIcon';
import {FolderItem, OpenAction, Size} from '../../types';
import {pickLocalized, useAppLanguage} from '../../i18n/Localized';
import './FolderWindow.css';

interface FolderWindowProps {
    folder: FolderItem;
    onClose: () => void;
    onMinimize: () => void;
    onFocus: () => void;
    onOpenPopup: (id: string, initialSize?: Size, resizable?: boolean) => void;
    desktopRef: React.RefObject<HTMLDivElement>;
    zIndex: number;
    isActive?: boolean;
}

/**
 * Explorer-style folder window. Unlike real Win95 (which opened a new window
 * per folder), sub-folders open in place; the address dropdown and Up button
 * walk back up the path.
 */
const FolderWindow = ({
    folder,
    onClose,
    onMinimize,
    onFocus,
    onOpenPopup,
    desktopRef,
    zIndex,
    isActive = true
}: FolderWindowProps) => {
    const {t} = useTranslation();
    const language = useAppLanguage();
    const [path, setPath] = React.useState<FolderItem[]>([folder]);
    const [selectedId, setSelectedId] = React.useState<string | null>(null);

    const currentFolder = path[path.length - 1];
    const canGoUp = path.length > 1;
    const nameOf = (f: FolderItem) => pickLocalized(f.name, language) ?? f.id;

    const goToDepth = (depth: number) => {
        setPath(path.slice(0, depth + 1));
        setSelectedId(null);
    };

    const handleItemOpen = (action: OpenAction) => {
        if (action.type === 'folder') {
            setPath([...path, action.item]);
            setSelectedId(null);
        } else {
            onOpenPopup(action.id, action.initialSize, action.resizable);
        }
    };

    const childCount = currentFolder.children?.length ?? 0;
    const menuItems = [
        t('folderWindow.menu.file'),
        t('folderWindow.menu.edit'),
        t('folderWindow.menu.view'),
        t('folderWindow.menu.help')
    ];
    const status = selectedId
        ? t('folderWindow.selected', {count: 1})
        : t('folderWindow.objects', {count: childCount});

    return (
        <PopupWindow
            title={nameOf(currentFolder)}
            icon={currentFolder.icon || '📁'}
            kind="folder"
            isActive={isActive}
            onClose={onClose}
            onMinimize={onMinimize}
            onFocus={onFocus}
            desktopRef={desktopRef}
            menuItems={menuItems}
            statusText={[status, '']}
            initialSize={{width: 640, height: 460}}
            zIndex={zIndex}
        >
            <div className="folder-toolbar">
                <label className="folder-address">
                    <span className="folder-address-icon" aria-hidden>{currentFolder.icon || '📁'}</span>
                    <select
                        aria-label={t('folderWindow.address')}
                        value={path.length - 1}
                        onChange={e => goToDepth(Number(e.target.value))}
                    >
                        {path.map((f, depth) => (
                            <option key={depth} value={depth}>
                                {'\u00a0\u00a0'.repeat(depth)}{nameOf(f)}
                            </option>
                        ))}
                    </select>
                </label>
                <button
                    className="folder-toolbar-btn folder-up-btn"
                    onClick={() => goToDepth(path.length - 2)}
                    disabled={!canGoUp}
                    title={t('folderWindow.up')}
                    aria-label={t('folderWindow.up')}
                />
            </div>

            <div className="folder-contents" onClick={() => setSelectedId(null)}>
                {currentFolder.children?.map((item: FolderItem) => (
                    <DesktopIcon
                        key={item.id}
                        item={item}
                        selected={selectedId === item.id}
                        onSelect={setSelectedId}
                        onOpen={handleItemOpen}
                        onDragStart={() => {}}
                        style={{}}
                    />
                ))}
                {childCount === 0 && (
                    <div className="folder-empty">{t('folderWindow.empty')}</div>
                )}
            </div>
        </PopupWindow>
    );
};

export default FolderWindow;
