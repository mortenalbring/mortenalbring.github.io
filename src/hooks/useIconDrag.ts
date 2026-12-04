import {RefObject, useCallback, useEffect, useRef, useState} from 'react';
import {FolderItem, IconPositions} from '../types';
import {buildInitialPositions, getDesktopGrid, getTaskbarHeight, snapToGrid} from '../utils';

interface DragState {
    id: string;
    offsetX: number;
    offsetY: number;
}

export interface IconDragControls {
    handleDragStart: (e: React.MouseEvent | React.TouchEvent, item: FolderItem) => void;
    iconPositions: IconPositions;
}

/*
All of this is just for dragging the icons around...
 */
export function useIconDrag(
    desktopRef: RefObject<HTMLDivElement>,
    desktopItems: FolderItem[]
): IconDragControls {
    const [iconPositions, setIconPositions] = useState<IconPositions>(
        () => buildInitialPositions(desktopItems)
    );
    const [dragging, setDragging] = useState<DragState | null>(null);
    // Until the user drags an icon, keep the auto-arranged layout on resize.
    const userArranged = useRef(false);

    const constrainIconPosition = useCallback((x: number, y: number, desktopRect: DOMRect) => {
        const grid = getDesktopGrid();
        const snapped = snapToGrid(x, y, grid);
        const maxX = desktopRect.width - grid.cellW;
        const maxY = desktopRect.height - getTaskbarHeight() - grid.cellH;
        return {
            x: Math.max(grid.margin, Math.min(snapped.x, snapToGrid(maxX, 0, grid).x)),
            y: Math.max(grid.margin, Math.min(snapped.y, snapToGrid(0, maxY, grid).y)),
        };
    }, []);

    useEffect(() => {
        const handleResize = () => {
            if (!desktopRef.current) return;
            const rect = desktopRef.current.getBoundingClientRect();

            if (!userArranged.current) {
                setIconPositions(buildInitialPositions(desktopItems, rect.height - getTaskbarHeight()));
                return;
            }

            setIconPositions(prev => {
                const constrained = {...prev};
                let changed = false;

                Object.entries(prev).forEach(([id, pos]) => {
                    const newPos = constrainIconPosition(pos.x, pos.y, rect);
                    if (newPos.x !== pos.x || newPos.y !== pos.y) {
                        constrained[id] = newPos;
                        changed = true;
                    }
                });

                return changed ? constrained : prev;
            });
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [desktopRef, constrainIconPosition, desktopItems]);

    useEffect(() => {
        if (!dragging) {
            return;
        }

        const handleMove = (e: MouseEvent | TouchEvent) => {
            if (!desktopRef.current) {
                return;
            }
            const rect = desktopRef.current.getBoundingClientRect();
            let clientX: number, clientY: number;
            if ('touches' in e && e.touches.length > 0) {
                // Block page scroll while dragging an icon on touch devices.
                if (e.cancelable) e.preventDefault();
                clientX = e.touches[0].clientX;
                clientY = e.touches[0].clientY;
            } else if ('clientX' in e) {
                clientX = e.clientX;
                clientY = e.clientY;
            } else {
                return;
            }
            let x = clientX - rect.left - dragging.offsetX;
            let y = clientY - rect.top - dragging.offsetY;
            const constrained = constrainIconPosition(x, y, rect);
            userArranged.current = true;
            setIconPositions(prev => ({...prev, [dragging.id]: constrained}));
        };

        const handleUp = () => setDragging(null);

        window.addEventListener('mousemove', handleMove);
        window.addEventListener('mouseup', handleUp);
        window.addEventListener('touchmove', handleMove, {passive: false});
        window.addEventListener('touchend', handleUp);

        return () => {
            window.removeEventListener('mousemove', handleMove);
            window.removeEventListener('mouseup', handleUp);
            window.removeEventListener('touchmove', handleMove);
            window.removeEventListener('touchend', handleUp);
        };
    }, [dragging, desktopRef, constrainIconPosition]);

    const handleDragStart = useCallback((e: React.MouseEvent | React.TouchEvent, item: FolderItem) => {
        if (!desktopRef.current) {
            return;
        }
        const rect = desktopRef.current.getBoundingClientRect();
        const pos = iconPositions[item.id] ?? {x: 10, y: 10};
        let clientX: number, clientY: number;
        if ('touches' in e && e.touches.length > 0) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else if ('clientX' in e) {
            clientX = e.clientX;
            clientY = e.clientY;
        } else {
            return;
        }
        setDragging({
            id: item.id,
            offsetX: clientX - rect.left - pos.x,
            offsetY: clientY - rect.top - pos.y
        });
    }, [desktopRef, iconPositions]);

    return {
        iconPositions,
        handleDragStart
    };
}
