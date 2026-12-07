import type {MouseEvent, ReactNode, RefObject} from 'react';
import {useDragResize, useMaximize, useResizeConstraint} from '../../hooks';
import {Size, WindowKind} from '../../types';
import './PopupWindow.css';

interface PopupWindowProps {
    title: string;
    icon?: string;
    children: ReactNode;
    onClose: () => void;
    onMinimize: () => void;
    onFocus: () => void;
    desktopRef: RefObject<HTMLDivElement>;
    menuItems?: string[];
    /** One entry per sunken status-bar pane. Omit for no status bar. */
    statusText?: ReactNode | ReactNode[];
    initialSize?: Size;
    cascadeOffset?: number;
    zIndex?: number;
    resizable?: boolean;
    /** Open maximized. Ignored for non-resizable windows. */
    startMaximized?: boolean;
    /** Visual style of the client area. See PopupWindow.css "Window kinds". */
    kind?: WindowKind;
    /** Inactive windows get the grey Win95 titlebar. */
    isActive?: boolean;
}

const PopupWindow = ({
    title,
    icon,
    children,
    onClose,
    onMinimize,
    onFocus,
    desktopRef,
    menuItems,
    statusText,
    initialSize = {width: 640, height: 480},
    cascadeOffset = 0,
    zIndex = 100,
    resizable = true,
    startMaximized = false,
    kind = 'document',
    isActive = true
}: PopupWindowProps) => {
    const initialPosition = {x: 100 + cascadeOffset, y: 50 + cascadeOffset};

    const {
        position,
        setPosition,
        size,
        setSize,
        handleDragStart,
        handleResizeStart
    } = useDragResize(desktopRef, initialPosition, initialSize);

    const {isMaximized, toggleMaximize} = useMaximize(
        desktopRef,
        position,
        size,
        setPosition,
        setSize,
        startMaximized && resizable
    );

    useResizeConstraint(desktopRef, size, setPosition, setSize);

    const handleMinimize = (e: MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        onMinimize?.();
    };

    const handleClose = (e: MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        onClose?.();
    };

    const handleWindowMouseDown = () => {
        onFocus?.();
    };

    // Resizable windows always get a status bar so the size grip sits in its
    // corner (as in WordPad) instead of on top of the content.
    const statusSections = statusText === undefined
        ? (resizable && !isMaximized ? [''] : null)
        : Array.isArray(statusText) ? statusText : [statusText];
    const classes = [
        'popup-window',
        'win95-text-ui',
        `kind-${kind}`,
        isActive ? 'active' : 'inactive',
        resizable && !isMaximized ? 'resizable' : '',
        isMaximized ? 'maximized' : ''
    ].filter(Boolean).join(' ');

    return (
        <div
            className={classes}
            style={{
                top: position.y,
                left: position.x,
                width: size.width,
                height: size.height,
                zIndex
            }}
            onMouseDown={handleWindowMouseDown}
        >
            <div className="popup-titlebar"
                 onMouseDown={(e) => handleDragStart(e, isMaximized)}
                 onTouchStart={(e) => handleDragStart(e, isMaximized)}>
                <span className="popup-title">
                    {icon && <span className="popup-title-icon">{icon}</span>}
                    {title}
                </span>
                <div className="popup-controls">
                    <button
                        className="popup-minimize"
                        onClick={handleMinimize}
                        title="Minimize"
                    ></button>
                    {resizable && (
                        <button
                            className={`popup-maximize ${isMaximized ? 'restore' : ''}`}
                            onClick={toggleMaximize}
                            title={isMaximized ? 'Restore' : 'Maximize'}
                        ></button>
                    )}
                    <button
                        className="popup-close"
                        onClick={handleClose}
                        title="Close"
                    ></button>
                </div>
            </div>

            {menuItems && menuItems.length > 0 && (
                <div className="popup-menubar">
                    {menuItems.map((item, index) => (
                        <span key={index} className="popup-menu-item">
                            <span className="menu-underline">{item.charAt(0)}</span>
                            {item.slice(1)}
                        </span>
                    ))}
                </div>
            )}

            <div className="popup-content">{children}</div>

            {statusSections && (
                <div className="popup-statusbar">
                    {statusSections.map((section, i) => (
                        <div key={i} className="popup-status-section">{section}</div>
                    ))}
                </div>
            )}

            {resizable && !isMaximized && (
                <div
                    className="resize-handle"
                    onMouseDown={(e) => handleResizeStart(e, isMaximized)}
                    onTouchStart={(e) => handleResizeStart(e, isMaximized)}
                />
            )}
        </div>
    );
};

export default PopupWindow;
