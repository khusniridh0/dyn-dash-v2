import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Unlock, Trash2, Copy, ChevronDown, ChevronRight, Layers, PanelLeftClose, Plus, Search, LayoutGrid, Home, Folder, FileText, Settings, Users, Star, Heart, Zap, TrendingUp, BarChart, PieChart, Calendar, Mail, Bell, X, Box, ImageIcon, Type, Table, Frame, Menu } from 'lucide-react';
import { useCanvasStore } from '../../store/canvasStore';
import { clsx } from 'clsx';

export const Sidebar: React.FC = () => {
    const { elements, reparentElement, reorderElement, updateElement, pages, activePageId, addPage, renamePage, setActivePage, selectElement, selectedIds, setActiveTool, activeTool } = useCanvasStore();
    const [activeTab, setActiveTab] = React.useState<'layers' | 'assets'>('layers');
    const [editingPageId, setEditingPageId] = React.useState<string | null>(null);
    const [editingPageName, setEditingPageName] = React.useState('');
    const [draggingId, setDraggingId] = useState<string | null>(null);
    const [dropTarget, setDropTarget] = useState<{ id: string, position: 'top' | 'bottom' | 'inside' } | null>(null);
    const [expandedIds, setExpandedIds] = useState<string[]>([]);

    const toggleExpand = (id: string) => {
        setExpandedIds(prev =>
            prev.includes(id)
                ? prev.filter(expandedId => expandedId !== id)
                : [...prev, id]
        );
    };

    // New Project Modal State
    const [showNewProjectModal, setShowNewProjectModal] = React.useState(false);
    const [newProjectName, setNewProjectName] = React.useState('');
    const [selectedIcon, setSelectedIcon] = React.useState('LayoutGrid');

    const availableIcons = [
        { name: 'LayoutGrid', icon: LayoutGrid },
        { name: 'Home', icon: Home },
        { name: 'Folder', icon: Folder },
        { name: 'FileText', icon: FileText },
        { name: 'Settings', icon: Settings },
        { name: 'Users', icon: Users },
        { name: 'Star', icon: Star },
        { name: 'Heart', icon: Heart },
        { name: 'Zap', icon: Zap },
        { name: 'TrendingUp', icon: TrendingUp },
        { name: 'BarChart', icon: BarChart },
        { name: 'PieChart', icon: PieChart },
        { name: 'Calendar', icon: Calendar },
        { name: 'Mail', icon: Mail },
        { name: 'Bell', icon: Bell },
    ];

    const getIcon = (type: string) => {
        switch (type) {
            case 'text': return <Type size={14} className="text-blue-500" />;
            case 'image': return <ImageIcon size={14} className="text-purple-500" />;
            case 'chart': return <BarChart size={14} className="text-green-500" />;
            case 'table': return <Table size={14} className="text-indigo-500" />;
            case 'frame': return <Frame size={14} className="text-gray-500" />;
            case 'rectangle': default: return <Box size={14} className="text-orange-500" />;
        }
    };

    const handleDragStart = (e: React.DragEvent, id: string) => {
        e.dataTransfer.setData('layerId', id);
        e.dataTransfer.effectAllowed = 'move';
        setDraggingId(id);
    };

    const handleDragOver = (e: React.DragEvent, id: string, isGroup: boolean) => {
        e.preventDefault();
        if (draggingId === id) return;

        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        const y = e.clientY - rect.top;
        const height = rect.height;

        // Thresholds
        // If Group: Top 25% = Top, Bottom 25% = Bottom, Middle 50% = Inside
        // If Non-Group: Top 50% = Top, Bottom 50% = Bottom

        let position: 'top' | 'bottom' | 'inside' = 'bottom';

        if (isGroup) {
            if (y < height * 0.25) position = 'top';
            else if (y > height * 0.75) position = 'bottom';
            else position = 'inside';
        } else {
            if (y < height * 0.5) position = 'top';
            else position = 'bottom';
        }

        setDropTarget({ id, position });
    };

    const handleDrop = (e: React.DragEvent, targetId: string) => {
        e.preventDefault();
        const draggedId = e.dataTransfer.getData('layerId');

        if (draggedId && dropTarget && dropTarget.id === targetId) {
            // Map UI position to Store position
            // UI Top (Above) = Array After (Higher Z)
            // UI Bottom (Below) = Array Before (Lower Z)

            let storePos: 'before' | 'after' | 'inside' = 'after';
            if (dropTarget.position === 'top') storePos = 'after'; // Insert After (Higher Index)
            if (dropTarget.position === 'bottom') storePos = 'before'; // Insert Before (Lower Index)
            if (dropTarget.position === 'inside') storePos = 'inside';

            reorderElement(draggedId, targetId, storePos);
        }

        setDraggingId(null);
        setDropTarget(null);
    };

    return (
        <div className="flex h-full">
            <div className='flex flex-col w-12 border-r border-gray-200 bg-gray-50/50 items-center py-4 space-y-4'>
                {/* Project Icons */}
                <div title="Project 1" className="w-8 h-8 bg-white border-2 border-primary/20 rounded-lg flex items-center justify-center text-blue-600 shadow-sm cursor-pointer relative group">
                    <div className="absolute inset-0 bg-blue-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity" />
                    <LayoutGrid size={18} />
                </div>

                <button
                    onClick={() => setShowNewProjectModal(true)}
                    className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
                    title="Create New Dashboard"
                >
                    <Plus size={20} />
                </button>
            </div>

            <div className="flex flex-col flex-1 bg-white font-sans overflow-hidden">
                {/* Header with Collapse Menu */}
                <div className="p-4 border-b border-gray-100 flex justify-between items-center gap-3">
                    <span className="font-medium text-gray-700 text-sm">Project 1</span>
                    <button className="p-1 -ml-1 text-gray-500 hover:bg-gray-100 rounded-md transition-colors">
                        <PanelLeftClose size={18} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-200">
                    <button
                        onClick={() => setActiveTab('layers')}
                        className={clsx(
                            "flex-1 py-3 text-xs font-medium text-center transition-colors relative",
                            activeTab === 'layers' ? "text-gray-900" : "text-gray-400 hover:text-gray-600"
                        )}
                    >
                        Layers
                        {activeTab === 'layers' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-500" />}
                    </button>
                    <button
                        onClick={() => setActiveTab('assets')}
                        className={clsx(
                            "flex-1 py-3 text-xs font-medium text-center transition-colors relative",
                            activeTab === 'assets' ? "text-gray-900" : "text-gray-400 hover:text-gray-600"
                        )}
                    >
                        Assets
                        {activeTab === 'assets' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-500" />}
                    </button>
                </div>

                {activeTab === 'layers' ? (
                    <div className="flex-1 flex flex-col overflow-hidden">
                        {/* Pages Section */}
                        <div className="p-3 border-b border-gray-100 bg-gray-50/50">
                            <div className="flex items-center justify-between mb-2 px-1">
                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Pages</span>
                                <button
                                    onClick={() => {
                                        const newPageNum = pages.length + 1;
                                        addPage(`Page ${newPageNum} `);
                                    }}
                                    className="p-1 hover:bg-gray-200 rounded transition-colors text-gray-500"
                                    title="Add Page"
                                >
                                    <Plus size={12} />
                                </button>
                            </div>
                            <div className="space-y-1">
                                {pages.map(page => (
                                    <div key={page.id}>
                                        {editingPageId === page.id ? (
                                            <input
                                                type="text"
                                                value={editingPageName}
                                                onChange={(e) => setEditingPageName(e.target.value)}
                                                onBlur={() => {
                                                    if (editingPageName.trim()) {
                                                        renamePage(page.id, editingPageName.trim());
                                                    }
                                                    setEditingPageId(null);
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        if (editingPageName.trim()) {
                                                            renamePage(page.id, editingPageName.trim());
                                                        }
                                                        setEditingPageId(null);
                                                    } else if (e.key === 'Escape') {
                                                        setEditingPageId(null);
                                                    }
                                                }}
                                                autoFocus
                                                className="w-full px-2.5 py-1.5 bg-white border border-blue-400 shadow-sm rounded-md text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        ) : (
                                            <button
                                                onClick={() => setActivePage(page.id)}
                                                onDoubleClick={() => {
                                                    setEditingPageId(page.id);
                                                    setEditingPageName(page.name);
                                                }}
                                                className={clsx(
                                                    "w-full flex items-center gap-2 px-2.5 py-1.5 bg-white border shadow-sm rounded-md text-xs font-medium transition-all",
                                                    activePageId === page.id
                                                        ? "border-blue-200 text-gray-800 ring-1 ring-blue-100"
                                                        : "border-gray-200 text-gray-600 hover:border-gray-300"
                                                )}
                                            >
                                                {activePageId === page.id && (
                                                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                                                )}
                                                <span>{page.name}</span>
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                        {/* Simple Search (Visual only for now) */}
                        <div className="p-3">
                            <div className="relative">
                                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search layers..."
                                    className="w-full bg-gray-50 border border-gray-200 rounded-md pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                                />
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto">
                            <div className="px-3 py-2">
                                {elements.length === 0 ? (
                                    <div className="text-center py-8">
                                        <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-2 text-gray-300">
                                            <Layers size={20} />
                                        </div>
                                        <p className="text-xs text-gray-400">No layers created</p>
                                    </div>
                                ) : (
                                    <div className="space-y-0.5" onDragLeave={() => setDropTarget(null)}>
                                        {/* Recursive Layer Tree */}
                                        {(() => {
                                            const renderLayer = (element: any, depth = 0) => {
                                                const children = elements.filter(c => c.parentId === element.id).slice().reverse(); // Reverse stack for UI
                                                const isExpanded = expandedIds.includes(element.id);
                                                const isParent = (element.type === 'group' || element.type === 'frame');
                                                const isDragTarget = dropTarget?.id === element.id;

                                                return (
                                                    <div key={element.id}>
                                                        <div
                                                            draggable
                                                            onDragStart={(e) => handleDragStart(e, element.id)}
                                                            onDragOver={(e) => handleDragOver(e, element.id, isParent)}
                                                            onDrop={(e) => handleDrop(e, element.id)}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                selectElement(element.id, e.shiftKey || e.metaKey);
                                                            }}
                                                            className={clsx(
                                                                "relative flex items-center gap-2 py-1.5 pr-2 rounded-md cursor-pointer text-xs transition-colors group select-none border border-transparent",
                                                                selectedIds.includes(element.id)
                                                                    ? "bg-blue-50 text-blue-700 font-medium"
                                                                    : "text-gray-600 hover:bg-gray-50",
                                                                draggingId === element.id && "opacity-50",
                                                                isDragTarget && dropTarget?.position === 'inside' && "bg-blue-50 border-blue-300"
                                                            )}
                                                            style={{ paddingLeft: `${depth * 12 + 8} px` }}
                                                        >
                                                            {/* Drop Indicators */}
                                                            {isDragTarget && dropTarget?.position === 'top' && (
                                                                <div className="absolute top-0 left-0 right-0 h-0.5 bg-blue-500 z-50 transform -translate-y-1/2" />
                                                            )}
                                                            {isDragTarget && dropTarget?.position === 'bottom' && (
                                                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 z-50 transform translate-y-1/2" />
                                                            )}

                                                            <span
                                                                className={clsx("opacity-70 group-hover:opacity-100 transition-opacity w-4 flex justify-center cursor-pointer hover:text-blue-600", selectedIds.includes(element.id) && "opacity-100")}
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    toggleExpand(element.id);
                                                                }}
                                                            >
                                                                {children.length > 0 ? (
                                                                    <div className={clsx("transition-transform duration-200", !isExpanded && "-rotate-90")}>
                                                                        <ChevronDown size={10} />
                                                                    </div>
                                                                ) : (
                                                                    <div className="w-2.5" />
                                                                )}
                                                            </span>
                                                            <span className={clsx("opacity-70 group-hover:opacity-100 transition-opacity", selectedIds.includes(element.id) && "opacity-100")}>
                                                                {getIcon(element.type)}
                                                            </span>
                                                            <span className="truncate flex-1">
                                                                {element.type === 'text' ? (element.content?.slice(0, 15) || 'Text') :
                                                                    element.type === 'group' ? `Group ${element.id.slice(0, 4)} ` :
                                                                        element.type === 'frame' ? `Frame ${element.id.slice(0, 4)} ` :
                                                                            `${element.type.charAt(0).toUpperCase() + element.type.slice(1)} `}
                                                            </span>

                                                            {/* Actions (Lock/Visible) */}
                                                            <div className={clsx("flex items-center gap-1 ml-2 transition-opacity",
                                                                (element.locked || element.visible === false || isDragTarget) ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                                                            )}>
                                                                <button
                                                                    onClick={(e) => { e.stopPropagation(); updateElement(element.id, { locked: !element.locked }); }}
                                                                    className={clsx("p-0.5 rounded hover:bg-gray-200 transition-colors", element.locked ? "text-red-400" : "text-gray-400")}
                                                                >
                                                                    {element.locked ? <Lock size={12} /> : <Unlock size={12} />}
                                                                </button>
                                                                <button
                                                                    onClick={(e) => { e.stopPropagation(); updateElement(element.id, { visible: element.visible === undefined ? false : !element.visible }); }}
                                                                    className={clsx("p-0.5 rounded hover:bg-gray-200 transition-colors", element.visible === false ? "text-gray-400" : "text-gray-400")}
                                                                >
                                                                    {element.visible === false ? <EyeOff size={12} /> : <Eye size={12} />}
                                                                </button>
                                                            </div>

                                                            {selectedIds.includes(element.id) && <div className="w-1.5 h-1.5 rounded-full bg-blue-500 ml-1" />}
                                                        </div>
                                                        {isExpanded && children.length > 0 && (
                                                            <div>
                                                                {children.map(child => renderLayer(child, depth + 1))}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            };

                                            return elements
                                                .filter(el => !el.parentId)
                                                .slice() // copy
                                                .reverse() // Top Z first
                                                .map(el => renderLayer(el));
                                        })()}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 overflow-y-auto p-4">
                        <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Data</h3>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                draggable
                                onDragStart={(e) => e.dataTransfer.setData('type', 'chart')}
                                onClick={() => setActiveTool('chart')}
                                className={clsx(
                                    "flex flex-col items-center justify-center p-4 rounded-lg border transition-all text-xs gap-2 group",
                                    activeTool === 'chart' ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 hover:border-blue-200 hover:bg-gray-50 text-gray-600"
                                )}
                            >
                                <div className="w-8 h-8 rounded bg-gray-100 group-hover:bg-white flex items-center justify-center transition-colors">
                                    <BarChart size={18} />
                                </div>
                                <span>Chart</span>
                            </button>
                            <button
                                draggable
                                onDragStart={(e) => e.dataTransfer.setData('type', 'table')}
                                onClick={() => setActiveTool('table')}
                                className={clsx(
                                    "flex flex-col items-center justify-center p-4 rounded-lg border transition-all text-xs gap-2 group",
                                    activeTool === 'table' ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 hover:border-blue-200 hover:bg-gray-50 text-gray-600"
                                )}
                            >
                                <div className="w-8 h-8 rounded bg-gray-100 group-hover:bg-white flex items-center justify-center transition-colors">
                                    <Table size={18} />
                                </div>
                                <span>Table</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>


            {/* New Project Modal */}
            {
                showNewProjectModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000]" onClick={() => setShowNewProjectModal(false)}>
                        <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-semibold text-gray-900">New Project</h2>
                                <button
                                    onClick={() => setShowNewProjectModal(false)}
                                    className="p-1 hover:bg-gray-100 rounded-md transition-colors text-gray-500"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Project Name Input */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Project Name</label>
                                <input
                                    type="text"
                                    value={newProjectName}
                                    onChange={(e) => setNewProjectName(e.target.value)}
                                    placeholder="Enter project name..."
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    autoFocus
                                />
                            </div>

                            {/* Icon Picker */}
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Choose Icon</label>
                                <div className="grid grid-cols-5 gap-2">
                                    {availableIcons.map(({ name, icon: Icon }) => (
                                        <button
                                            key={name}
                                            onClick={() => setSelectedIcon(name)}
                                            className={clsx(
                                                "p-3 rounded-lg border-2 transition-all hover:border-blue-300",
                                                selectedIcon === name
                                                    ? "border-blue-500 bg-blue-50 text-blue-600"
                                                    : "border-gray-200 text-gray-600 hover:bg-gray-50"
                                            )}
                                            title={name}
                                        >
                                            <Icon size={20} />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3">
                                <button
                                    onClick={() => {
                                        setShowNewProjectModal(false);
                                        setNewProjectName('');
                                        setSelectedIcon('LayoutGrid');
                                    }}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => {
                                        if (newProjectName.trim()) {
                                            // TODO: Save project logic here
                                            console.log('New Project:', { name: newProjectName, icon: selectedIcon });
                                            setShowNewProjectModal(false);
                                            setNewProjectName('');
                                            setSelectedIcon('LayoutGrid');
                                        }
                                    }}
                                    disabled={!newProjectName.trim()}
                                    className={clsx(
                                        "flex-1 px-4 py-2 rounded-lg font-medium transition-colors",
                                        newProjectName.trim()
                                            ? "bg-blue-600 text-white hover:bg-blue-700"
                                            : "bg-gray-200 text-gray-400 cursor-not-allowed"
                                    )}
                                >
                                    Save
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div>
    );
};
