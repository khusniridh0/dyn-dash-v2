import React from 'react';
import { useCanvasStore } from '../../store/canvasStore';
import { AlignLeft, AlignCenter, AlignRight, Type, Box, Image as ImageIcon, Frame, LayoutGrid, WrapText, ArrowLeftRight, StretchHorizontal, RotateCw, Upload } from 'lucide-react';
import { clsx } from 'clsx';

export const PropertiesPanel: React.FC = () => {
    const { selectedIds, elements, updateElement } = useCanvasStore();

    const selectedElement = elements.find(el => selectedIds.includes(el.id));
    const parentElement = selectedElement ? elements.find(el => el.id === selectedElement.parentId) : null;
    const isParentFlex = parentElement && (parentElement.layout === 'horizontal' || parentElement.layout === 'vertical');

    if (!selectedElement) {
        return (
            <div className="flex flex-col h-full bg-white border-l border-gray-200">
                <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                    <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Properties</h2>
                </div>
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8 text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center border-2 border-dashed border-gray-200">
                        <Box size={24} className="opacity-20" />
                    </div>
                    <p className="text-xs">Select an element to edit properties</p>
                </div>
            </div>
        );
    }

    const handleChange = (key: string, value: any) => {
        updateElement(selectedElement.id, { [key]: value });
    };

    return (
        <div className="flex flex-col h-full bg-white border-l border-gray-200 font-sans">
            <div className="p-4 border-b border-gray-100 bg-white">
                <div className="flex items-center gap-2 mb-1">
                    <span className="p-1 rounded bg-blue-50 text-blue-600">
                        {selectedElement.type === 'text' ? <Type size={14} /> :
                            selectedElement.type === 'image' ? <ImageIcon size={14} /> :
                                selectedElement.type === 'frame' ? <Frame size={14} /> :
                                    selectedElement.type === 'group' ? <Box size={14} className="text-dashed" /> : <Box size={14} />}
                    </span>
                    <span className="text-sm font-medium text-gray-700 capitalize">{selectedElement.type}</span>
                </div>
                <p className="text-[10px] text-gray-400 font-mono ml-8">{selectedElement.id.slice(0, 8)}</p>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">

                {/* Auto Layout Section */}
                {(selectedElement.type === 'group' || selectedElement.type === 'frame') && (
                    <section>
                        <h3 className="text-xs font-semibold text-gray-900 mb-3">Auto Layout</h3>
                        <div className="space-y-4">
                            {/* Layout Mode (Direction) */}
                            <div className="flex bg-gray-100 rounded p-1 gap-1">
                                <button
                                    onClick={() => handleChange('layout', 'manual')}
                                    className={clsx(
                                        "flex-1 py-1.5 flex items-center justify-center rounded transition-colors tooltip",
                                        selectedElement.layout === 'manual' ? "bg-white shadow-sm text-blue-600" : "text-gray-500 hover:text-gray-700"
                                    )}
                                    title="Manual (Fixed)"
                                >
                                    <span className="text-[10px] font-medium">Fixed</span>
                                </button>
                                <button
                                    onClick={() => updateElement(selectedElement.id, { layout: 'vertical', align: 'stretch' })}
                                    className={clsx(
                                        "w-8 py-1.5 flex items-center justify-center rounded transition-colors",
                                        selectedElement.layout === 'vertical' ? "bg-white shadow-sm text-blue-600" : "text-gray-500 hover:text-gray-700"
                                    )}
                                    title="Vertical"
                                >
                                    <div className="flex flex-col gap-0.5">
                                        <div className="w-2.5 h-1 bg-current rounded-[1px]" />
                                        <div className="w-2.5 h-1 bg-current rounded-[1px]" />
                                    </div>
                                </button>
                                <button
                                    onClick={() => updateElement(selectedElement.id, { layout: 'horizontal', align: 'stretch' })}
                                    className={clsx(
                                        "w-8 py-1.5 flex items-center justify-center rounded transition-colors",
                                        selectedElement.layout === 'horizontal' ? "bg-white shadow-sm text-blue-600" : "text-gray-500 hover:text-gray-700"
                                    )}
                                    title="Horizontal"
                                >
                                    <div className="flex gap-0.5">
                                        <div className="w-1 h-2.5 bg-current rounded-[1px]" />
                                        <div className="w-1 h-2.5 bg-current rounded-[1px]" />
                                    </div>
                                </button>
                                <button
                                    onClick={() => handleChange('layout', 'grid')}
                                    className={clsx(
                                        "w-8 py-1.5 flex items-center justify-center rounded transition-colors",
                                        selectedElement.layout === 'grid' ? "bg-white shadow-sm text-blue-600" : "text-gray-500 hover:text-gray-700"
                                    )}
                                    title="Grid"
                                >
                                    <LayoutGrid size={14} />
                                </button>
                            </div>

                            {selectedElement.layout !== 'manual' && (
                                <>
                                    {/* Grid specific options */}
                                    {selectedElement.layout === 'grid' && (
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="space-y-1">
                                                <label className="text-[10px] text-gray-500 uppercase font-bold px-1">Columns</label>
                                                <input
                                                    type="number"
                                                    min={1}
                                                    max={12}
                                                    value={selectedElement.gridColumns || 2}
                                                    onChange={(e) => handleChange('gridColumns', Number(e.target.value))}
                                                    className="w-full bg-gray-50 border border-gray-200 rounded p-2 text-xs outline-none focus:ring-1 focus:ring-blue-500"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-[10px] text-gray-500 uppercase font-bold px-1">Rows</label>
                                                <input
                                                    type="number"
                                                    min={1}
                                                    max={12}
                                                    value={selectedElement.gridRows || 1}
                                                    onChange={(e) => handleChange('gridRows', Number(e.target.value))}
                                                    className="w-full bg-gray-50 border border-gray-200 rounded p-2 text-xs outline-none focus:ring-1 focus:ring-blue-500"
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Flex Wrap (Only horizontal/vertical) */}
                                    {(selectedElement.layout === 'horizontal' || selectedElement.layout === 'vertical') && (
                                        <div className="flex items-center justify-between px-1">
                                            <label className="text-[10px] text-gray-500 uppercase font-bold">Wrap Content</label>
                                            <button
                                                onClick={() => handleChange('wrap', !selectedElement.wrap)}
                                                className={clsx(
                                                    "p-1.5 rounded transition-all",
                                                    selectedElement.wrap ? "bg-blue-100 text-blue-600 ring-1 ring-blue-500" : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                                                )}
                                                title="Wrap"
                                            >
                                                <WrapText size={14} />
                                            </button>
                                        </div>
                                    )}

                                    {/* Spacing & Padding */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1 relative">
                                            <label className="text-[10px] text-gray-500 uppercase font-bold px-1 flex items-center gap-1">
                                                Gap
                                            </label>
                                            <div className="relative group">
                                                <input
                                                    type="number"
                                                    value={selectedElement.gap || 0}
                                                    onChange={(e) => handleChange('gap', Number(e.target.value))}
                                                    className="w-full bg-gray-50 border border-gray-200 rounded p-2 pl-8 text-xs outline-none focus:ring-1 focus:ring-blue-500"
                                                />
                                                <div className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                                    <AlignCenter size={12} className="rotate-90" />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] text-gray-500 uppercase font-bold px-1">Padding</label>
                                            <div className="relative group">
                                                <input
                                                    type="number"
                                                    value={selectedElement.padding || 0}
                                                    onChange={(e) => handleChange('padding', Number(e.target.value))}
                                                    className="w-full bg-gray-50 border border-gray-200 rounded p-2 pl-8 text-xs outline-none focus:ring-1 focus:ring-blue-500"
                                                />
                                                <div className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                                    <Box size={12} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Alignment (Align Items) */}
                                    <div className="space-y-1">
                                        <label className="text-[10px] text-gray-500 uppercase font-bold px-1">Align (Cross Axis)</label>
                                        <div className="flex bg-gray-50 border border-gray-200 p-1 rounded gap-1">
                                            {[
                                                { value: 'start', icon: AlignLeft },
                                                { value: 'center', icon: AlignCenter },
                                                { value: 'end', icon: AlignRight },
                                                { value: 'stretch', icon: StretchHorizontal }
                                            ].map(({ value, icon: Icon }) => (
                                                <button
                                                    key={value}
                                                    onClick={() => handleChange('align', value)}
                                                    className={clsx(
                                                        "flex-1 py-1 flex items-center justify-center rounded hover:bg-white hover:shadow-sm transition-all",
                                                        selectedElement.align === value ? "bg-white shadow-sm text-blue-600" : "text-gray-400"
                                                    )}
                                                    title={`Align ${value}`}
                                                >
                                                    <Icon size={14} className={selectedElement.layout === 'horizontal' ? 'rotate-0' : '-rotate-90'} />
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Justify (Main Axis) */}
                                    <div className="space-y-1">
                                        <label className="text-[10px] text-gray-500 uppercase font-bold px-1">Distribute (Main Axis)</label>
                                        <div className="flex bg-gray-50 border border-gray-200 p-1 rounded gap-1">
                                            {[
                                                { value: 'start', icon: AlignLeft },
                                                { value: 'center', icon: AlignCenter },
                                                { value: 'end', icon: AlignRight },
                                                { value: 'space-between', icon: ArrowLeftRight }
                                            ].map(({ value, icon: Icon }) => (
                                                <button
                                                    key={value}
                                                    onClick={() => handleChange('justify', value)}
                                                    className={clsx(
                                                        "flex-1 py-1 flex items-center justify-center rounded hover:bg-white hover:shadow-sm transition-all",
                                                        selectedElement.justify === value ? "bg-white shadow-sm text-blue-600" : "text-gray-400"
                                                    )}
                                                    title={value}
                                                >
                                                    <Icon size={14} className={selectedElement.layout === 'horizontal' || value === 'space-between' ? 'rotate-0' : '-rotate-90'} />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                        <div className="h-px bg-gray-100 my-4" />
                    </section>
                )}

                {/* Layout Section */}
                <section>
                    <h3 className="text-xs font-semibold text-gray-900 mb-3">Layout</h3>

                    {/* Flex Child Settings (Resizing) */}
                    {isParentFlex && (
                        <div className="mb-3 space-y-1">
                            <label className="text-[10px] text-gray-500 uppercase font-bold px-1">Resizing (Flex)</label>
                            <div className="flex bg-gray-100 rounded p-1 gap-1">
                                <button
                                    onClick={() => updateElement(selectedElement.id, { flexGrow: 0 })}
                                    className={clsx(
                                        "flex-1 py-1.5 flex items-center justify-center rounded transition-colors",
                                        !selectedElement.flexGrow ? "bg-white shadow-sm text-blue-600" : "text-gray-500 hover:text-gray-700"
                                    )}
                                    title="Fixed Width"
                                >
                                    <span className="text-[10px] font-medium">Fixed</span>
                                </button>
                                <button
                                    onClick={() => updateElement(selectedElement.id, { flexGrow: 1 })}
                                    className={clsx(
                                        "flex-1 py-1.5 flex items-center justify-center rounded transition-colors",
                                        selectedElement.flexGrow === 1 ? "bg-white shadow-sm text-blue-600" : "text-gray-500 hover:text-gray-700"
                                    )}
                                    title="Fill Container"
                                >
                                    <span className="text-[10px] font-medium">Fill</span>
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                            <label className="text-[10px] text-gray-500 uppercase font-bold px-1">X</label>
                            <input
                                type="number"
                                value={Math.round(selectedElement.x)}
                                onChange={(e) => handleChange('x', Number(e.target.value))}
                                className="w-full bg-gray-50 border border-gray-200 rounded p-2 text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] text-gray-500 uppercase font-bold px-1">Y</label>
                            <input
                                type="number"
                                value={Math.round(selectedElement.y)}
                                onChange={(e) => handleChange('y', Number(e.target.value))}
                                className="w-full bg-gray-50 border border-gray-200 rounded p-2 text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] text-gray-500 uppercase font-bold px-1">Width</label>
                            <input
                                type="number"
                                value={Math.round(selectedElement.width)}
                                onChange={(e) => handleChange('width', Number(e.target.value))}
                                className="w-full bg-gray-50 border border-gray-200 rounded p-2 text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] text-gray-500 uppercase font-bold px-1">Height</label>
                            <input
                                type="number"
                                value={Math.round(selectedElement.height)}
                                onChange={(e) => handleChange('height', Number(e.target.value))}
                                className="w-full bg-gray-50 border border-gray-200 rounded p-2 text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                        </div>
                        {/* Rotation */}
                        <div className="space-y-1">
                            <label className="text-[10px] text-gray-500 uppercase font-bold px-1">Rotation</label>
                            <div className="relative group">
                                <input
                                    type="number"
                                    value={Math.round(selectedElement.rotation || 0)}
                                    onChange={(e) => handleChange('rotation', Number(e.target.value))}
                                    className="w-full bg-gray-50 border border-gray-200 rounded p-2 pl-8 text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                />
                                <div className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                    <RotateCw size={12} />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <div className="h-px bg-gray-100" />

                {/* Style Section */}
                <section>
                    <h3 className="text-xs font-semibold text-gray-900 mb-3">Style</h3>
                    <div className="space-y-3">
                        <div className="space-y-1">
                            <label className="text-[10px] text-gray-500 uppercase font-bold px-1">Fill</label>
                            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded p-1.5 focus-within:ring-1 focus-within:ring-blue-500">
                                <input
                                    type="color"
                                    value={selectedElement.fill === 'transparent' ? '#ffffff' : selectedElement.fill}
                                    onChange={(e) => handleChange('fill', e.target.value)}
                                    className="w-6 h-6 rounded border border-gray-200 cursor-pointer flex-none"
                                />
                                <input
                                    type="text"
                                    value={selectedElement.fill}
                                    onChange={(e) => handleChange('fill', e.target.value)}
                                    className="w-full bg-transparent text-xs outline-none text-gray-600 font-mono"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Image Upload Section */}
                {selectedElement.type === 'image' && (
                    <>
                        <div className="h-px bg-gray-100" />
                        <section>
                            <h3 className="text-xs font-semibold text-gray-900 mb-3">Image</h3>
                            <div className="space-y-2">
                                {selectedElement.imageSrc && (
                                    <div className="w-full aspect-video bg-gray-100 rounded-md overflow-hidden border border-gray-200">
                                        <img src={selectedElement.imageSrc} alt="Preview" className="w-full h-full object-cover" />
                                    </div>
                                )}
                                <label className="flex items-center justify-center gap-2 px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-md cursor-pointer transition-colors text-xs font-medium">
                                    <Upload size={14} />
                                    {selectedElement.imageSrc ? 'Change Image' : 'Upload Image'}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (!file) return;
                                            const reader = new FileReader();
                                            reader.onload = (event) => {
                                                const base64 = event.target?.result as string;
                                                handleChange('imageSrc', base64);
                                            };
                                            reader.readAsDataURL(file);
                                        }}
                                    />
                                </label>
                            </div>
                        </section>
                    </>
                )}

                {(selectedElement.type === 'chart' || selectedElement.type === 'table') && (
                    <>
                        <div className="h-px bg-gray-100" />
                        <section>
                            <h3 className="text-xs font-semibold text-gray-900 mb-3">Data</h3>
                            <div className="space-y-1">
                                <label className="text-[10px] text-gray-500 uppercase font-bold px-1">
                                    {selectedElement.type === 'chart' ? 'JSON Data' : 'Table Config'}
                                </label>
                                <textarea
                                    value={JSON.stringify(selectedElement.data || {}, null, 2)}
                                    onChange={(e) => {
                                        try {
                                            const data = JSON.parse(e.target.value);
                                            handleChange('data', data);
                                        } catch (err) {
                                            // invalid json, ignore or handle better in real app
                                        }
                                    }}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-md p-2 text-[10px] font-mono outline-none resize-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-700 min-h-[120px]"
                                    placeholder="{ ... }"
                                />
                                {/* File Upload for Chart/Table */}
                                <div className="mt-2">
                                    <label className="flex items-center gap-2 px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-md cursor-pointer transition-colors text-xs font-medium">
                                        <Upload size={14} />
                                        Upload {selectedElement.type === 'chart' ? 'CSV/JSON' : 'CSV'}
                                        <input
                                            type="file"
                                            accept={selectedElement.type === 'chart' ? '.csv,.json' : '.csv'}
                                            className="hidden"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (!file) return;
                                                const reader = new FileReader();
                                                reader.onload = (event) => {
                                                    const content = event.target?.result as string;
                                                    if (file.name.endsWith('.json')) {
                                                        try {
                                                            const data = JSON.parse(content);
                                                            handleChange('data', data);
                                                        } catch (err) {
                                                            alert('Invalid JSON file');
                                                        }
                                                    } else if (file.name.endsWith('.csv')) {
                                                        // Simple CSV parsing
                                                        const lines = content.split('\n').filter(l => l.trim());
                                                        if (selectedElement.type === 'chart') {
                                                            const values = lines.slice(1).map(l => parseFloat(l.split(',')[1]) || 0);
                                                            handleChange('data', { values });
                                                        } else {
                                                            handleChange('data', { rows: lines.map(l => l.split(',')) });
                                                        }
                                                    }
                                                };
                                                reader.readAsText(file);
                                            }}
                                        />
                                    </label>
                                </div>
                            </div>
                        </section>
                    </>
                )}

                {selectedElement.type === 'text' && (
                    <>
                        <div className="h-px bg-gray-100" />
                        <section>
                            <h3 className="text-xs font-semibold text-gray-900 mb-3">Tipografi</h3>
                            <div className="space-y-1">
                                <label className="text-[10px] text-gray-500 uppercase font-bold px-1">Content</label>
                                <textarea
                                    value={selectedElement.content}
                                    onChange={(e) => handleChange('content', e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-md p-2 text-sm outline-none resize-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-700 min-h-[80px]"
                                    placeholder="Type here..."
                                />
                            </div>
                        </section>
                    </>
                )}
            </div>
        </div>
    );
};
