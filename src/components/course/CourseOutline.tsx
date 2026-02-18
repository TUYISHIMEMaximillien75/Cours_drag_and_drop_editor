import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCourse } from '../../state/CourseContext';
import { List, Plus, Home, Download, FileJson } from 'lucide-react';
import { generateCourseExport } from '../../lib/htmlGenerator';
import { serializeFullCourse } from '../../lib/serialization';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { SortableTopicItem } from './SortableTopicItem';

export const CourseOutline: React.FC = () => {
    const { state, dispatch } = useCourse();
    const navigate = useNavigate();
    const [newTopicTitle, setNewTopicTitle] = useState('');

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleAddTopic = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Adding topic:", newTopicTitle);
        if (!newTopicTitle.trim()) {
            console.log("Empty title, ignoring.");
            return;
        }
        dispatch({ type: 'ADD_TOPIC', payload: { title: newTopicTitle } });
        setNewTopicTitle('');
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            const oldIndex = state.topics.findIndex((t) => t.id === active.id);
            const newIndex = state.topics.findIndex((t) => t.id === over.id);

            const newTopics = arrayMove(state.topics, oldIndex, newIndex);
            dispatch({ type: 'REORDER_TOPICS', payload: newTopics });
        }
    };

    const handleExport = () => {
        const html = generateCourseExport(state);
        const fileName = (state.metadata.title || 'course-export').toLowerCase().replace(/\s+/g, '-');

        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${fileName}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleSaveJSON = () => {
        const serialized = serializeFullCourse(state);
        const json = JSON.stringify(serialized, null, 2);
        const fileName = (state.metadata.title || 'course-data').toLowerCase().replace(/\s+/g, '-');

        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${fileName}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        console.log("Full Course Serialized:", serialized);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Header */}
            <header className="h-20 bg-white border-b border-gray-200 px-8 flex items-center justify-between shadow-sm sticky top-0 z-20">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/create-course')}
                        className="p-2 hover:bg-gray-100 rounded-full text-gray-400 transition-colors border-none bg-transparent cursor-pointer"
                        title="Back to Metadata"
                    >
                        <Home size={20} />
                    </button>
                    <div>
                        <h1 className="font-bold text-xl text-gray-800 leading-none">{state.metadata.title || 'Untitled Course'}</h1>
                        <p className="text-gray-400 text-sm mt-1">{state.metadata.category || 'No Category'} • {state.metadata.level}</p>
                    </div>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={handleSaveJSON}
                        className="flex items-center gap-2 px-6 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-all border-none bg-transparent cursor-pointer active:scale-95"
                    >
                        <FileJson size={18} />
                        Save JSON
                    </button>
                    <button
                        onClick={handleExport}
                        disabled={state.topics.length === 0}
                        className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg active:scale-95 disabled:opacity-50 disabled:hover:bg-blue-600 disabled:active:scale-100 border-none cursor-pointer"
                    >
                        <Download size={18} />
                        Export HTML
                    </button>
                </div>
            </header>

            <main className="flex-1 p-12 max-w-4xl mx-auto w-full">
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-100 text-blue-600 p-2 rounded-lg">
                            <List size={24} />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-800">Course Outline</h2>
                    </div>
                    <span className="text-gray-400 font-medium">{state.topics.length} Topics Total</span>
                </div>

                {/* Add Topic Form */}
                <form onSubmit={handleAddTopic} className="mb-12 flex gap-3">
                    <input
                        type="text"
                        value={newTopicTitle}
                        onChange={(e) => setNewTopicTitle(e.target.value)}
                        placeholder="Enter topic title... (e.g. Introduction to React)"
                        className="flex-1 px-5 py-4 bg-white border border-gray-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-blue-500 transition-all outline-none text-gray-700"
                    />
                    <button
                        type="submit"
                        className="px-8 py-4 bg-gray-900 text-white rounded-2xl font-bold flex items-center gap-2 hover:bg-blue-600 transition-all shadow-md active:scale-95 border-none cursor-pointer"
                    >
                        <Plus size={20} />
                        Add Topic
                    </button>
                </form>

                {/* Topic List */}
                <div className="space-y-4">
                    {state.topics.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-200">
                            <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Plus size={32} className="text-gray-300" />
                            </div>
                            <p className="text-gray-400 font-medium">No topics added yet. Start by adding your first milestone!</p>
                        </div>
                    ) : (
                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleDragEnd}
                        >
                            <SortableContext
                                items={state.topics.map(t => t.id)}
                                strategy={verticalListSortingStrategy}
                            >
                                <div className="space-y-4">
                                    {state.topics.map((topic, index) => (
                                        <SortableTopicItem
                                            key={topic.id}
                                            topic={topic}
                                            index={index}
                                            onEdit={(id) => navigate(`/editor/${id}`)}
                                            onDelete={(id) => dispatch({ type: 'DELETE_TOPIC', payload: id })}
                                            onPreview={(id) => navigate(`/preview/${id}`)}
                                        />
                                    ))}
                                </div>
                            </SortableContext>
                        </DndContext>
                    )}
                </div>
            </main>
        </div>
    );
};
