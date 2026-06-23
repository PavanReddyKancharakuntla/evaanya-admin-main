import React, { useState, useRef, useEffect } from 'react';
import { Upload, Save, ArrowLeft, ArrowRight, Image, Loader2, ChevronDown, ChevronRight, CheckCircle, Download, FileText, Trash2 } from 'lucide-react';
import { createTemplate, updateTemplate, bulkImportProducts, deleteProductsByTemplate, getProductsByTemplate } from '../lib/templateService';
import { uploadRoomImage, uploadCategoryImage, uploadTemplatePreview } from '../lib/imageUpload';
import { getActiveRoomConfigs, roomConfigsToRecord } from '../lib/roomCategoryService';
import type { FirestoreTemplate } from '../types/template';
import { useAdminAuth } from '../context/AdminAuthContext';
import { convertDimensions } from '../utils/dimensionConverter';

interface TemplateFormProps {
    template?: FirestoreTemplate | null;
    onSave: () => void;
    onCancel: () => void;
}

interface ParsedProduct {
    room: string;
    category: string;
    name: string;
    description: string;
    materials: string;
    dimensionsFt: string;
    dimensionsFtIn: string;
    dimensionsMm: string;
    measurementDimensions: string;
    unit: string;
    quantity: number;
    noOfUnits: number;
    pricePerUnit: number;
    price: number;
    type: string;
    isDefault: boolean;
}

// Fallback constants
const FALLBACK_ROOMS = ['Entrance', 'Living Room', 'Dining Room', 'Master Bed Room', 'Children Bed Room', 'Guest Bed Room', 'Kitchen', 'Additionals'];
const FALLBACK_CATEGORIES: Record<string, string[]> = {
    'Entrance': ['Shoe Rack', 'Pooja'],
    'Living Room': ['TV Unit', 'Sofa Back Wall', 'Accent Wall', 'Vanity unit'],
    'Dining Room': ['Crockery Unit', 'Crockery Unit Opp Wall'],
    'Master Bed Room': ['Bed Back Wall', 'Dressing Unit', 'Wardrobe', 'TV Unit'],
    'Children Bed Room': ['Bed Back Wall', 'Study Unit', 'Wardrobe', 'Dressing Unit'],
    'Guest Bed Room': ['Bed Back Wall', 'Dressing Unit', 'Wardrobe'],
    'Kitchen': ['Kitchen-Profile', 'Kitchen-Bottom', 'Kitchen-Top', 'Granite & Dado'],
    'Additionals': ['Ceiling', 'Electrical', 'Bathroom', 'Finish']
};

const ORIENTATION_OPTIONS = ['East Facing', 'West Facing'];
const AREA_OPTIONS = ['1980 sq.ft', '2210 sq.ft', '2220 sq.ft'];
const LAYOUT_OPTIONS = ['Spectra', 'Loft', 'Landmark', 'Broadway'];
const HOME_TYPE_OPTIONS = ['Type 1', 'Type 2', 'NB Type-1', 'NB Type-2', 'SB Type-1', 'SB Type-2'];

type FormStep = 'details' | 'images' | 'products' | 'review';

export const TemplateForm: React.FC<TemplateFormProps> = ({ template, onSave, onCancel }) => {
    const { user } = useAdminAuth();
    const isEditing = !!template;

    // Step management
    const [currentStep, setCurrentStep] = useState<FormStep>('details');

    // Dynamic room configuration from Firestore
    const [roomOptions, setRoomOptions] = useState<string[]>(FALLBACK_ROOMS);
    const [roomCategories, setRoomCategories] = useState<Record<string, string[]>>(FALLBACK_CATEGORIES);

    // Form state - Basic Details
    const [name, setName] = useState(template?.name || '');
    const [description, setDescription] = useState(template?.description || '');
    const [style, setStyle] = useState(template?.style || 'Modern');
    const [baseCost, setBaseCost] = useState(template?.baseCost?.toString() || '');
    const [features] = useState<string[]>(template?.features || []);
    const [imageUrl, setImageUrl] = useState(template?.imageUrl || '');

    // Filter selections
    const [orientation, setOrientation] = useState<string[]>(template?.orientation || []);
    const [areaRange, setAreaRange] = useState<string[]>(template?.areaRange || []);
    const [layout, setLayout] = useState<string[]>(template?.layout || []);
    const [homeType, setHomeType] = useState<string[]>(template?.homeType || []);

    // Room images
    const [roomImages, setRoomImages] = useState<Record<string, string>>(template?.roomImages || {});
    const [categoryImages, setCategoryImages] = useState<Record<string, Record<string, string>>>(template?.categoryImages || {});
    const [expandedRooms, setExpandedRooms] = useState<string[]>([]);

    // Upload states
    const [uploadingRoom, setUploadingRoom] = useState<string | null>(null);
    const [uploadingCategory, setUploadingCategory] = useState<string | null>(null);
    const [uploadingPreview, setUploadingPreview] = useState(false);

    // CSV Products
    const [parsedProducts, setParsedProducts] = useState<ParsedProduct[]>([]);
    const [csvError, setCsvError] = useState<string | null>(null);

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const previewInputRef = useRef<HTMLInputElement>(null);
    const csvInputRef = useRef<HTMLInputElement>(null);

    // Fetch room configurations
    useEffect(() => {
        const fetchRoomConfigs = async () => {
            try {
                const configs = await getActiveRoomConfigs();
                if (configs.length > 0) {
                    setRoomOptions(configs.map(c => c.name));
                    setRoomCategories(roomConfigsToRecord(configs));
                }
            } catch (err) {
                console.error('Error fetching room configs:', err);
            }
        };
        fetchRoomConfigs();
    }, []);

    // Fetch existing products when editing a template
    useEffect(() => {
        const fetchExistingProducts = async () => {
            console.log('[TemplateForm] Checking for existing products. isEditing:', isEditing, 'template?.id:', template?.id);
            if (isEditing && template?.id) {
                try {
                    console.log('[TemplateForm] Fetching products for template:', template.id);
                    const products = await getProductsByTemplate(template.id);
                    console.log('[TemplateForm] Fetched products:', products.length);
                    if (products.length > 0) {
                        // Convert Firestore products to ParsedProduct format
                        const parsedFromFirestore: ParsedProduct[] = products.map(p => ({
                            room: p.room,
                            category: p.category,
                            name: p.name,
                            description: (p as any).description || '',
                            materials: (p as any).materials || '',
                            dimensionsFt: (p as any).dimensionsFt || '',
                            dimensionsFtIn: (p as any).dimensionsFtIn || '',
                            dimensionsMm: (p as any).dimensionsMm || '',
                            measurementDimensions: (p as any).measurementDimensions || '',
                            unit: (p as any).unit || '',
                            quantity: (p as any).quantity || 0,
                            noOfUnits: (p as any).noOfUnits || 0,
                            pricePerUnit: (p as any).pricePerUnit || 0,
                            price: p.basePrice,
                            type: p.isDefault ? 'base' : 'optional',
                            isDefault: p.isDefault
                        }));
                        console.log('[TemplateForm] Setting parsed products:', parsedFromFirestore.length);
                        setParsedProducts(parsedFromFirestore);
                    }
                } catch (err) {
                    console.error('Error fetching existing products:', err);
                }
            }
        };
        fetchExistingProducts();
    }, [isEditing, template?.id]);

    const toggleArrayItem = (arr: string[], setArr: (arr: string[]) => void, item: string) => {
        if (arr.includes(item)) {
            setArr(arr.filter(i => i !== item));
        } else {
            setArr([...arr, item]);
        }
    };

    const toggleRoomExpanded = (room: string) => {
        if (expandedRooms.includes(room)) {
            setExpandedRooms(expandedRooms.filter(r => r !== room));
        } else {
            setExpandedRooms([...expandedRooms, room]);
        }
    };

    // Image uploads
    const handlePreviewUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const templateId = template?.id || 'new-' + Date.now();
        setUploadingPreview(true);
        try {
            const url = await uploadTemplatePreview(templateId, file);
            setImageUrl(url);
        } catch (err) {
            setError('Failed to upload preview image');
        } finally {
            setUploadingPreview(false);
        }
    };

    const handleRoomImageUpload = async (room: string, file: File) => {
        const templateId = template?.id || 'new-' + Date.now();
        setUploadingRoom(room);
        try {
            const url = await uploadRoomImage(templateId, room, file);
            setRoomImages(prev => ({ ...prev, [room]: url }));
        } catch (err) {
            setError('Failed to upload room image for ' + room);
        } finally {
            setUploadingRoom(null);
        }
    };

    const handleCategoryImageUpload = async (room: string, category: string, file: File) => {
        const templateId = template?.id || 'new-' + Date.now();
        const key = room + '-' + category;
        setUploadingCategory(key);
        try {
            const url = await uploadCategoryImage(templateId, room, category, file);
            setCategoryImages(prev => ({ ...prev, [room]: { ...(prev[room] || {}), [category]: url } }));
        } catch (err) {
            setError('Failed to upload category image for ' + category);
        } finally {
            setUploadingCategory(null);
        }
    };

    // Image deletions
    const handlePreviewDelete = () => {
        if (window.confirm('Are you sure you want to remove the template preview image?')) {
            setImageUrl('');
        }
    };

    const handleRoomImageDelete = (room: string) => {
        if (window.confirm(`Are you sure you want to remove the image for ${room}?`)) {
            setRoomImages(prev => {
                const updated = { ...prev };
                delete updated[room];
                return updated;
            });
        }
    };

    const handleCategoryImageDelete = (room: string, category: string) => {
        if (window.confirm(`Are you sure you want to remove the image for ${category}?`)) {
            setCategoryImages(prev => {
                const roomCats = { ...(prev[room] || {}) };
                delete roomCats[category];
                return { ...prev, [room]: roomCats };
            });
        }
    };

    // CSV parsing - Enhanced for 13-column format
    const parseCSV = (text: string): ParsedProduct[] => {
        const lines = text.trim().split('\n');
        const products: ParsedProduct[] = [];

        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;

            // Parse CSV line (handles quoted fields with commas)
            const values: string[] = [];
            let current = '';
            let inQuotes = false;
            for (const char of line) {
                if (char === '"') inQuotes = !inQuotes;
                else if (char === ',' && !inQuotes) { values.push(current.trim()); current = ''; }
                else current += char;
            }
            values.push(current.trim());

            // Extract all 13 columns
            const [
                room, category, pname, description, materials,
                dimensionsFt, measurementDims, unit, quantityStr,
                noOfUnitsStr, pricePerUnitStr, totalPriceStr, type
            ] = values;

            // Skip if required fields are missing
            if (!room || !category || !pname) continue;

            // Convert dimensions from decimal feet to feet-inches and mm
            const { ftIn, mm } = convertDimensions(dimensionsFt || '');

            // Log dimension conversion for debugging
            if (dimensionsFt) {
                console.log(`[CSV Parser] Converting dimensions for "${pname}":`, {
                    input: dimensionsFt,
                    outputFtIn: ftIn,
                    outputMm: mm
                });
            }

            // Parse numeric fields
            const quantity = parseFloat(quantityStr) || 0;
            const noOfUnits = parseInt(noOfUnitsStr) || 0;
            const pricePerUnit = parseFloat(pricePerUnitStr) || 0;
            const totalPrice = parseFloat(totalPriceStr) || 0;
            const isDefault = (type || '').toLowerCase().trim() === 'base';

            products.push({
                room,
                category,
                name: pname,
                description: description || '',
                materials: materials || '',
                dimensionsFt: dimensionsFt || '',
                dimensionsFtIn: ftIn,
                dimensionsMm: mm,
                measurementDimensions: measurementDims || '',
                unit: unit || '',
                quantity,
                noOfUnits,
                pricePerUnit,
                price: totalPrice,
                type: type || 'optional',
                isDefault
            });
        }
        return products;
    };

    const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setCsvError(null);

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const products = parseCSV(event.target?.result as string);
                if (products.length === 0) {
                    setCsvError('No valid products found in CSV');
                } else {
                    setParsedProducts(products);
                }
            } catch (err) {
                setCsvError('Failed to parse CSV file');
            }
        };
        reader.readAsText(file);
    };

    const downloadSampleCsv = () => {
        const sample = `Room,Category,Product name,Product Description,Product Materials,Product Dimensions in ft,Measurement Dimensions,Product Unit,Quantity,No of Units,Price per Unit,Price,Type
Entrance,Shoe Rack,Shoe Rack Standard,"Modern shoe rack with 3 shelves","BWP Ply | Laminate Finish",3.5x1x2.5,"Wall coverage: 4x8",nos,1,1,25000,25000,base
Entrance,Pooja,Pooja Unit,"Compact pooja unit","MDF Board | Veneer",2x1.5x3,"",nos,1,1,15000,15000,optional
Living Room,TV Unit,TV Unit Complete,"Complete TV unit with storage","BWP Ply | HDHMR Facia",6x1.5x2,"",nos,1,1,45000,45000,base
Dining Room,Crockery Unit,Standard Crockery Unit,"Full height unit with glass shutters","BWP Ply | Glass",4x1.5x7,"",nos,1,1,35000,35000,base
Kitchen,Kitchen-Bottom,Base Cabinets,"Bottom cabinets for kitchen","Marine Ply | Laminate",8x2x2.5,"Total run: 10 ft",sqft,80,1,1500,120000,base
Master Bedroom,Wardrobe,Full Height Wardrobe,"8ft wardrobe with mirror","BWP Ply | Lam Shutters",8x2x8,"",sqft,64,1,1015,65000,base
Children's Bedroom,Wardrobe,Kids Wardrobe,"Colorful kids wardrobe","MDF | Laminate",6x2x7,"",nos,1,1,45000,45000,base
Guest Bedroom,Bed Back Wall,Simple Paneling,"Wooden paneling for bed back","Veneer | MDF",8x0.5x4,"",sqft,32,1,780,25000,base
Additionals,Ceiling,False Ceiling,"Gypsum false ceiling","Gypsum Board",10x12x1,"Room coverage",sqft,120,1,375,45000,base`;
        const blob = new Blob([sample], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'sample_products.csv'; a.click();
    };

    // Submit
    const handleSubmit = async () => {
        setError(null);
        setSaving(true);

        try {
            const templateData = {
                name,
                description,
                style,
                baseCost: parseInt(baseCost) || 0,
                features,
                imageUrl,
                orientation: orientation as ('East Facing' | 'West Facing')[],
                areaRange: areaRange as ('1980 sq.ft' | '2210 sq.ft' | '2220 sq.ft')[],
                layout: layout as ('Spectra' | 'Loft' | 'Landmark' | 'Broadway')[],
                homeType,
                roomImages,
                categoryImages,
                createdAt: template?.createdAt || new Date().toISOString(),
                createdBy: template?.createdBy || user?.email || 'unknown',
                updatedAt: new Date().toISOString(),
                isActive: true
            };

            let templateId: string;
            if (isEditing && template) {
                await updateTemplate(template.id, templateData);
                templateId = template.id;
            } else {
                templateId = await createTemplate(templateData);
            }

            // Import products
            if (parsedProducts.length > 0) {
                // Delete existing products first when editing (replacing old CSV data)
                if (isEditing) {
                    console.log('Deleting existing products before import...');
                    await deleteProductsByTemplate(templateId);
                }

                const firestoreProducts = parsedProducts.map((p, index) => ({
                    templateId,
                    productId: `${templateId}-${p.room.toLowerCase().replace(/\s+/g, '-')}-${index}`,
                    name: p.name,
                    category: p.category,
                    room: p.room,
                    basePrice: p.price,
                    // Enhanced product details
                    description: p.description,
                    materials: p.materials,
                    dimensionsFt: p.dimensionsFt,
                    dimensionsFtIn: p.dimensionsFtIn,
                    dimensionsMm: p.dimensionsMm,
                    measurementDimensions: p.measurementDimensions,
                    unit: p.unit,
                    quantity: p.quantity,
                    noOfUnits: p.noOfUnits,
                    pricePerUnit: p.pricePerUnit,
                    // Existing fields
                    imageUrl: '',
                    variants: [],
                    isDefault: p.isDefault,
                    sortOrder: index
                }));
                await bulkImportProducts(firestoreProducts);
                console.log(`Imported ${firestoreProducts.length} products`);
            }

            onSave();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to save template');
        } finally {
            setSaving(false);
        }
    };

    // Calculate summary
    const baseProducts = parsedProducts.filter(p => p.isDefault);
    const totalBasePrice = baseProducts.reduce((sum, p) => sum + p.price, 0);
    const productsByRoom = parsedProducts.reduce((acc, p) => {
        if (!acc[p.room]) acc[p.room] = [];
        acc[p.room].push(p);
        return acc;
    }, {} as Record<string, ParsedProduct[]>);

    const steps = [
        { id: 'details', label: 'Template Details', completed: !!name && !!baseCost },
        { id: 'images', label: 'Upload Images', completed: Object.keys(roomImages).length > 0 },
        { id: 'products', label: 'Import Products', completed: parsedProducts.length > 0 },
        { id: 'review', label: 'Review & Create', completed: false }
    ];

    const canProceed = () => {
        if (currentStep === 'details') return !!name && !!baseCost;
        if (currentStep === 'images') return true;
        if (currentStep === 'products') return parsedProducts.length > 0;
        return true;
    };

    const nextStep = () => {
        const order: FormStep[] = ['details', 'images', 'products', 'review'];
        const idx = order.indexOf(currentStep);
        if (idx < order.length - 1) setCurrentStep(order[idx + 1]);
    };

    const prevStep = () => {
        const order: FormStep[] = ['details', 'images', 'products', 'review'];
        const idx = order.indexOf(currentStep);
        if (idx > 0) setCurrentStep(order[idx - 1]);
    };

    return (
        <div className="bg-white rounded-xl border border-gray-100">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-lg">
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <div>
                        <h2 className="text-xl font-semibold text-ink">{isEditing ? 'Edit Template' : 'Create New Template'}</h2>
                        <p className="text-sm text-muted">Step: {steps.find(s => s.id === currentStep)?.label}</p>
                    </div>
                </div>
            </div>

            {/* Step Indicator */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                {steps.map((step, i) => (
                    <React.Fragment key={step.id}>
                        <button
                            onClick={() => setCurrentStep(step.id as FormStep)}
                            className={'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ' +
                                (currentStep === step.id ? 'bg-accent text-white' : step.completed ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600')}
                        >
                            {step.completed && currentStep !== step.id && <CheckCircle className="w-4 h-4" />}
                            {step.label}
                        </button>
                        {i < steps.length - 1 && <ArrowRight className="w-4 h-4 text-gray-300" />}
                    </React.Fragment>
                ))}
            </div>

            {error && (
                <div className="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
            )}

            <div className="p-6">
                {/* Step 1: Details */}
                {currentStep === 'details' && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Template Name *</label>
                                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-accent" placeholder="e.g., Modern Minimal" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Style</label>
                                <input type="text" value={style} onChange={(e) => setStyle(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg" placeholder="e.g., Modern" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg" placeholder="Brief description..." />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Base Cost (₹) *</label>
                                <input type="number" value={baseCost} onChange={(e) => setBaseCost(e.target.value)} required
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg" placeholder="e.g., 1500000" />
                            </div>
                        </div>

                        {/* Filter Tags */}
                        <div className="space-y-4">
                            <h3 className="font-medium text-ink">Filter Tags</h3>
                            {[
                                { label: 'Orientation', options: ORIENTATION_OPTIONS, value: orientation, setValue: setOrientation },
                                { label: 'Area Range', options: AREA_OPTIONS, value: areaRange, setValue: setAreaRange },
                                { label: 'Layout', options: LAYOUT_OPTIONS, value: layout, setValue: setLayout },
                                { label: 'Home Type', options: HOME_TYPE_OPTIONS, value: homeType, setValue: setHomeType }
                            ].map(({ label, options, value, setValue }) => (
                                <div key={label}>
                                    <label className="block text-sm text-gray-600 mb-2">{label}</label>
                                    <div className="flex flex-wrap gap-2">
                                        {options.map(opt => (
                                            <button key={opt} type="button" onClick={() => toggleArrayItem(value, setValue, opt)}
                                                className={'px-3 py-1.5 rounded-lg border text-sm ' + (value.includes(opt) ? 'border-accent bg-accent text-white' : 'border-gray-200 hover:border-accent/50')}>
                                                {opt}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Step 2: Images */}
                {currentStep === 'images' && (
                    <div className="space-y-6">
                        {/* Template Preview */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Template Preview Image</label>
                            <div className="flex items-center gap-3">
                                {imageUrl ? (
                                    <div className="relative group">
                                        <img src={imageUrl} alt="Preview" className="w-20 h-20 object-cover rounded-lg" />
                                        <button
                                            type="button"
                                            onClick={handlePreviewDelete}
                                            className="absolute -top-2 -right-2 bg-red-100 text-red-600 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-red-200"
                                            title="Remove image"
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center"><Image className="w-8 h-8 text-gray-400" /></div>
                                )}
                                <button type="button" onClick={() => previewInputRef.current?.click()} disabled={uploadingPreview}
                                    className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50">
                                    {uploadingPreview ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} {imageUrl ? 'Change' : 'Upload'}
                                </button>
                                <input ref={previewInputRef} type="file" accept="image/*" onChange={handlePreviewUpload} className="hidden" />
                            </div>
                        </div>

                        {/* Room Images */}
                        <div>
                            <h3 className="font-medium text-ink mb-3">Room Preview Images</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                {roomOptions.map(room => (
                                    <div key={room} className="border rounded-lg p-3 text-center">
                                        <div className="w-full h-20 bg-gray-100 rounded-lg mb-2 flex items-center justify-center overflow-hidden relative group">
                                            {roomImages[room] ? (
                                                <>
                                                    <img src={roomImages[room]} alt={room} className="w-full h-full object-cover" />
                                                    <button
                                                        type="button"
                                                        onClick={(e) => { e.preventDefault(); handleRoomImageDelete(room); }}
                                                        className="absolute top-1 right-1 bg-white/90 text-red-600 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-white"
                                                        title="Remove image"
                                                    >
                                                        <Trash2 className="w-3 h-3" />
                                                    </button>
                                                </>
                                            ) : (
                                                <Image className="w-6 h-6 text-gray-400" />
                                            )}
                                        </div>
                                        <p className="text-xs font-medium mb-1">{room}</p>
                                        <label className="cursor-pointer text-xs text-accent hover:underline">
                                            <input type="file" accept="image/*" onChange={(e) => { if (e.target.files?.[0]) handleRoomImageUpload(room, e.target.files[0]); }} className="hidden" />
                                            {uploadingRoom === room ? 'Uploading...' : roomImages[room] ? 'Change' : 'Upload'}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Category Images */}
                        <div>
                            <h3 className="font-medium text-ink mb-3">Category Preview Images</h3>
                            <div className="space-y-2">
                                {roomOptions.map(room => {
                                    const cats = roomCategories[room] || [];
                                    const isExpanded = expandedRooms.includes(room);
                                    return (
                                        <div key={room} className="border rounded-lg overflow-hidden">
                                            <button type="button" onClick={() => toggleRoomExpanded(room)} className="w-full flex items-center justify-between p-3 hover:bg-gray-50">
                                                <div className="flex items-center gap-2">
                                                    {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                                                    <span className="font-medium text-sm">{room}</span>
                                                    <span className="text-xs text-muted">({cats.length} categories)</span>
                                                </div>
                                            </button>
                                            {isExpanded && (
                                                <div className="p-3 pt-0 grid grid-cols-2 md:grid-cols-4 gap-2">
                                                    {cats.map(cat => (
                                                        <div key={cat} className="bg-gray-50 rounded-lg p-2 text-center">
                                                            <div className="w-full h-14 bg-white rounded mb-1 flex items-center justify-center overflow-hidden border relative group">
                                                                {categoryImages[room]?.[cat] ? (
                                                                    <>
                                                                        <img src={categoryImages[room][cat]} className="w-full h-full object-cover" />
                                                                        <button
                                                                            type="button"
                                                                            onClick={(e) => { e.preventDefault(); handleCategoryImageDelete(room, cat); }}
                                                                            className="absolute top-0.5 right-0.5 bg-white/90 text-red-600 rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-white"
                                                                            title="Remove image"
                                                                        >
                                                                            <Trash2 className="w-3 h-3" />
                                                                        </button>
                                                                    </>
                                                                ) : (
                                                                    <Image className="w-4 h-4 text-gray-300" />
                                                                )}
                                                            </div>
                                                            <p className="text-xs truncate">{cat}</p>
                                                            <label className="cursor-pointer text-xs text-accent">
                                                                <input type="file" accept="image/*" onChange={(e) => { if (e.target.files?.[0]) handleCategoryImageUpload(room, cat, e.target.files[0]); }} className="hidden" />
                                                                {uploadingCategory === `${room}-${cat}` ? '...' : 'Upload'}
                                                            </label>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 3: Products CSV */}
                {currentStep === 'products' && (
                    <div className="space-y-6">
                        <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg">
                            <p className="text-sm font-medium text-blue-800 mb-1">CSV Format: Room, Category, Product name, Price, Type</p>
                            <p className="text-xs text-blue-600">Type: "base" = pre-selected, anything else = optional</p>
                            <button onClick={downloadSampleCsv} className="mt-2 flex items-center gap-1 text-sm text-blue-700 hover:underline">
                                <Download className="w-4 h-4" /> Download Sample CSV
                            </button>
                        </div>

                        {parsedProducts.length === 0 ? (
                            <div onClick={() => csvInputRef.current?.click()} className="border-2 border-dashed border-gray-200 rounded-xl p-12 text-center cursor-pointer hover:border-accent/50">
                                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                                <p className="text-gray-600">Click to upload CSV file</p>
                                <input ref={csvInputRef} type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" />
                            </div>
                        ) : (
                            <div>
                                <div className="grid grid-cols-4 gap-4 mb-4">
                                    <div className="bg-gray-50 rounded-lg p-4 text-center">
                                        <p className="text-2xl font-bold">{parsedProducts.length}</p>
                                        <p className="text-xs text-muted">Products</p>
                                    </div>
                                    <div className="bg-green-50 rounded-lg p-4 text-center">
                                        <p className="text-2xl font-bold text-green-700">{baseProducts.length}</p>
                                        <p className="text-xs text-green-600">Base</p>
                                    </div>
                                    <div className="bg-blue-50 rounded-lg p-4 text-center">
                                        <p className="text-2xl font-bold text-blue-700">{Object.keys(productsByRoom).length}</p>
                                        <p className="text-xs text-blue-600">Rooms</p>
                                    </div>
                                    <div className="bg-accent/10 rounded-lg p-4 text-center">
                                        <p className="text-xl font-bold text-accent">₹{totalBasePrice.toLocaleString()}</p>
                                        <p className="text-xs text-accent/70">Base Total</p>
                                    </div>
                                </div>
                                <div className="max-h-64 overflow-y-auto border rounded-lg">
                                    {Object.entries(productsByRoom).map(([room, products]) => (
                                        <div key={room} className="border-b last:border-b-0">
                                            <div className="bg-gray-50 px-4 py-2 font-medium text-sm">{room} ({products.length})</div>
                                            {products.map((p, i) => (
                                                <div key={i} className="px-4 py-2 flex justify-between text-sm border-t border-gray-50">
                                                    <div className="flex items-center gap-2">
                                                        <span>{p.name}</span>
                                                        <span className="text-xs text-muted">({p.category})</span>
                                                        {p.isDefault && <span className="text-xs px-1.5 py-0.5 bg-green-100 text-green-700 rounded">base</span>}
                                                    </div>
                                                    <span className="font-medium">₹{p.price.toLocaleString()}</span>
                                                </div>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                                <button onClick={() => { setParsedProducts([]); if (csvInputRef.current) csvInputRef.current.value = ''; }} className="mt-3 text-sm text-red-600 hover:underline">Clear & Upload Different CSV</button>
                            </div>
                        )}
                        {csvError && <p className="text-red-600 text-sm">{csvError}</p>}
                    </div>
                )}

                {/* Step 4: Review */}
                {currentStep === 'review' && (
                    <div className="space-y-6">
                        <div className="bg-gray-50 rounded-lg p-6">
                            <h3 className="font-semibold text-ink mb-4">Template Summary</h3>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div><span className="text-muted">Name:</span> <span className="font-medium">{name}</span></div>
                                <div><span className="text-muted">Base Cost:</span> <span className="font-medium">₹{parseInt(baseCost || '0').toLocaleString()}</span></div>
                                <div><span className="text-muted">Style:</span> <span className="font-medium">{style}</span></div>
                                <div><span className="text-muted">Products:</span> <span className="font-medium">{parsedProducts.length} ({baseProducts.length} base)</span></div>
                                <div><span className="text-muted">Orientations:</span> <span className="font-medium">{orientation.join(', ') || 'None'}</span></div>
                                <div><span className="text-muted">Area Ranges:</span> <span className="font-medium">{areaRange.join(', ') || 'None'}</span></div>
                                <div><span className="text-muted">Layouts:</span> <span className="font-medium">{layout.join(', ') || 'None'}</span></div>
                                <div><span className="text-muted">Home Types:</span> <span className="font-medium">{homeType.join(', ') || 'None'}</span></div>
                                <div><span className="text-muted">Room Images:</span> <span className="font-medium">{Object.keys(roomImages).length} uploaded</span></div>
                                <div><span className="text-muted">Category Images:</span> <span className="font-medium">{Object.values(categoryImages).reduce((sum, cats) => sum + Object.keys(cats).length, 0)} uploaded</span></div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-100 flex justify-between">
                <button type="button" onClick={currentStep === 'details' ? onCancel : prevStep} className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50">
                    {currentStep === 'details' ? 'Cancel' : 'Back'}
                </button>
                {currentStep === 'review' ? (
                    <button onClick={handleSubmit} disabled={saving} className="flex items-center gap-2 px-6 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 disabled:opacity-50">
                        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        {isEditing ? 'Update Template' : 'Create Template'}
                    </button>
                ) : (
                    <button onClick={nextStep} disabled={!canProceed()} className="flex items-center gap-2 px-6 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 disabled:opacity-50">
                        Next <ArrowRight className="w-4 h-4" />
                    </button>
                )}
            </div>
        </div>
    );
};
