import { create } from 'zustand';

export type CanvasElement = {
    id: string;
    type: 'rectangle' | 'text' | 'image' | 'chart' | 'table' | 'group' | 'frame';
    x: number;
    y: number;
    width: number;
    height: number;
    fill?: string;
    content?: string; // For text
    data?: any; // For charts and tables
    // Group/Frame properties
    children?: string[];
    layout?: 'manual' | 'horizontal' | 'vertical' | 'grid';
    gap?: number;
    padding?: number;
    align?: 'start' | 'center' | 'end' | 'stretch';
    justify?: 'start' | 'center' | 'end' | 'space-between';
    wrap?: boolean; // Flex wrap
    gridColumns?: number; // CSS Grid columns
    gridRows?: number;
    parentId?: string;
    overflow?: string;
    locked?: boolean;
    visible?: boolean;
    flexGrow?: number;
    rotation?: number;
    imageSrc?: string;
};

interface CanvasState {
    elements: CanvasElement[];
    zoom: number;
    pan: { x: number; y: number };
    selectedIds: string[];
    activeTool: 'select' | 'pan' | 'rectangle' | 'text' | 'image' | 'chart' | 'table' | 'frame' | 'line' | 'circle' | 'polygon';
    pages: Array<{ id: string; name: string }>;
    activePageId: string;

    // Actions
    setZoom: (zoom: number) => void;
    setPan: (pan: { x: number; y: number }) => void;
    setActiveTool: (tool: CanvasState['activeTool']) => void;
    addElement: (element: CanvasElement) => void;
    updateElement: (id: string, updates: Partial<CanvasElement>) => void;
    reparentElement: (id: string, newParentId: string | undefined) => void;
    reorderElement: (id: string, targetId: string, position: 'before' | 'after' | 'inside') => void;
    selectElement: (id: string | null, multi?: boolean) => void;
    groupElements: () => void;
    ungroupElement: () => void;
    deleteElement: (id: string) => void;
    duplicateElement: (id: string) => void;
    // History
    past: CanvasElement[][];
    future: CanvasElement[][];
    undo: () => void;
    redo: () => void;
    saveState: () => void;
    // Pages
    addPage: (name: string) => void;
    renamePage: (id: string, name: string) => void;
    setActivePage: (id: string) => void;
}

export const useCanvasStore = create<CanvasState>((set) => ({
    // ... (keep existing state/actions)
    elements: [],
    zoom: 1,
    pan: { x: 0, y: 0 },
    selectedIds: [],
    activeTool: 'select',
    past: [],
    future: [],
    pages: [{ id: 'page-1', name: 'Page 1' }],
    activePageId: 'page-1',

    saveState: () => set((state) => {
        const current = state.elements;
        // Limit history to 50
        const newPast = [...state.past, current].slice(-50);
        return { past: newPast, future: [] };
    }),

    undo: () => set((state) => {
        if (state.past.length === 0) return state;
        const previous = state.past[state.past.length - 1];
        const newPast = state.past.slice(0, state.past.length - 1);
        return {
            past: newPast,
            future: [state.elements, ...state.future],
            elements: previous
        };
    }),

    redo: () => set((state) => {
        if (state.future.length === 0) return state;
        const next = state.future[0];
        const newFuture = state.future.slice(1);
        return {
            past: [...state.past, state.elements],
            future: newFuture,
            elements: next
        };
    }),

    setZoom: (zoom) => set({ zoom }),
    setPan: (pan) => set({ pan }),
    setActiveTool: (activeTool) => set({ activeTool }),
    addElement: (element) => set((state) => {
        const newPast = [...state.past, state.elements].slice(-50);
        return { elements: [...state.elements, element], past: newPast, future: [] };
    }),
    updateElement: (id, updates) => set((state) => {
        // Debounce or just save every time? Updates can be frequent (drag). 
        // For now, save every time validation: property changes are discrete.
        // Dragging updates x/y rapidly. We typically only save on dragEnd.
        // But updateElement is called during drag.
        // We should NOT save history on every updateElement if it's continuous. 
        // User didn't ask for full undo support on drag, but basic.
        // Let's assume standard updateElement is for Properties Panel which is discrete-ish.
        // For Canvas Drag, we usually call updateElement many times.
        // Ideally we separate `updateElementTemporary` vs `Commit`.
        // For now, I will NOT attach history to updateElement to avoid spamming history during drag.
        // I'll manually call `saveState()` from the UI on drag end or property change end.
        // WAIT. If I don't save history, Undo won't work for property changes.
        // Most Properties Panel inputs are instant.
        // I'll leave updateElement without auto-save for now to prevent Drag lag.
        // I will add `saveState` calls in the UI where appropriate (handleMouseUp).
        return {
            elements: state.elements.map((el) => el.id === id ? { ...el, ...updates } : el)
        };
    }),
    selectElement: (id, multi) => set((state) => {
        if (id === null) return { selectedIds: [] };
        if (multi) return { selectedIds: [...state.selectedIds, id] };
        return { selectedIds: [id] };
    }),

    reparentElement: (id: string, newParentId: string | undefined) => set(state => {
        const element = state.elements.find(el => el.id === id);
        if (!element) return state;

        // If no change, return
        if (element.parentId === newParentId) return state;

        // Cycle Prevention: Ensure newParentId is not a descendant of the element
        if (newParentId) {
            if (newParentId === id) return state;
            let ancestor = state.elements.find(el => el.id === newParentId);
            let loopGuard = 0;
            while (ancestor && loopGuard < 100) {
                loopGuard++;
                if (ancestor.id === id) return state; // Cycle detected
                if (!ancestor.parentId) break;
                const nextId = ancestor.parentId;
                ancestor = state.elements.find(el => el.id === nextId);
            }
        }

        // 1. Calculate Absolute Position first
        let absX = element.x;
        let absY = element.y;

        if (element.parentId) {
            const oldParent = state.elements.find(p => p.id === element.parentId);
            if (oldParent) {
                absX += oldParent.x;
                absY += oldParent.y;
            }
        }

        // 2. Calculate New Position (Relative or Absolute)
        let newX = absX;
        let newY = absY;

        if (newParentId) {
            const newParent = state.elements.find(p => p.id === newParentId);
            if (newParent) {
                newX -= newParent.x;
                newY -= newParent.y;
            } else {
                return state;
            }
        }

        const newPast = [...state.past, state.elements].slice(-50);

        return {
            elements: state.elements.map(el =>
                el.id === id ? { ...el, parentId: newParentId, x: newX, y: newY } : el
            ),
            past: newPast,
            future: []
        };
    }),

    reorderElement: (id: string, targetId: string, position: 'before' | 'after' | 'inside') => set(state => {
        const draggedEl = state.elements.find(el => el.id === id);
        const targetEl = state.elements.find(el => el.id === targetId);

        if (!draggedEl || !targetEl || id === targetId) return state;

        // Save History
        const newPast = [...state.past, state.elements].slice(-50);

        // Calculate New Parent
        let newParentId = draggedEl.parentId;
        if (position === 'inside') {
            newParentId = targetId;
        } else {
            newParentId = targetEl.parentId;
        }

        // Coordinate Transformation if Parent Changes
        let newX = draggedEl.x;
        let newY = draggedEl.y;

        if (draggedEl.parentId !== newParentId) {
            // 1. To Absolute
            let absX = draggedEl.x;
            let absY = draggedEl.y;
            if (draggedEl.parentId) {
                const oldParent = state.elements.find(p => p.id === draggedEl.parentId);
                if (oldParent) {
                    absX += oldParent.x;
                    absY += oldParent.y;
                }
            }

            // 2. To Relative (of New Parent)
            if (newParentId) {
                const newParent = state.elements.find(p => p.id === newParentId);
                if (newParent) {
                    newX = absX - newParent.x;
                    newY = absY - newParent.y;
                }
            } else {
                newX = absX;
                newY = absY;
            }
        }

        // Create new element with updated parent/pos
        const updatedDraggedEl = { ...draggedEl, parentId: newParentId, x: newX, y: newY };

        // Remove old
        const otherElements = state.elements.filter(el => el.id !== id);

        // Insert
        if (position === 'inside') {
            // Append to end of others
            return { elements: [...otherElements, updatedDraggedEl], past: newPast, future: [] };
        } else {
            const targetIndex = otherElements.findIndex(el => el.id === targetId);
            if (targetIndex === -1) return state; // Should not happen since we checked targetEl

            const insertionIndex = position === 'after' ? targetIndex + 1 : targetIndex;
            const newElements = [...otherElements];
            newElements.splice(insertionIndex, 0, updatedDraggedEl);

            return { elements: newElements, past: newPast, future: [] };
        }
    }),

    groupElements: () => set((state) => {
        const selected = state.elements.filter(el => state.selectedIds.includes(el.id));
        if (selected.length < 2) return state;

        // Calculate bounding box
        const x = Math.min(...selected.map(el => el.x));
        const y = Math.min(...selected.map(el => el.y));
        const right = Math.max(...selected.map(el => el.x + el.width));
        const bottom = Math.max(...selected.map(el => el.y + el.height));

        const group: CanvasElement = {
            id: crypto.randomUUID(),
            type: 'group',
            x,
            y,
            width: right - x,
            height: bottom - y,
            children: selected.map(el => el.id),
            layout: 'manual',
            fill: 'transparent',
            overflow: 'visible'
        };

        const updatedElements = state.elements.map(el => {
            if (state.selectedIds.includes(el.id)) {
                return {
                    ...el,
                    parentId: group.id,
                    x: el.x - group.x, // make relative
                    y: el.y - group.y
                };
            }
            return el;
        });

        const newPast = [...state.past, state.elements].slice(-50);

        return {
            elements: [...updatedElements, group],
            selectedIds: [group.id],
            past: newPast,
            future: []
        };
    }),

    ungroupElement: () => set((state) => {
        const selectedId = state.selectedIds[0];
        const group = state.elements.find(el => el.id === selectedId);
        if (!group || group.type !== 'group') return state;

        const updatedElements = state.elements
            .filter(el => el.id !== group.id) // Remove group
            .map(el => {
                if (el.parentId === group.id) {
                    return {
                        ...el,
                        parentId: undefined,
                        x: el.x + group.x, // make absolute again
                        y: el.y + group.y
                    };
                }
                return el;
            });

        const newPast = [...state.past, state.elements].slice(-50);

        return {
            elements: updatedElements,
            selectedIds: [],
            past: newPast,
            future: []
        };
    }),

    deleteElement: (id: string) => set((state) => {
        const idsToDelete = new Set<string>();

        const collectIds = (targetId: string) => {
            idsToDelete.add(targetId);
            state.elements.filter(c => c.parentId === targetId).forEach(c => collectIds(c.id));
        };

        collectIds(id);

        if (idsToDelete.size === 0) return state;

        const newPast = [...state.past, state.elements].slice(-50);

        return {
            elements: state.elements.filter(el => !idsToDelete.has(el.id)),
            selectedIds: [],
            past: newPast,
            future: []
        };
    }),

    duplicateElement: (id: string) => set((state) => {
        const elementToClone = state.elements.find(el => el.id === id);
        if (!elementToClone) return state;

        const newPast = [...state.past, state.elements].slice(-50);
        const newElements: CanvasElement[] = [];

        const cloneRecursive = (originalId: string, newParentId?: string) => {
            const original = state.elements.find(e => e.id === originalId);
            if (!original) return null;

            const newId = crypto.randomUUID();
            const clone: CanvasElement = {
                ...original,
                id: newId,
                parentId: newParentId,
                // Offset only if it's the root clone (no newParentId passed in init call means use original parent, checking reference)
                // Actually logic: If newParentId is provided (recursive), use original X/Y relative to it.
                // If it is the root call, we pass elementToClone.parentId.
                // We want to offset the ROOT clone.
                x: (originalId === id) ? original.x + 20 : original.x,
                y: (originalId === id) ? original.y + 20 : original.y
            };

            newElements.push(clone);

            // Find children
            const children = state.elements.filter(c => c.parentId === originalId);
            children.forEach(c => cloneRecursive(c.id, newId));

            return newId;
        };

        const newRootId = cloneRecursive(id, elementToClone.parentId);

        if (!newRootId) return state;

        return {
            elements: [...state.elements, ...newElements],
            selectedIds: [newRootId],
            past: newPast,
            future: []
        };
    }),

    // Page Management
    addPage: (name: string) => set((state) => ({
        pages: [...state.pages, { id: `page-${Date.now()}`, name }]
    })),

    renamePage: (id: string, name: string) => set((state) => ({
        pages: state.pages.map(p => p.id === id ? { ...p, name } : p)
    })),

    setActivePage: (id: string) => set({ activePageId: id }),
}));
