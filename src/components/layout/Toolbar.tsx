import React from 'react';
import { MousePointer2, Hand, Square, Type, Image as ImageIcon, ZoomIn, ZoomOut, Group, Ungroup, Frame, ChevronDown, Circle, Minus, Pentagon } from 'lucide-react';
import { clsx } from 'clsx';
import { useCanvasStore } from '../../store/canvasStore';

export const Toolbar: React.FC = () => {
    const { activeTool, setActiveTool, zoom, setZoom, selectedIds, groupElements, ungroupElement, elements } = useCanvasStore();
    const [shapeDropdownOpen, setShapeDropdownOpen] = React.useState(false);
    const dropdownRef = React.useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShapeDropdownOpen(false);
            }
        };
        if (shapeDropdownOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
        }
    }, [shapeDropdownOpen]);

    const isGroupSelected = selectedIds.length === 1 && elements.find(el => el.id === selectedIds[0])?.type === 'group';

    const ToolButton = ({ tool, icon: Icon, label }: { tool: string, icon: any, label: string }) => (
        <button
            onClick={() => setActiveTool(tool as any)}
            className={clsx(
                "p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors relative group",
                activeTool === tool && "bg-blue-50 text-blue-600 shadow-sm"
            )}
            title={label}
        >
            <Icon size={18} strokeWidth={2} />
        </button>
    );

    return (
        <div className="bg-white border border-gray-200/80 rounded-2xl flex items-center justify-center px-2 py-1.5 shadow-lg shadow-gray-200/50 backdrop-blur-sm gap-0.5">
            <ToolButton tool="select" icon={MousePointer2} label="Select" />
            <ToolButton tool="pan" icon={Hand} label="Pan" />
            <div className="w-px h-5 bg-gray-200 mx-1.5" />

            {selectedIds.length > 1 && (
                <button
                    onClick={groupElements}
                    className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
                    title="Group"
                >
                    <Group size={18} strokeWidth={2} />
                </button>
            )}

            {isGroupSelected && (
                <button
                    onClick={ungroupElement}
                    className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
                    title="Ungroup"
                >
                    <Ungroup size={18} strokeWidth={2} />
                </button>
            )}

            <ToolButton tool="frame" icon={Frame} label="Frame" />

            {/* Shape Dropdown */}
            <div className="relative" ref={dropdownRef}>
                <button
                    onClick={() => setShapeDropdownOpen(!shapeDropdownOpen)}
                    className={clsx(
                        "p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors flex items-center gap-1",
                        (['rectangle', 'line', 'circle', 'polygon'].includes(activeTool)) && "bg-blue-50 text-blue-600 shadow-sm"
                    )}
                    title="Shapes"
                >
                    {activeTool === 'line' ? <Minus size={18} strokeWidth={2} /> :
                        activeTool === 'circle' ? <Circle size={18} strokeWidth={2} /> :
                            activeTool === 'polygon' ? <Pentagon size={18} strokeWidth={2} /> :
                                <Square size={18} strokeWidth={2} />}
                    <ChevronDown size={12} strokeWidth={2} />
                </button>

                {shapeDropdownOpen && (
                    <div className="absolute bottom-full mt-1 left-0 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-50 min-w-[140px]">
                        <button
                            onClick={() => { setActiveTool('rectangle'); setShapeDropdownOpen(false); }}
                            className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center gap-2 text-sm text-gray-700"
                        >
                            <Square size={16} /> Rectangle
                        </button>
                        <button
                            onClick={() => { setActiveTool('line'); setShapeDropdownOpen(false); }}
                            className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center gap-2 text-sm text-gray-700"
                        >
                            <Minus size={16} /> Line
                        </button>
                        <button
                            onClick={() => { setActiveTool('circle'); setShapeDropdownOpen(false); }}
                            className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center gap-2 text-sm text-gray-700"
                        >
                            <Circle size={16} /> Circle
                        </button>
                        <button
                            onClick={() => { setActiveTool('polygon'); setShapeDropdownOpen(false); }}
                            className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center gap-2 text-sm text-gray-700"
                        >
                            <Pentagon size={16} /> Polygon
                        </button>
                    </div>
                )}
            </div>
            <ToolButton tool="text" icon={Type} label="Text" />
            <ToolButton tool="image" icon={ImageIcon} label="Image" />
            <div className="w-px h-5 bg-gray-200 mx-1.5" />
            <button className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors">
                <ZoomOut size={18} strokeWidth={2} onClick={() => setZoom(Math.max(0.1, zoom - 0.1))} />
            </button>
            <span className="text-xs font-medium text-gray-500 w-10 text-center select-none">{Math.round(zoom * 100)}%</span>
            <button className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors">
                <ZoomIn size={18} strokeWidth={2} onClick={() => setZoom(Math.min(5, zoom + 0.1))} />
            </button>
        </div>
    );
};
