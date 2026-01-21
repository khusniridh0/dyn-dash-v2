import React, { useRef, useState } from 'react';
import { useCanvasStore } from '../../store/canvasStore';
import { clsx } from 'clsx';
import { Trash2, Copy } from 'lucide-react';

export const Canvas: React.FC = () => {
    const containerRef = useRef<HTMLDivElement>(null);
    const { zoom, pan, setZoom, setPan, activeTool, elements, updateElement, selectElement, selectedIds, reparentElement, saveState, deleteElement, duplicateElement } = useCanvasStore();

    const [isPanning, setIsPanning] = useState(false);
    const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
    const [dragInfo, setDragInfo] = useState<{ id: string, startX: number, startY: number, origX: number, origY: number } | null>(null);
    const [resizeInfo, setResizeInfo] = useState<{ id: string, handle: string, startX: number, startY: number, origX: number, origY: number, origW: number, origH: number } | null>(null);
    const [hasStartDragSaved, setHasStartDragSaved] = useState(false);
    const [selectionBox, setSelectionBox] = useState<{ startX: number, startY: number, currentX: number, currentY: number } | null>(null);
    const imageUploadRef = useRef<HTMLInputElement>(null);
    const [uploadingImageId, setUploadingImageId] = useState<string | null>(null);
    const [editingTextId, setEditingTextId] = useState<string | null>(null);
    const [editingTextValue, setEditingTextValue] = useState('');

    // Helper: Get canvas coordinates from screen event
    const getCanvasPoint = (clientX: number, clientY: number) => {
        if (!containerRef.current) return { x: 0, y: 0 };
        const rect = containerRef.current.getBoundingClientRect();
        return {
            x: (clientX - rect.left - pan.x) / zoom,
            y: (clientY - rect.top - pan.y) / zoom
        };
    };

    // --- Handlers ---

    const handleWheel = (e: React.WheelEvent) => {
        e.preventDefault();
        if (e.ctrlKey || e.metaKey) {
            // Zoom
            const zoomSpeed = 0.001;
            const newZoom = Math.min(Math.max(0.1, zoom - e.deltaY * zoomSpeed), 5);
            setZoom(newZoom);
        } else {
            // Pan
            setPan({ x: pan.x - e.deltaX, y: pan.y - e.deltaY });
        }
    };

    const handleResizeStart = (e: React.MouseEvent, id: string, handle: string) => {
        e.stopPropagation();
        const element = elements.find(el => el.id === id);
        if (!element) return;

        setResizeInfo({
            id,
            handle,
            startX: e.clientX,
            startY: e.clientY,
            origX: element.x,
            origY: element.y,
            origW: element.width,
            origH: element.height
        });
        setHasStartDragSaved(false);
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        // 1. Pan Tool or Middle Click -> Start Panning
        if (e.button === 1 || activeTool === 'pan') {
            setIsPanning(true);
            setLastMousePos({ x: e.clientX, y: e.clientY });
            e.preventDefault();
            return;
        }

        // 2. Creation Tools -> Create Element
        if (['rectangle', 'text', 'image', 'chart', 'table', 'frame', 'line', 'circle', 'polygon'].includes(activeTool)) {
            const { x, y } = getCanvasPoint(e.clientX, e.clientY);
            const id = crypto.randomUUID();

            let newElement: any = {
                id,
                x: x - 50,
                y: y - 50,
                width: 100,
                height: 100,
                type: activeTool,
                fill: activeTool === 'rectangle' ? '#e5e7eb' : 'transparent',
            };

            if (activeTool === 'text') {
                newElement = { ...newElement, width: 200, height: 40, content: 'Double click to edit', fill: 'transparent' };
            } else if (activeTool === 'chart' || activeTool === 'table') {
                newElement = { ...newElement, width: 300, height: 200, fill: '#ffffff' };
            } else if (activeTool === 'frame') {
                newElement = { ...newElement, width: 400, height: 300, fill: '#ffffff', layout: 'manual' };
            } else if (activeTool === 'line') {
                newElement = { ...newElement, width: 150, height: 2, fill: '#374151' };
            } else if (activeTool === 'circle') {
                newElement = { ...newElement, width: 100, height: 100, fill: '#e5e7eb' };
            } else if (activeTool === 'polygon') {
                newElement = { ...newElement, width: 100, height: 100, fill: '#e5e7eb' };
            } else if (activeTool === 'image') {
                newElement = { ...newElement, width: 200, height: 150, fill: '#f3f4f6' };
            }

            useCanvasStore.getState().addElement(newElement);
            useCanvasStore.getState().setActiveTool('select');
            useCanvasStore.getState().selectElement(id);

            // Immediately start dragging new element? Optional.
            return;
        }

        // 3. Select Tool (Empty Space) -> Deselect & Start Area Selection
        if (activeTool === 'select') {
            selectElement(null);
            // Start Selection Box (only if left click)
            if (e.button === 0) {
                const { x, y } = getCanvasPoint(e.clientX, e.clientY);
                setSelectionBox({ startX: x, startY: y, currentX: x, currentY: y });
            }
        }
    };

    const handleElementMouseDown = (e: React.MouseEvent, id: string, elX: number, elY: number) => {
        if (activeTool === 'select') {
            e.stopPropagation();

            let targetId = id;
            let targetX = elX;
            let targetY = elY;

            // Smart Selection: Select Root Parent unless Cmd/Ctrl is pressed (Deep Select)
            if (!e.metaKey && !e.ctrlKey) {
                let current = elements.find(el => el.id === id);
                let depth = 0;
                while (current && current.parentId && depth < 100) {
                    depth++;
                    const parent = elements.find(p => p.id === current?.parentId);
                    if (parent && parent.id !== current.id) {
                        current = parent;
                    } else {
                        break;
                    }
                }
                if (current) {
                    targetId = current.id;
                    targetX = current.x;
                    targetY = current.y;
                }
            }

            selectElement(targetId, e.shiftKey);

            // Start Dragging
            setDragInfo({
                id: targetId,
                startX: e.clientX,
                startY: e.clientY,
                origX: targetX,
                origY: targetY
            });
            setHasStartDragSaved(false);
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        // Resizing
        if (resizeInfo) {
            if (!hasStartDragSaved) {
                saveState();
                setHasStartDragSaved(true);
            }

            const dx = (e.clientX - resizeInfo.startX) / zoom;
            const dy = (e.clientY - resizeInfo.startY) / zoom;
            const { handle, origX, origY, origW, origH } = resizeInfo;

            let newX = origX;
            let newY = origY;
            let newW = origW;
            let newH = origH;

            if (handle.includes('e')) newW = Math.max(10, origW + dx);
            if (handle.includes('s')) newH = Math.max(10, origH + dy);
            if (handle.includes('w')) {
                newW = Math.max(10, origW - dx);
                newX = origX + (origW - newW);
            }
            if (handle.includes('n')) {
                newH = Math.max(10, origH - dy);
                newY = origY + (origH - newH);
            }

            updateElement(resizeInfo.id, { x: newX, y: newY, width: newW, height: newH });
            return;
        }

        // Panning
        if (isPanning) {
            const dx = e.clientX - lastMousePos.x;
            const dy = e.clientY - lastMousePos.y;
            setPan({ x: pan.x + dx, y: pan.y + dy });
            setLastMousePos({ x: e.clientX, y: e.clientY });
            return;
        }

        // Dragging Element
        if (dragInfo) {
            // Check parent constraints check?
            // User requested: "kalo digroup seharusnya gak bisa keluar area group"
            // If the element has a parentId, we should check its new position relative to parent dims.
            // But we don't have parent dims easily here without lookup.
            // Simple constraint: don't let x/y < 0 or > parentWidth/height?
            // Let's implement basics first.
            if (!hasStartDragSaved) {
                saveState();
                setHasStartDragSaved(true);
            }

            const dx = (e.clientX - dragInfo.startX) / zoom;
            const dy = (e.clientY - dragInfo.startY) / zoom;

            updateElement(dragInfo.id, {
                x: dragInfo.origX + dx,
                y: dragInfo.origY + dy
            });
        }

        // Selection Box Update
        if (selectionBox) {
            const { x, y } = getCanvasPoint(e.clientX, e.clientY);
            setSelectionBox({ ...selectionBox, currentX: x, currentY: y });
        }
    };

    const handleMouseUp = () => {
        if (dragInfo) {
            // Drag-to-Reparent Logic
            const element = elements.find(el => el.id === dragInfo.id);
            if (element) {
                // Calculate absolute center of the dragged element
                // Note: element.x/y in store are relative to parent if parentId exists.
                // We need absolute coordinates to check intersection against other absolute frames.
                // But `updateElement` during drag updates the *store* value. 
                // If it has a parent, `updateElement` sets relative pos.
                // WE need visual absolute bounds.

                let absX = element.x;
                let absY = element.y;
                let currentP = elements.find(p => p.id === element.parentId);
                while (currentP) {
                    absX += currentP.x;
                    absY += currentP.y;
                    currentP = elements.find(p => p.id === currentP!.parentId);
                }

                const centerX = absX + element.width / 2;
                const centerY = absY + element.height / 2;

                // Find valid new parent
                // Iterate reverse to find top-most match
                const potentialParent = elements.slice().reverse().find(parent => {
                    if (parent.id === element.id) return false; // Not self
                    if (parent.type !== 'group' && parent.type !== 'frame') return false; // Must be container

                    // Check bounds (recurse to get parent absolute pos)
                    let pAbsX = parent.x;
                    let pAbsY = parent.y;
                    let pP = elements.find(p => p.id === parent.parentId);
                    while (pP) {
                        pAbsX += pP.x;
                        pAbsY += pP.y;
                        pP = elements.find(p => p.id === pP!.parentId);
                    }

                    return (
                        centerX >= pAbsX &&
                        centerX <= pAbsX + parent.width &&
                        centerY >= pAbsY &&
                        centerY <= pAbsY + parent.height
                    );
                });

                // Reparent if different
                // Note: reparentElement handles the math of converting coords
                reparentElement(element.id, potentialParent?.id);
            }
        }

        if (selectionBox) {
            // Finalize Selection
            const x1 = Math.min(selectionBox.startX, selectionBox.currentX);
            const y1 = Math.min(selectionBox.startY, selectionBox.currentY);
            const x2 = Math.max(selectionBox.startX, selectionBox.currentX);
            const y2 = Math.max(selectionBox.startY, selectionBox.currentY);

            // Check intersection (Top level only?)
            // If user wants to select nested, we need recursive check.
            // But usually area select picks top-level parents on canvas.
            // Let's iterate `elements` (flattened view in store).
            // Filter `!element.locked` and `element.visible !== false`.

            const selected = elements.filter(el => {
                if (el.visible === false || el.locked) return false;

                // If it has a parent, usually we don't select it via marquee unless we are "inside" that group?
                // Figma: Cmd-click to select deep. Marquee selects top-level OR deep if parent selected?
                // Simple implementation: Select Top-Level items (no parentId) only.
                if (el.parentId) return false;

                // Intersection check
                // Element is x,y,width,height
                return (
                    el.x < x2 &&
                    el.x + el.width > x1 &&
                    el.y < y2 &&
                    el.y + el.height > y1
                );
            });

            selected.forEach(el => selectElement(el.id, true));

            setSelectionBox(null);
        }

        setIsPanning(false);
        setDragInfo(null);
        setResizeInfo(null);
    };

    const handleMouseLeave = () => {
        setIsPanning(false);
        setDragInfo(null);
        setResizeInfo(null);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const type = e.dataTransfer.getData('type') as any; // 'rectangle' | 'text' | ...

        if (!type || !['rectangle', 'text', 'image', 'chart', 'table', 'frame'].includes(type)) return;

        const { x, y } = getCanvasPoint(e.clientX, e.clientY);
        const id = crypto.randomUUID();

        let newElement: any = {
            id,
            x: x - 50,
            y: y - 50,
            width: 100,
            height: 100,
            type,
            fill: type === 'rectangle' ? '#e5e7eb' : 'transparent',
        };

        if (type === 'text') {
            newElement = { ...newElement, width: 200, height: 40, content: 'Double click to edit', fill: 'transparent' };
        } else if (type === 'chart' || type === 'table') {
            newElement = { ...newElement, width: 300, height: 200, fill: '#ffffff' };
        } else if (type === 'frame') {
            newElement = { ...newElement, width: 400, height: 300, fill: '#ffffff', layout: 'manual' };
        }

        useCanvasStore.getState().addElement(newElement);
        useCanvasStore.getState().selectElement(id);
    };

    return (
        <div
            ref={containerRef}
            className={clsx(
                "w-full h-full relative overflow-hidden bg-[#f5f5f5]",
                (activeTool === 'pan' || isPanning) ? "cursor-grab active:cursor-grabbing" : "cursor-default",
                activeTool === 'text' && "cursor-text",
                (activeTool === 'rectangle' || activeTool === 'chart' || activeTool === 'table' || activeTool === 'frame' || activeTool === 'line' || activeTool === 'circle' || activeTool === 'polygon') && "cursor-crosshair"
            )}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
        >
            {/* Background Grid Pattern */}
            <div
                onMouseDown={() => selectElement(null)}
                className="absolute inset-0 pointer-events-none opacity-10"
                style={{
                    backgroundImage: 'radial-gradient(circle, #000000 1px, transparent 1px)',
                    backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
                    backgroundPosition: `${pan.x}px ${pan.y}px`
                }}
            />

            {/* Transformable Layer */}
            <div
                className="absolute w-full h-full origin-top-left"
                style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                }}
            >
                {elements.filter(el => !el.parentId).map((el) => {
                    const isSelected = selectedIds.includes(el.id);

                    const renderElement = (element: any, isChild = false) => {
                        if (element.visible === false) return null;

                        const isElSelected = selectedIds.includes(element.id);
                        const isLocked = element.locked;

                        // Recursive Group/Frame Rendering
                        if (element.type === 'group' || element.type === 'frame') {
                            const children = elements.filter(c => c.parentId === element.id);

                            const isGrid = element.layout === 'grid';
                            // const isFlex = element.layout === 'horizontal' || element.layout === 'vertical';

                            const style: React.CSSProperties = {
                                left: isChild ? undefined : element.x, // If absolute
                                top: isChild ? undefined : element.y,
                                position: isChild ? 'relative' : 'absolute',
                                width: element.width,
                                height: element.height,
                                backgroundColor: element.fill || 'transparent',

                                display: element.layout === 'manual' ? 'block' : (isGrid ? 'grid' : 'flex'),

                                // Flex Props
                                flexDirection: element.layout === 'vertical' ? 'column' : 'row',
                                flexWrap: element.wrap ? 'wrap' : 'nowrap',
                                alignItems: element.align || 'flex-start',
                                justifyContent: element.justify || 'flex-start',

                                // Grid Props
                                gridTemplateColumns: isGrid ? `repeat(${element.gridColumns || 2}, 1fr)` : undefined,
                                gridTemplateRows: isGrid && element.gridRows ? `repeat(${element.gridRows}, 1fr)` : undefined,

                                gap: element.gap,
                                padding: element.padding,
                                overflow: element.overflow || 'visible',
                                transform: element.rotation ? `rotate(${element.rotation}deg)` : undefined,
                            };

                            return (
                                <div
                                    key={element.id}
                                    onMouseDown={(e) => handleElementMouseDown(e, element.id, element.x, element.y)}
                                    onDoubleClick={(e) => {
                                        e.stopPropagation();
                                        selectElement(element.id);
                                    }}
                                    className={clsx(
                                        "shadow-sm select-none",
                                        isElSelected ? "ring-2 ring-blue-500 ring-offset-1 z-10" : "hover:ring-blue-300",
                                        element.type === 'group' && "ring-1 ring-dashed ring-gray-300", // Dashed only for groups
                                        !isChild && "absolute",
                                        isLocked && "pointer-events-none"
                                    )}
                                    style={style}
                                >
                                    {/* Label for frame if selected? Optional */}
                                    {element.type === 'frame' && <span className="absolute -top-5 left-0 text-[10px] text-gray-500 opacity-50">{element.id.slice(0, 4)}</span>}

                                    {children.map(child => {
                                        // Layout Logic for Children
                                        const isVertical = element.layout === 'vertical';
                                        const isHorizontal = element.layout === 'horizontal';
                                        const isParentStretch = element.align === 'stretch';

                                        // Calculate Width/Height based on Flex rules
                                        let width: string | number = child.width;
                                        let height: string | number = child.height;

                                        // 1. Flex Grow (Main Axis) - Overrides fixed size with 'auto' to allow growth
                                        if (child.flexGrow && child.flexGrow > 0) {
                                            if (isHorizontal) width = 'auto';
                                            if (isVertical) height = 'auto';
                                        }

                                        // 2. Stretch (Cross Axis) - Overrides fixed size with '100%'
                                        if (isParentStretch) {
                                            if (isVertical) width = '100%';
                                            if (isHorizontal) height = '100%';
                                        }

                                        return (
                                            <div key={child.id} style={{
                                                position: element.layout === 'manual' ? 'absolute' : 'relative',
                                                left: element.layout === 'manual' ? child.x : undefined,
                                                top: element.layout === 'manual' ? child.y : undefined,
                                                width: width,
                                                height: height,
                                                flexGrow: child.flexGrow || 0,
                                                minWidth: 0,
                                            }}>
                                                {renderElement(child, true)}
                                            </div>
                                        );
                                    })}

                                    {/* Action Buttons (Clone/Delete) */}
                                    {isElSelected && !isLocked && (
                                        <div className="absolute -top-9 right-0 flex gap-1 bg-white p-1 rounded-md shadow-sm border border-gray-200 pointer-events-auto z-[60]"
                                            onMouseDown={(e) => e.stopPropagation()} // Prevent drag start on buttons
                                        >
                                            <button
                                                onClick={(e) => { e.stopPropagation(); duplicateElement(element.id); }}
                                                className="p-1 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                                                title="Duplicate"
                                            >
                                                <Copy size={14} />
                                            </button>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); deleteElement(element.id); }}
                                                className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded"
                                                title="Delete"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    )}

                                    {/* Resize Handles (Only for top-level selected or direct selected if we supported nested selection, but sticking to simple) */}
                                    {isElSelected && !isLocked && (
                                        <>
                                            {['nw', 'ne', 'sw', 'se'].map((handle) => (
                                                <div
                                                    key={handle}
                                                    onMouseDown={(e) => handleResizeStart(e, element.id, handle)}
                                                    className={clsx(
                                                        "absolute w-3 h-3 bg-white border border-blue-500 rounded-full z-50",
                                                        handle === 'nw' && "-top-1.5 -left-1.5 cursor-nw-resize",
                                                        handle === 'ne' && "-top-1.5 -right-1.5 cursor-ne-resize",
                                                        handle === 'sw' && "-bottom-1.5 -left-1.5 cursor-sw-resize",
                                                        handle === 'se' && "-bottom-1.5 -right-1.5 cursor-se-resize"
                                                    )}
                                                />
                                            ))}
                                        </>
                                    )}
                                </div>
                            );
                        }

                        return (
                            <div
                                key={element.id}
                                onMouseDown={(e) => handleElementMouseDown(e, element.id, element.x, element.y)}
                                onDoubleClick={(e) => {
                                    e.stopPropagation();
                                    // Special handling for different element types
                                    if (element.type === 'image') {
                                        setUploadingImageId(element.id);
                                        imageUploadRef.current?.click();
                                    } else if (element.type === 'text') {
                                        setEditingTextId(element.id);
                                        setEditingTextValue(element.content || '');
                                    } else {
                                        selectElement(element.id);
                                    }
                                }}
                                className={clsx(
                                    "shadow-sm group select-none flex items-center justify-center",
                                    isChild ? "w-full h-full" : "absolute", // children fill container wrapper
                                    isElSelected ? "ring-2 ring-blue-500 z-10" : "hover:ring-1 hover:ring-blue-300",
                                    isLocked && "pointer-events-none"
                                )}
                                style={{
                                    left: isChild ? undefined : element.x,
                                    top: isChild ? undefined : element.y,
                                    width: isChild ? '100%' : element.width,
                                    height: isChild ? '100%' : element.height,
                                    backgroundColor: element.fill || 'transparent',
                                }}
                            >
                                {element.type === 'text' ? (
                                    editingTextId === element.id ? (
                                        <input
                                            type="text"
                                            value={editingTextValue}
                                            onChange={(e) => setEditingTextValue(e.target.value)}
                                            onBlur={() => {
                                                updateElement(element.id, { content: editingTextValue });
                                                setEditingTextId(null);
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    updateElement(element.id, { content: editingTextValue });
                                                    setEditingTextId(null);
                                                } else if (e.key === 'Escape') {
                                                    setEditingTextId(null);
                                                }
                                            }}
                                            autoFocus
                                            className="w-full h-full text-center bg-transparent outline-none text-gray-800 font-sans text-base"
                                        />
                                    ) : (
                                        <span className="pointer-events-none whitespace-nowrap text-gray-800 font-sans text-base">{element.content}</span>
                                    )
                                ) : null}
                                {element.type === 'chart' && (
                                    <div className="w-full h-full p-4 flex flex-col pointer-events-none">
                                        <div className="flex-1 flex items-end justify-between gap-2 px-2">
                                            {(element.data?.values || [60, 80, 40, 70, 50]).map((v: number, i: number) => (
                                                <div key={i} className="w-full bg-blue-500 rounded-t-sm" style={{ height: `${v}%` }} />
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {element.type === 'table' && (
                                    <div className="w-full h-full pointer-events-none overflow-hidden bg-white border border-gray-100 flex flex-col">
                                        <div className="flex border-b border-gray-100 bg-gray-50">
                                            <div className="flex-1 p-2 text-[10px] font-medium text-gray-500 border-r border-gray-100">Col</div>
                                            <div className="flex-1 p-2 text-[10px] font-medium text-gray-500">Col</div>
                                        </div>
                                        {[1, 2, 3].map(i => (
                                            <div key={i} className="flex border-b border-gray-50 last:border-0">
                                                <div className="flex-1 p-2 text-[10px] text-gray-400 border-r border-gray-50 bg-white">Data</div>
                                                <div className="flex-1 p-2 text-[10px] text-gray-400 bg-white">Data</div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {element.type === 'image' && (
                                    element.imageSrc ? (
                                        <img
                                            src={element.imageSrc}
                                            alt="Uploaded"
                                            className="w-full h-full object-cover pointer-events-none"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs pointer-events-none">
                                            No Image
                                        </div>
                                    )
                                )}
                                {element.type === 'circle' && (
                                    <div className="w-full h-full rounded-full" style={{ backgroundColor: element.fill }} />
                                )}
                                {element.type === 'polygon' && (
                                    <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                                        <polygon
                                            points="50,10 90,90 10,90"
                                            fill={element.fill || '#e5e7eb'}
                                        />
                                    </svg>
                                )}

                                {/* Action Buttons (Clone/Delete) */}
                                {isElSelected && !isLocked && (
                                    <div className="absolute -top-9 right-0 flex gap-1 bg-white p-1 rounded-md shadow-sm border border-gray-200 pointer-events-auto z-[60]"
                                        onMouseDown={(e) => e.stopPropagation()}
                                    >
                                        <button
                                            onClick={(e) => { e.stopPropagation(); duplicateElement(element.id); }}
                                            className="p-1 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                                            title="Duplicate"
                                        >
                                            <Copy size={14} />
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); deleteElement(element.id); }}
                                            className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded"
                                            title="Delete"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                )}

                                {/* Resize Handles for basic elements */}
                                {isElSelected && !isLocked && (
                                    <>
                                        {['nw', 'ne', 'sw', 'se'].map((handle) => (
                                            <div
                                                key={handle}
                                                onMouseDown={(e) => handleResizeStart(e, element.id, handle)}
                                                className={clsx(
                                                    "absolute w-3 h-3 bg-white border border-blue-500 rounded-full z-50",
                                                    handle === 'nw' && "-top-1.5 -left-1.5 cursor-nw-resize",
                                                    handle === 'ne' && "-top-1.5 -right-1.5 cursor-ne-resize",
                                                    handle === 'sw' && "-bottom-1.5 -left-1.5 cursor-sw-resize",
                                                    handle === 'se' && "-bottom-1.5 -right-1.5 cursor-se-resize"
                                                )}
                                            />
                                        ))}
                                    </>
                                )}
                            </div>
                        );
                    };

                    return renderElement(el);
                })}

                {/* Selection Box Overlay */}
                {selectionBox && (
                    <div
                        className="absolute bg-blue-500/10 border border-blue-500 pointer-events-none z-[100]"
                        style={{
                            left: Math.min(selectionBox.startX, selectionBox.currentX),
                            top: Math.min(selectionBox.startY, selectionBox.currentY),
                            width: Math.abs(selectionBox.currentX - selectionBox.startX),
                            height: Math.abs(selectionBox.currentY - selectionBox.startY)
                        }}
                    />
                )}
            </div>

            {/* Stats/Zoom Indicator */}
            <div className="absolute bottom-4 right-4 bg-black/70 text-white text-xs px-2 py-1 rounded flex gap-2">
                <span>{Math.round(zoom * 100)}%</span>
                <span>{Math.round(pan.x)}, {Math.round(pan.y)}</span>
            </div>

            {/* Hidden file input for image upload */}
            <input
                ref={imageUploadRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file || !uploadingImageId) return;
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        const base64 = event.target?.result as string;
                        updateElement(uploadingImageId, { imageSrc: base64 });
                        setUploadingImageId(null);
                    };
                    reader.readAsDataURL(file);
                    // Reset input
                    e.target.value = '';
                }}
            />
        </div>
    );
};
