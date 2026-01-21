import React from 'react';
import { Sidebar } from './Sidebar';
import { useCanvasStore } from '../../store/canvasStore';
import { Toolbar } from './Toolbar';
import { PropertiesPanel } from './PropertiesPanel';
import { Canvas } from '../canvas/Canvas';

import { Header } from './Header';

export const MainLayout: React.FC = () => {
    const { selectedIds } = useCanvasStore();

    return (
        <div className="flex flex-col h-screen w-screen bg-gray-50 overflow-hidden">
            <Header />
            {/* Top Bar (Toolbar - Fixed Bottom) */}
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
                <Toolbar />
            </div>

            <div className="flex flex-1 overflow-hidden">
                {/* Left Sidebar */}
                <div className="w-72 border-r border-gray-200 bg-white flex-none z-10">
                    <Sidebar />
                </div>

                {/* Center Canvas */}
                <div className="flex-1 relative bg-gray-100 overflow-hidden">
                    <Canvas />
                </div>

                {/* Right Sidebar */}
                {selectedIds.length > 0 && (
                    <div className="w-72 border-l border-gray-200 bg-white flex-none z-10">
                        <PropertiesPanel />
                    </div>
                )}
            </div>
        </div>
    );
};
