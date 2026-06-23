// Room Categories Service
// Manages room and category configuration stored in Firestore

import {
    collection,
    doc,
    getDocs,
    setDoc,
    updateDoc,
    deleteDoc,
    query,
    orderBy
} from 'firebase/firestore';
import { db } from './firebase';

export interface RoomConfig {
    id: string;           // e.g., 'living-room'
    name: string;         // e.g., 'Living Room'
    categories: string[]; // e.g., ['TV Unit', 'Sofa Back Wall']
    sortOrder: number;
    isActive: boolean;
}

const ROOMS_COLLECTION = 'room_config';

// Default room configuration (used for initial seeding)
export const DEFAULT_ROOM_CONFIG: Omit<RoomConfig, 'id'>[] = [
    { name: 'Entrance', categories: ['Shoe Rack', 'Pooja'], sortOrder: 0, isActive: true },
    { name: 'Living Room', categories: ['TV Unit', 'Sofa Back Wall', 'Accent Wall', 'Vanity unit'], sortOrder: 1, isActive: true },
    { name: 'Dining Room', categories: ['Crockery Unit', 'Crockery Unit Opp Wall'], sortOrder: 2, isActive: true },
    { name: 'Kitchen', categories: ['Kitchen-Profile', 'Kitchen-Bottom', 'Kitchen-Top', 'Granite & Dado'], sortOrder: 3, isActive: true },
    { name: 'Master Bedroom', categories: ['Bed Back Wall', 'Dressing Unit', 'Wardrobe', 'TV Unit'], sortOrder: 4, isActive: true },
    { name: "Children's Bedroom", categories: ['Bed Back Wall', 'Study Unit', 'Wardrobe', 'Dressing Unit'], sortOrder: 5, isActive: true },
    { name: 'Guest Bedroom', categories: ['Bed Back Wall', 'Dressing Unit', 'Wardrobe'], sortOrder: 6, isActive: true },
    { name: 'Additionals', categories: ['Ceiling', 'Electrical', 'Bathroom', 'Finish'], sortOrder: 7, isActive: true }
];

/**
 * Get all room configurations
 */
export const getAllRoomConfigs = async (): Promise<RoomConfig[]> => {
    const roomsRef = collection(db, ROOMS_COLLECTION);
    const q = query(roomsRef, orderBy('sortOrder'));
    const snapshot = await getDocs(q);

    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as RoomConfig));
};

/**
 * Get active room configurations only
 */
export const getActiveRoomConfigs = async (): Promise<RoomConfig[]> => {
    const allRooms = await getAllRoomConfigs();
    return allRooms.filter(r => r.isActive);
};

/**
 * Create or update a room configuration
 */
export const saveRoomConfig = async (room: RoomConfig): Promise<void> => {
    const docRef = doc(db, ROOMS_COLLECTION, room.id);
    await setDoc(docRef, room);
};

/**
 * Update room categories
 */
export const updateRoomCategories = async (roomId: string, categories: string[]): Promise<void> => {
    const docRef = doc(db, ROOMS_COLLECTION, roomId);
    await updateDoc(docRef, { categories });
};

/**
 * Add a category to a room
 */
export const addCategoryToRoom = async (roomId: string, category: string): Promise<void> => {
    const rooms = await getAllRoomConfigs();
    const room = rooms.find(r => r.id === roomId);
    if (room && !room.categories.includes(category)) {
        await updateRoomCategories(roomId, [...room.categories, category]);
    }
};

/**
 * Remove a category from a room
 */
export const removeCategoryFromRoom = async (roomId: string, category: string): Promise<void> => {
    const rooms = await getAllRoomConfigs();
    const room = rooms.find(r => r.id === roomId);
    if (room) {
        await updateRoomCategories(roomId, room.categories.filter(c => c !== category));
    }
};

/**
 * Move a category from one room to another
 */
export const moveCategoryToRoom = async (
    fromRoomId: string,
    toRoomId: string,
    category: string
): Promise<void> => {
    await removeCategoryFromRoom(fromRoomId, category);
    await addCategoryToRoom(toRoomId, category);
};

/**
 * Delete a room configuration
 */
export const deleteRoomConfig = async (roomId: string): Promise<void> => {
    const docRef = doc(db, ROOMS_COLLECTION, roomId);
    await deleteDoc(docRef);
};

/**
 * Seed default room configurations (run once)
 */
export const seedRoomConfigs = async (): Promise<void> => {
    // Delete legacy IDs
    const legacyIds = ['master-bed-room', 'children-bed-room', 'guest-bed-room'];
    for (const id of legacyIds) {
        await deleteRoomConfig(id);
    }

    for (const room of DEFAULT_ROOM_CONFIG) {
        const id = room.name.toLowerCase().replace(/\s+/g, '-');
        await saveRoomConfig({ id, ...room });
    }
};

/**
 * Convert RoomConfig[] to Record<string, string[]> format for TemplateForm
 */
export const roomConfigsToRecord = (rooms: RoomConfig[]): Record<string, string[]> => {
    const result: Record<string, string[]> = {};
    for (const room of rooms) {
        result[room.name] = room.categories;
    }
    return result;
};
