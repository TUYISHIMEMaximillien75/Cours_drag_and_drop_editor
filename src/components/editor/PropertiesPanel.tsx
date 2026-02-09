import React from 'react';
import { useEditor } from '../../state/EditorContext';
import { X } from 'lucide-react';

export const PropertiesPanel: React.FC = () => {

    const { state, dispatch } = useEditor();
    const selectedElement = state.elements.find(el => el.id === state.selectedElementId);

    if (!selectedElement) {
        return (
            <div className="w-80 bg-gray-100 p-4 border-l border-gray-200 h-full overflow-y-auto">
                <div className="text-center text-gray-500 mt-10">
                    <p>Select an element to edit properties</p>
                </div>
            </div>
        );
    }

    const handleStyleChange = (property: string, value: any) => {
        dispatch({
            type: 'UPDATE_ELEMENT',
            payload: {
                id: selectedElement.id,
                style: { ...selectedElement.style, [property]: value },
            },
        });
    };

    const handleContentChange = (value: string) => {
        dispatch({
            type: 'UPDATE_ELEMENT',
            payload: {
                id: selectedElement.id,
                style: selectedElement.style,
                content: value,
            },
        });
    }

    const handleDelete = () => {
        dispatch({ type: 'DELETE_ELEMENT', payload: selectedElement.id });
    }

    return (
        <div className="w-80 bg-white p-4 border-l border-gray-200 h-full overflow-y-auto shadow-xl z-20">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Properties</h2>
                <button onClick={() => dispatch({ type: 'SELECT_ELEMENT', payload: null })} className="text-gray-400 hover:text-gray-600">
                    <X size={18} />
                </button>
            </div>

            <div className="space-y-6">

                {/* Content Editor */}
                {(selectedElement.type === 'text' || selectedElement.type === 'image' || selectedElement.type === 'video') && (
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-gray-600">Content</label>
                        {selectedElement.type === 'text' ? (
                            <textarea
                                className="w-full text-sm border border-gray-300 rounded p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                rows={3}
                                value={selectedElement.content || ''}
                                onChange={(e) => handleContentChange(e.target.value)}
                            />
                        ) : (
                            <div className="space-y-2">
                                <input
                                    type="text"
                                    className="w-full text-sm border border-gray-300 rounded p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    value={selectedElement.content || ''}
                                    onChange={(e) => handleContentChange(e.target.value)}
                                    placeholder={`Enter ${selectedElement.type} URL or path`}
                                />
                                <div className="flex items-center gap-2">
                                    <label className="flex-1 cursor-pointer bg-blue-50 hover:bg-blue-100 text-blue-600 text-[10px] font-bold py-2 px-3 rounded text-center transition-colors border border-blue-200">
                                        Upload Local File
                                        <input
                                            type="file"
                                            className="hidden"
                                            accept={selectedElement.type === 'image' ? "image/*" : "video/*"}
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    // In a real app we'd upload here. 
                                                    // For this demo, we'll use the filename as if it was in /public/uploads/
                                                    handleContentChange(`/uploads/${file.name}`);
                                                    alert(`File "${file.name}" would be uploaded to /public/uploads/ in a production environment.`);
                                                }
                                            }}
                                        />
                                    </label>
                                </div>
                            </div>
                        )}
                    </div>
                )}


                <div className="space-y-2">
                    <label className="text-xs font-semibold text-gray-600">Spacing</label>
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <span className="text-xs text-gray-400 block mb-1">Padding</span>
                            <input
                                type="text"
                                className="w-full text-sm border border-gray-300 rounded p-2"
                                value={selectedElement.style.padding || ''}
                                onChange={(e) => handleStyleChange('padding', e.target.value)}
                                placeholder="0px"
                            />
                        </div>
                        <div>
                            <span className="text-xs text-gray-400 block mb-1">Margin</span>
                            <input
                                type="text"
                                className="w-full text-sm border border-gray-300 rounded p-2"
                                value={selectedElement.style.margin || ''}
                                onChange={(e) => handleStyleChange('margin', e.target.value)}
                                placeholder="0px"
                            />
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-semibold text-gray-600">Typography</label>
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <span className="text-xs text-gray-400 block mb-1">Font Size</span>
                            <input
                                type="text"
                                className="w-full text-sm border border-gray-300 rounded p-2"
                                value={selectedElement.style.fontSize || ''}
                                onChange={(e) => handleStyleChange('fontSize', e.target.value)}
                                placeholder="16px"
                            />
                        </div>
                        <div>
                            <span className="text-xs text-gray-400 block mb-1">Color</span>
                            <input
                                type="color"
                                className="w-full h-9 border border-gray-300 rounded p-1 cursor-pointer"
                                value={(selectedElement.style.color as string) || '#000000'}
                                onChange={(e) => handleStyleChange('color', e.target.value)}
                            />
                        </div>
                        <div>
                            <span className="text-xs text-gray-400 block mb-1">Align</span>
                            <select
                                className="w-full text-sm border border-gray-300 rounded p-2"
                                value={selectedElement.style.textAlign || 'left'}
                                onChange={(e) => handleStyleChange('textAlign', e.target.value)}
                            >
                                <option value="left">Left</option>
                                <option value="center">Center</option>
                                <option value="right">Right</option>
                            </select>
                        </div>
                        <div>
                            <span className="text-xs text-gray-400 block mb-1">Font Weight</span>
                            <select
                                className="w-full text-sm border border-gray-300 rounded p-2"
                                value={selectedElement.style.fontWeight || 'normal'}
                                onChange={(e) => handleStyleChange('fontWeight', e.target.value)}
                            >
                                <option value="normal">Normal</option>
                                <option value="bold">Bold</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-semibold text-gray-600">Appearance</label>
                    <div>
                        <span className="text-xs text-gray-400 block mb-1">Background Color</span>
                        <div className="flex gap-2">
                            <input
                                type="color"
                                className="w-10 h-9 border border-gray-300 rounded p-1 cursor-pointer"
                                value={(selectedElement.style.backgroundColor as string) || '#ffffff'}
                                onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
                            />
                            <button
                                onClick={() => handleStyleChange('backgroundColor', 'transparent')}
                                className="text-xs px-2 py-1 bg-gray-100 rounded hover:bg-gray-200"
                            >
                                Transparent
                            </button>
                        </div>

                    </div>
                </div>

                <div className="pt-6 border-t border-gray-200">
                    <button
                        onClick={handleDelete}
                        className="w-full py-2 bg-red-50 text-red-600 rounded hover:bg-red-100 text-sm font-medium transition-colors"
                    >
                        Delete Element
                    </button>
                </div>

            </div>
        </div>
    );
};
