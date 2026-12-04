import React, {FC, useEffect, useRef, useState} from 'react';
import PopupWindow from '../popupWindow/PopupWindow';
import FolderWindow from '../folderWindow/FolderWindow';
import DesktopIcon from '../desktopIcon/DesktopIcon';
import PopupContent from '../PopupContent';
import Taskbar from '../taskbar/Taskbar';
import {desktopItems, resolvePopupMeta} from '../../fileSystem';
import {useIconDrag, useWindowManager} from '../../hooks';
import {pickLocalized, useAppLanguage} from '../../i18n/Localized';
import './Desktop.css';

const Desktop: FC = () => {
    const desktopRef = useRef<HTMLDivElement>(null);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [isShuttingDown, setIsShuttingDown] = useState(false);
    const language = useAppLanguage();

    const handleShutdown = () => {
        setIsShuttingDown(true);
    };

    const {
        openPopups,
        openFolders,
        topZ,
        allWindows,
        openPopup,
        closePopup,
        minimizePopup,
        closeFolder,
        minimizeFolder,
        bringToFront,
        handleTaskbarClick,
        handleItemOpen
    } = useWindowManager();

    const {iconPositions, handleDragStart} = useIconDrag(desktopRef, desktopItems);

    useEffect(() => {
        const welcomeShown = localStorage.getItem('welcomeShown');
        if (!welcomeShown) {
            const timer = setTimeout(() => {
                openPopup('welcome');
                // Persist immediately so the welcome popup only shows once,
                // regardless of how the user dismisses it (× button, Esc, etc.).
                // The "Show on startup" checkbox in WelcomeContent can clear this
                // flag if the user wants it back.
                localStorage.setItem('welcomeShown', 'true');
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [openPopup]);


    const clearSelection = () => setSelectedId(null);

    return (
        <div className="monitor">
            {isShuttingDown && <div className="shutdown-overlay"/>}
            <div
                className={`desktop ${isShuttingDown ? 'crt-off' : ''}`}
                ref={desktopRef}
                onClick={clearSelection}
            >

                <div className="desktop-icons-area">
                    {desktopItems.map(item => (
                        <DesktopIcon
                            key={item.id}
                            item={item}
                            selected={selectedId === item.id}
                            style={{
                                position: 'absolute',
                                left: iconPositions[item.id]?.x ?? 10,
                                top: iconPositions[item.id]?.y ?? 10,
                                zIndex: 1
                            }}
                            onSelect={setSelectedId}
                            onOpen={handleItemOpen}
                            onDragStart={handleDragStart}
                        />
                    ))}

                    {openPopups.map((popup, index) => {
                        if (popup.minimized) return null;

                        const meta = resolvePopupMeta(popup.id);
                        const initialSize = popup.initialSize ?? meta.initialSize;
                        const isResizable = popup.resizable ?? meta.resizable ?? true;
                        const cascadeOffset = Math.min(index, 10) * 20;
                        // Resolve localizable strings against the active language.
                        const resolvedTitle = pickLocalized(meta.title, language) ?? popup.id;
                        const resolvedMenu: string[] = meta.menu
                            .map(m => pickLocalized(m, language) ?? '')
                            .filter(Boolean);
                        const resolvedStatus = pickLocalized(meta.status, language) || undefined;
                        return (
                            <PopupWindow
                                key={popup.id}
                                title={resolvedTitle}
                                icon={meta.icon}
                                kind={meta.kind}
                                isActive={popup.zIndex === topZ}
                                menuItems={resolvedMenu}
                                statusText={resolvedStatus}
                                initialSize={initialSize}
                                resizable={isResizable}
                                startMaximized={meta.maximized}
                                cascadeOffset={cascadeOffset}
                                zIndex={popup.zIndex}
                                onClose={() => closePopup(popup.id)}
                                onMinimize={() => minimizePopup(popup.id)}
                                onFocus={() => bringToFront('popup', popup.id)}
                                desktopRef={desktopRef}
                            >
                                <PopupContent popupId={popup.id} onClose={() => closePopup(popup.id)}/>
                            </PopupWindow>
                        );
                    })}

                    {openFolders.map(folder => {
                        if (folder.minimized) return null;
                        return (
                            <FolderWindow
                                key={folder.id}
                                folder={folder}
                                zIndex={folder.zIndex}
                                isActive={folder.zIndex === topZ}
                                onClose={() => closeFolder(folder.id)}
                                onMinimize={() => minimizeFolder(folder.id)}
                                onFocus={() => bringToFront('folder', folder.id)}
                                onOpenPopup={openPopup}
                                desktopRef={desktopRef}
                            />
                        );
                    })}
                </div>{/* desktop-icons-area */}

                <Taskbar
                    windows={allWindows}
                    topZ={topZ}
                    onWindowClick={handleTaskbarClick}
                    onShutdown={handleShutdown}
                />

            </div>{/* desktop */}
        </div>
    );
};

export default Desktop;
