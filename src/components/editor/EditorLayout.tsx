import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCourse } from '../../state/CourseContext';
import {
    DndContext,
    DragOverlay,
    useSensor,
    useSensors,
    PointerSensor,
    defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import type {
    DragStartEvent,
    DragEndEvent,
    DropAnimation,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { Sidebar } from './Sidebar';
import { Canvas } from './Canvas';
import { PropertiesPanel } from './PropertiesPanel';
import { useEditor } from '../../state/EditorContext';
import { generateId } from '../../lib/utils';
import type { ElementType, EditorElement } from '../../state/types';
import { Type, Image, Video, Layout, Star, List } from 'lucide-react';
import { cn } from '../../lib/utils';
import { TopBar } from './TopBar';
import { TemplateGallery } from './TemplateGallery';
import { SortableCanvasItem } from './SortableCanvasItem';

const dropAnimation: DropAnimation = {
    sideEffects: defaultDropAnimationSideEffects({
        styles: {
            active: {
                opacity: '0.5',
            },
        },
    }),
};

export const EditorLayout: React.FC = () => {
    const { topicId } = useParams<{ topicId: string }>();
    const navigate = useNavigate();
    const { state: courseState } = useCourse();
    const { state, dispatch } = useEditor();

    // Sync topic content to editor on load
    useEffect(() => {
        const topic = courseState.topics.find(t => t.id === topicId);
        if (topic) {
            try {
                const elements = JSON.parse(topic.layoutJSON);
                dispatch({ type: 'LOAD_STATE', payload: { elements } });
            } catch (e) {
                console.error("Failed to parse topic layout", e);
                dispatch({ type: 'LOAD_STATE', payload: { elements: [] } });
            }
        }
    }, [topicId, courseState.topics]);

    if (!topicId || !courseState.topics.find(t => t.id === topicId)) {
        return (
            <div className="h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">Topic not found</h2>
                    <button onClick={() => navigate('/course-outline')} className="px-6 py-2 bg-blue-600 text-white rounded-lg">Return to Outline</button>
                </div>
            </div>
        );
    }
    const [activeSidebarItem, setActiveSidebarItem] = useState<ElementType | null>(null);
    const [activeCanvasItem, setActiveCanvasItem] = useState<EditorElement | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5,
            },
        })
    );

    const handleDragStart = (event: DragStartEvent) => {
        if (event.active.data.current?.isSidebarItem) {
            setActiveSidebarItem(event.active.data.current.type as ElementType);
        } else {
            // It's a canvas item
            const element = state.elements.find((el) => el.id === event.active.id);
            if (element) {
                setActiveCanvasItem(element);
            }
        }
    };

    const handleDragOver = () => {
        // const { active, over } = event;
        // If dragging from sidebar to no where, do nothing special
        // If dragging sortable item, the SortableContext handles the visuals via logic in Canvas usually, but here we just need to ensure we don't crash
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        setActiveSidebarItem(null);
        setActiveCanvasItem(null);

        if (!over) return;

        // Handle Sidebar Item Drop
        if (active.data.current?.isSidebarItem) {
            const type = active.data.current.type as ElementType;
            // If dropped over the canvas (droppable container)
            if (over.id === 'canvas-droppable' || state.elements.some(el => el.id === over.id)) {

                const newElement: EditorElement = {
                    id: generateId(),
                    type,
                    content: type === 'text' ? 'New Text' : '',
                    style: {
                        padding: type === 'hero' ? '40px' : '10px',
                        margin: '5px',
                        backgroundColor: type === 'container' ? '#f9fafb' : 'transparent',
                        textAlign: type === 'hero' ? 'center' : 'left',
                        width: '100%',
                    },
                };

                if (type === 'hero') {
                    newElement.content = 'Big Awesome Title\nSmall interesting subtitle goes here';
                } else if (type === 'list') {
                    newElement.content = 'Item 1,Item 2,Item 3';
                }

                // If dropped over a specific item, insert it there? For now, just add to end or specific calculation could be done.
                // But simpliest is just add to list.
                // If complex sorting index is needed, we need to find the index of over.id

                let newElements = [...state.elements];

                if (over.id !== 'canvas-droppable') {
                    // Dropped over another item
                    const overIndex = state.elements.findIndex((el) => el.id === over.id);
                    newElements.splice(overIndex + 1, 0, newElement);
                    // This actually requires more complex logic because DragEnd doesn't give "over" index nicely for non-sortable to sortable.
                    // But let's try just append for now if dropped on canvas, and try to insert if dropped on item.
                    dispatch({ type: 'ADD_ELEMENT', payload: newElement }); // This reducer just appends. 
                    // We need a proper INSERT action to be precise, but for now let's use REORDER to fix it?

                    // Actually, let's just append for simplicity in receiving sidebar items, or improve logic.
                    // Better UX: Insert at the index of `over` item.

                    // We will use a dedicated INSERT_AT action or just manipulate the array and use REORDER
                    // Let's manually do it here and use REORDER
                    const finalElements = [...state.elements];
                    finalElements.splice(overIndex + 1, 0, newElement);
                    dispatch({ type: 'REORDER_ELEMENTS', payload: finalElements });
                    dispatch({ type: 'SELECT_ELEMENT', payload: newElement.id });
                } else {
                    dispatch({ type: 'ADD_ELEMENT', payload: newElement });
                }
            }
        }

        // Handle Sortable Item Reorder
        if (active.id !== over.id && !active.data.current?.isSidebarItem) {
            const oldIndex = state.elements.findIndex((el) => el.id === active.id);
            const newIndex = state.elements.findIndex((el) => el.id === over.id);

            if (oldIndex !== -1 && newIndex !== -1) {
                dispatch({
                    type: 'REORDER_ELEMENTS',
                    payload: arrayMove(state.elements, oldIndex, newIndex),
                });
            }
        } else if (active.id === over.id && !active.data.current?.isSidebarItem) {
            // Select if dropped in same place
            dispatch({ type: 'SELECT_ELEMENT', payload: active.id as string });
        }
    };

    // Helper to get icon for overlay
    const getIcon = (type: string) => {
        switch (type) {
            case 'text': return <Type size={18} />;
            case 'image': return <Image size={18} />;
            case 'video': return <Video size={18} />;
            case 'container': return <Layout size={18} />;
            case 'hero': return <Star size={18} />;
            case 'list': return <List size={18} />;
            default: return null;
        }
    }


    return (
        <DndContext
            sensors={sensors}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
        >
            {state.view === 'templates' && <TemplateGallery />}

            <div className={cn(
                "flex flex-col h-screen overflow-hidden transition-all duration-500",
                state.view === 'templates' ? "opacity-0 pointer-events-none scale-95 blur-sm" : "opacity-100 scale-100 blur-0"
            )}>
                <TopBar />
                <div className="flex flex-1 overflow-hidden">
                    <Sidebar />
                    <Canvas />
                    <PropertiesPanel />
                </div>
            </div>

            <DragOverlay dropAnimation={dropAnimation}>
                {activeSidebarItem ? (
                    <div className="flex items-center gap-3 p-4 bg-white border-2 border-blue-500 rounded-xl shadow-2xl scale-110 rotate-2 transition-transform cursor-grabbing z-50">
                        {getIcon(activeSidebarItem)}
                        <span className="font-bold text-blue-600 truncate max-w-[150px]">
                            {activeSidebarItem === 'text' ? 'New Text Block' : `New ${activeSidebarItem.charAt(0).toUpperCase() + activeSidebarItem.slice(1)}`}
                        </span>
                    </div>
                ) : null}
                {activeCanvasItem ? (
                    <div className="opacity-90 scale-[1.02] shadow-2xl rounded-lg overflow-hidden border-2 border-blue-400/50 bg-white cursor-grabbing z-50 pointer-events-none">
                        <SortableCanvasItem element={activeCanvasItem} />
                    </div>
                ) : null}
            </DragOverlay>
        </DndContext>
    );
};
