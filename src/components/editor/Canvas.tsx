import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useEditor } from '../../state/EditorContext';
import { SortableCanvasItem } from './SortableCanvasItem';
import { cn } from '../../lib/utils';

export const Canvas: React.FC = () => {
    const { state, dispatch } = useEditor();
    const { setNodeRef, isOver } = useDroppable({
        id: 'canvas-droppable',
    });

    const handleBackgroundClick = () => {
        dispatch({ type: 'SELECT_ELEMENT', payload: null });
    };

    const getCanvasWidth = () => {
        switch (state.previewMode) {
            case 'mobile': return 'max-w-[375px]';
            case 'tablet': return 'max-w-[768px]';
            default: return 'max-w-4xl';
        }
    };

    return (
        <div
            className="flex-1 h-full bg-gray-50 overflow-y-auto p-4 md:p-8 transition-all duration-300 scrollbar-hide"
            onClick={handleBackgroundClick}
        >
            <div
                ref={setNodeRef}
                className={cn(
                    "mx-auto min-h-[800px] bg-white shadow-2xl border border-gray-100 p-8 transition-all duration-300 relative",
                    getCanvasWidth(),
                    isOver && "bg-blue-50/50 border-blue-200 ring-4 ring-blue-500/10"
                )}
            >
                {/* Device Indicator */}
                <div className="absolute -top-6 left-0 right-0 flex justify-center">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1 rounded-full border border-gray-200">
                        {state.previewMode} View
                    </span>
                </div>

                <SortableContext
                    items={state.elements.map((el) => el.id)}
                    strategy={verticalListSortingStrategy}
                >
                    {state.elements.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400">
                            <p className="text-lg">Drag components here</p>
                        </div>
                    ) : (
                        state.elements.map((element) => (
                            <SortableCanvasItem key={element.id} element={element} />
                        ))
                    )}
                </SortableContext>
            </div>
        </div>
    );
};
