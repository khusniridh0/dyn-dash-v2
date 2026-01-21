import React from 'react';
import { Undo, Redo, Save, ChevronRight } from 'lucide-react'; // Added icons
import { useCanvasStore } from '../../store/canvasStore';

export const Header: React.FC = () => {
    const { undo, redo, saveState, past, future } = useCanvasStore();

    return (
        <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4">
            {/* Left: Branding & Breadcrumbs */}
            <div className="flex items-center gap-3">
                <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                        <h1 className="font-semibold text-gray-800 text-sm">Main Dashboard</h1>
                        <span className="px-1.5 py-0.5 bg-gray-100 text-[10px] text-gray-500 rounded-full">v100.0</span>
                    </div>
                </div>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-1">
                <div className="flex items-center gap-0.5 mr-4 bg-gray-50 rounded-lg border border-gray-100">
                    <button
                        onClick={() => undo()}
                        disabled={past.length === 0}
                        className="p-1.5 text-gray-500 hover:text-gray-800 hover:bg-white rounded-md transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Undo (Ctrl+Z)"
                    >
                        <Undo size={16} />
                    </button>
                    <button
                        onClick={() => redo()}
                        disabled={future.length === 0}
                        className="p-1.5 text-gray-500 hover:text-gray-800 hover:bg-white rounded-md transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Redo (Ctrl+Y)"
                    >
                        <Redo size={16} />
                    </button>
                </div>

                <button
                    onClick={() => saveState()}
                    className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm text-xs font-medium"
                    title="Save"
                >
                    <Save size={16} />
                    <span>Save</span>
                </button>
            </div>
        </div>
    );
};
