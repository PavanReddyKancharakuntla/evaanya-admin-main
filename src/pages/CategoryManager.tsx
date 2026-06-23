import React, { useState, useEffect } from 'react';
import { Plus, GripVertical, RefreshCw, ChevronDown, ChevronRight, X, Database, Trash2 } from 'lucide-react';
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
    horizontalListSortingStrategy,
    useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import {
    getAllRoomConfigs,
    saveRoomConfig,
    seedRoomConfigs,
    updateRoomCategories,
    deleteRoomConfig,
} from '../lib/roomCategoryService';
import type { RoomConfig } from '../lib/roomCategoryService';

// Sortable Room Item Component
const SortableRoomItem = ({
    room,
    isExpanded,
    toggleRoom,
    handleToggleRoomActive,
    handleDeleteRoom,
    handleAddCategory,
    newCategory,
    setNewCategory,
    saving,
    children
}: any) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: room.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : 1,
        opacity: isDragging ? 0.5 : 1
    };

    return (
        <div ref={setNodeRef} style={style} className={'border rounded-xl overflow-hidden mb-3 ' + (room.isActive ? 'border-gray-200 bg-white' : 'border-gray-100 bg-gray-50')}>
            <div className="flex items-center gap-3 p-4">
                <div {...attributes} {...listeners} className="cursor-grab hover:text-gray-600 text-gray-300">
                    <GripVertical className="w-5 h-5" />
                </div>
                <button
                    onClick={() => toggleRoom(room.id)}
                    className="flex items-center gap-2 flex-1 text-left"
                >
                    {isExpanded ? <ChevronDown className="w-5 h-5 text-gray-400" /> : <ChevronRight className="w-5 h-5 text-gray-400" />}
                    <span className={'font-medium ' + (room.isActive ? 'text-ink' : 'text-gray-400')}>{room.name}</span>
                    <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded ml-2">{room.categories.length} categories</span>
                    {!room.isActive && <span className="text-xs px-2 py-0.5 bg-gray-200 text-gray-500 rounded">Hidden</span>}
                </button>
                <button
                    onClick={() => handleToggleRoomActive(room.id)}
                    className={'text-xs px-3 py-1 rounded-lg ' + (room.isActive ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-200 text-gray-600 hover:bg-gray-300')}
                >
                    {room.isActive ? 'Active' : 'Hidden'}
                </button>
                <button
                    onClick={() => {
                        if (window.confirm('Are you sure you want to delete this room? This cannot be undone.')) {
                            handleDeleteRoom(room.id);
                        }
                    }}
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete Room"
                >
                    <Trash2 className="w-4 h-4" />
                </button>
            </div>

            {isExpanded && (
                <div className="px-4 pb-4 pt-0 pl-12">
                    {children}

                    <div className="flex gap-2 mt-3">
                        <input
                            type="text"
                            value={newCategory[room.id] || ''}
                            onChange={(e) => setNewCategory({ ...newCategory, [room.id]: e.target.value })}
                            placeholder="Add new category..."
                            className="flex-1 px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent"
                            onKeyPress={(e) => e.key === 'Enter' && handleAddCategory(room.id)}
                        />
                        <button
                            onClick={() => handleAddCategory(room.id)}
                            disabled={saving || !newCategory[room.id]?.trim()}
                            className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50"
                        >
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

// Sortable Category Item Component
const SortableCategoryItem = ({ id, category, roomId, onRemove }: any) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1
    };

    return (
        <div ref={setNodeRef} style={style} className="flex items-center gap-2 px-3 py-1.5 bg-accent/10 text-accent rounded-lg group">
            <div {...attributes} {...listeners} className="cursor-grab">
                <GripVertical className="w-3 h-3 text-accent/50" />
            </div>
            <span className="text-sm">{category}</span>
            <button
                onClick={() => onRemove(roomId, category)}
                className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500"
                title="Remove category"
            >
                <X className="w-3 h-3" />
            </button>
        </div>
    );
};

export const CategoryManager: React.FC = () => {
    const [rooms, setRooms] = useState<RoomConfig[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [seeding, setSeeding] = useState(false);
    const [expandedRooms, setExpandedRooms] = useState<string[]>([]);
    const [newCategory, setNewCategory] = useState<Record<string, string>>({});
    const [editingRoom, setEditingRoom] = useState<string | null>(null);
    const [newRoomName, setNewRoomName] = useState('');
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const fetchRooms = async () => {
        setLoading(true);
        try {
            const data = await getAllRoomConfigs();
            setRooms(data);
            setExpandedRooms(data.map(r => r.id));
        } catch (error) {
            console.error('Error fetching rooms:', error);
            setMessage({ type: 'error', text: 'Failed to load room configurations' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRooms();
    }, []);

    const handleSeedDefaults = async () => {
        setSeeding(true);
        try {
            await seedRoomConfigs();
            await fetchRooms();
            setMessage({ type: 'success', text: 'Default room configurations loaded!' });
        } catch (error) {
            console.error('Error seeding:', error);
            setMessage({ type: 'error', text: 'Failed to seed default configurations' });
        } finally {
            setSeeding(false);
        }
    };

    const toggleRoom = (roomId: string) => {
        if (expandedRooms.includes(roomId)) {
            setExpandedRooms(expandedRooms.filter(id => id !== roomId));
        } else {
            setExpandedRooms([...expandedRooms, roomId]);
        }
    };

    const handleAddCategory = async (roomId: string) => {
        const category = newCategory[roomId]?.trim();
        if (!category) return;
        const room = rooms.find(r => r.id === roomId);
        if (!room) return;
        if (room.categories.includes(category)) {
            setMessage({ type: 'error', text: 'Category already exists in this room' });
            return;
        }
        setSaving(true);
        try {
            const updatedCategories = [...room.categories, category];
            await updateRoomCategories(roomId, updatedCategories);
            setRooms(rooms.map(r => r.id === roomId ? { ...r, categories: updatedCategories } : r));
            setNewCategory({ ...newCategory, [roomId]: '' });
            setMessage({ type: 'success', text: 'Category added' });
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to add category' });
        } finally {
            setSaving(false);
        }
    };

    const handleRemoveCategory = async (roomId: string, category: string) => {
        const room = rooms.find(r => r.id === roomId);
        if (!room) return;
        setSaving(true);
        try {
            const updatedCategories = room.categories.filter(c => c !== category);
            await updateRoomCategories(roomId, updatedCategories);
            setRooms(rooms.map(r => r.id === roomId ? { ...r, categories: updatedCategories } : r));
            setMessage({ type: 'success', text: 'Category removed' });
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to remove category' });
        } finally {
            setSaving(false);
        }
    };

    const handleAddRoom = async () => {
        if (!newRoomName.trim()) return;
        const id = newRoomName.toLowerCase().replace(/\s+/g, '-');
        if (rooms.some(r => r.id === id)) {
            setMessage({ type: 'error', text: 'Room already exists' });
            return;
        }
        setSaving(true);
        try {
            const newRoom: RoomConfig = {
                id,
                name: newRoomName.trim(),
                categories: [],
                sortOrder: rooms.length,
                isActive: true
            };
            await saveRoomConfig(newRoom);
            setRooms([...rooms, newRoom]);
            setExpandedRooms([...expandedRooms, id]);
            setNewRoomName('');
            setEditingRoom(null);
            setMessage({ type: 'success', text: 'Room added' });
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to add room' });
        } finally {
            setSaving(false);
        }
    };

    const handleToggleRoomActive = async (roomId: string) => {
        const room = rooms.find(r => r.id === roomId);
        if (!room) return;
        setSaving(true);
        try {
            const updatedRoom = { ...room, isActive: !room.isActive };
            await saveRoomConfig(updatedRoom);
            setRooms(rooms.map(r => r.id === roomId ? updatedRoom : r));
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to update room' });
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteRoom = async (roomId: string) => {
        setSaving(true);
        try {
            await deleteRoomConfig(roomId);
            setRooms(rooms.filter(r => r.id !== roomId));
            setMessage({ type: 'success', text: 'Room deleted successfully' });
        } catch (error) {
            console.error('Error deleting room:', error);
            setMessage({ type: 'error', text: 'Failed to delete room' });
        } finally {
            setSaving(false);
        }
    };

    // Drag End Handler
    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over) return;

        // Determine if we dragged a Room or a Category
        const activeId = active.id.toString();
        const overId = over.id.toString();

        // 1. Dragging a Room
        if (!activeId.includes('::') && !overId.includes('::')) {
            if (activeId !== overId) {
                const oldIndex = rooms.findIndex(r => r.id === activeId);
                const newIndex = rooms.findIndex(r => r.id === overId);
                const reorderedRooms = arrayMove(rooms, oldIndex, newIndex);

                // Optimistic update
                setRooms(reorderedRooms);

                // Persist order
                try {
                    // Update sortOrder for all affected rooms
                    const batchPromises = reorderedRooms.map((room, index) =>
                        saveRoomConfig({ ...room, sortOrder: index })
                    );
                    await Promise.all(batchPromises);
                } catch (err) {
                    console.error("Failed to save room order", err);
                    setMessage({ type: 'error', text: 'Failed to save order' });
                }
            }
        }
        // 2. Dragging a Category
        else if (activeId.includes('::') && overId.includes('::')) {
            const [roomId, catName] = activeId.split('::');
            const [overRoomId, overCatName] = overId.split('::');

            // Only allow reordering within the same room
            if (roomId === overRoomId) {
                const roomIndex = rooms.findIndex(r => r.id === roomId);
                if (roomIndex === -1) return;

                const room = rooms[roomIndex];
                const oldIndex = room.categories.indexOf(catName);
                const newIndex = room.categories.indexOf(overCatName);

                if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
                    const newCategories = arrayMove(room.categories, oldIndex, newIndex);

                    const updatedRooms = [...rooms];
                    updatedRooms[roomIndex] = { ...room, categories: newCategories };
                    setRooms(updatedRooms);

                    try {
                        await updateRoomCategories(roomId, newCategories);
                    } catch (err) {
                        console.error("Failed to save category order", err);
                        setMessage({ type: 'error', text: 'Failed to save category order' });
                    }
                }
            }
        }
    };

    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => setMessage(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [message]);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-ink">Category Manager</h1>
                    <p className="text-muted">Configure rooms and categories for templates</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={handleSeedDefaults} disabled={seeding} className="flex items-center gap-2 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50">
                        {seeding ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
                        Reset Defaults
                    </button>
                    <button onClick={fetchRooms} className="flex items-center gap-2 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50">
                        <RefreshCw className="w-4 h-4" />
                        Refresh
                    </button>
                    <button onClick={() => setEditingRoom('new')} className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90">
                        <Plus className="w-5 h-5" />
                        Add Room
                    </button>
                </div>
            </div>

            {message && (
                <div className={'p-4 rounded-lg flex items-center justify-between ' + (message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700')}>
                    <span>{message.text}</span>
                    <button onClick={() => setMessage(null)}><X className="w-4 h-4" /></button>
                </div>
            )}

            {!loading && rooms.length === 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-center">
                    <Database className="w-12 h-12 text-amber-500 mx-auto mb-4" />
                    <h3 className="font-semibold text-amber-800 mb-2">No Room Configurations Found</h3>
                    <p className="text-sm text-amber-700 mb-4">Load the default room and category configurations to get started.</p>
                    <button onClick={handleSeedDefaults} disabled={seeding} className="flex items-center gap-2 px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 mx-auto disabled:opacity-50">
                        {seeding ? 'Loading...' : 'Load Default Configuration'}
                    </button>
                </div>
            )}

            {editingRoom === 'new' && (
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h3 className="font-medium text-ink mb-3">Add New Room</h3>
                    <div className="flex gap-2">
                        <input type="text" value={newRoomName} onChange={(e) => setNewRoomName(e.target.value)} placeholder="Room name" className="flex-1 px-4 py-2 border border-gray-200 rounded-lg" onKeyPress={(e) => e.key === 'Enter' && handleAddRoom()} />
                        <button onClick={handleAddRoom} disabled={saving || !newRoomName.trim()} className="px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90">Add</button>
                        <button onClick={() => { setEditingRoom(null); setNewRoomName(''); }} className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg">Cancel</button>
                    </div>
                </div>
            )}

            {loading ? (
                <div className="p-12 text-center">
                    <RefreshCw className="w-8 h-8 animate-spin text-accent mx-auto" />
                    <p className="text-muted mt-4">Loading room configurations...</p>
                </div>
            ) : (
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext items={rooms.map(r => r.id)} strategy={verticalListSortingStrategy}>
                        <div className="space-y-3">
                            {rooms.map(room => (
                                <SortableRoomItem
                                    key={room.id}
                                    room={room}
                                    isExpanded={expandedRooms.includes(room.id)}
                                    toggleRoom={toggleRoom}
                                    handleToggleRoomActive={handleToggleRoomActive}
                                    handleRemoveCategory={handleRemoveCategory}
                                    handleDeleteRoom={handleDeleteRoom}
                                    handleAddCategory={handleAddCategory}
                                    newCategory={newCategory}
                                    setNewCategory={setNewCategory}
                                    saving={saving}
                                >
                                    {/* Nested Sortable Context for Categories */}
                                    <SortableContext items={room.categories.map(c => `${room.id}::${c}`)} strategy={horizontalListSortingStrategy}>
                                        <div className="flex flex-wrap gap-2">
                                            {room.categories.map(category => (
                                                <SortableCategoryItem
                                                    key={`${room.id}::${category}`}
                                                    id={`${room.id}::${category}`}
                                                    category={category}
                                                    roomId={room.id}
                                                    onRemove={handleRemoveCategory}
                                                />
                                            ))}
                                        </div>
                                    </SortableContext>
                                </SortableRoomItem>
                            ))}
                        </div>
                    </SortableContext>
                </DndContext>
            )}
        </div>
    );
};

