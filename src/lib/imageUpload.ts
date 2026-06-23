// Image Upload Service
// Handles uploading images to Firebase Storage

import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './firebase';

/**
 * Upload an image to Firebase Storage
 * @param file The file to upload
 * @param path The storage path (e.g., 'templates/t-mid/rooms/living-room.jpg')
 * @returns The download URL of the uploaded image
 */
export const uploadImage = async (file: File, path: string): Promise<string> => {
    const storageRef = ref(storage, path);

    // Upload file
    const snapshot = await uploadBytes(storageRef, file);

    // Get download URL
    const downloadURL = await getDownloadURL(snapshot.ref);

    return downloadURL;
};

/**
 * Upload a room image for a template
 */
export const uploadRoomImage = async (
    templateId: string,
    roomName: string,
    file: File
): Promise<string> => {
    const sanitizedRoom = roomName.toLowerCase().replace(/\s+/g, '-');
    const extension = file.name.split('.').pop() || 'jpg';
    const path = `templates/${templateId}/rooms/${sanitizedRoom}.${extension}`;

    return uploadImage(file, path);
};

/**
 * Upload a category image for a template
 */
export const uploadCategoryImage = async (
    templateId: string,
    roomName: string,
    categoryName: string,
    file: File
): Promise<string> => {
    const sanitizedRoom = roomName.toLowerCase().replace(/\s+/g, '-');
    const sanitizedCategory = categoryName.toLowerCase().replace(/\s+/g, '-');
    const extension = file.name.split('.').pop() || 'jpg';
    const path = `templates/${templateId}/categories/${sanitizedRoom}/${sanitizedCategory}.${extension}`;

    return uploadImage(file, path);
};

/**
 * Upload template preview image
 */
export const uploadTemplatePreview = async (
    templateId: string,
    file: File
): Promise<string> => {
    const extension = file.name.split('.').pop() || 'jpg';
    const path = `templates/${templateId}/preview.${extension}`;

    return uploadImage(file, path);
};
