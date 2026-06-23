import React, { useState, useRef } from 'react';
import { Upload, X, CheckCircle, AlertCircle, Download } from 'lucide-react';
import { bulkImportProducts } from '../lib/templateService';

interface ParsedProduct {
    room: string;
    category: string;
    name: string;
    price: number;
    type: string;
    isDefault: boolean;
}

interface ValidationError {
    row: number;
    message: string;
}

interface CsvProductImporterProps {
    templateId: string;
    onImportComplete: (products: ParsedProduct[]) => void;
    onCancel: () => void;
}

export const CsvProductImporter: React.FC<CsvProductImporterProps> = ({
    templateId,
    onImportComplete,
    onCancel
}) => {
    const [parsedProducts, setParsedProducts] = useState<ParsedProduct[]>([]);
    const [errors, setErrors] = useState<ValidationError[]>([]);
    const [importing, setImporting] = useState(false);
    const [imported, setImported] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const downloadSampleCsv = () => {
        const sampleData = `Room,Category,Product name,Price,Type
Entrance,Shoe Rack,Shoe Rack Standard,25000,base
Entrance,Pooja,Pooja Unit,15000,optional
Living Room,TV Unit,TV Unit Complete,45000,base
Dining Room,Crockery Unit,Standard Crockery Unit,35000,base
Kitchen,Kitchen-Bottom,Base Cabinets,120000,base
Master Bedroom,Wardrobe,Full Height Wardrobe,65000,base
Children's Bedroom,Wardrobe,Kids Wardrobe,45000,base
Guest Bedroom,Bed Back Wall,Simple Paneling,25000,base
Additionals,Ceiling,False Ceiling,45000,base`;

        const blob = new Blob([sampleData], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'sample_products.csv';
        a.click();
        URL.revokeObjectURL(url);
    };

    const parseCSV = (text: string): { products: ParsedProduct[]; errors: ValidationError[] } => {
        const lines = text.trim().split('\n');
        const products: ParsedProduct[] = [];
        const errors: ValidationError[] = [];

        // Skip header row
        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;

            // Handle quoted values with commas inside
            const values: string[] = [];
            let current = '';
            let inQuotes = false;

            for (const char of line) {
                if (char === '"') {
                    inQuotes = !inQuotes;
                } else if (char === ',' && !inQuotes) {
                    values.push(current.trim());
                    current = '';
                } else {
                    current += char;
                }
            }
            values.push(current.trim());

            const [room, category, name, priceStr, type] = values;

            // Validation
            if (!room) {
                errors.push({ row: i + 1, message: 'Room is required' });
                continue;
            }
            if (!category) {
                errors.push({ row: i + 1, message: 'Category is required' });
                continue;
            }
            if (!name) {
                errors.push({ row: i + 1, message: 'Product name is required' });
                continue;
            }

            const price = parseFloat(priceStr);
            if (isNaN(price) || price < 0) {
                errors.push({ row: i + 1, message: `Invalid price: ${priceStr}` });
                continue;
            }

            const isDefault = (type || '').toLowerCase().trim() === 'base';

            products.push({
                room: room.trim(),
                category: category.trim(),
                name: name.trim(),
                price,
                type: (type || 'optional').trim(),
                isDefault
            });
        }

        return { products, errors };
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const text = event.target?.result as string;
            const { products, errors } = parseCSV(text);
            setParsedProducts(products);
            setErrors(errors);
        };
        reader.readAsText(file);
    };

    const handleImport = async () => {
        if (parsedProducts.length === 0) return;

        setImporting(true);
        try {
            // Convert to Firestore format
            const firestoreProducts = parsedProducts.map((p, index) => ({
                templateId,
                productId: `${templateId}-${p.room.toLowerCase().replace(/\s+/g, '-')}-${index}`,
                name: p.name,
                category: p.category,
                room: p.room,
                basePrice: p.price,
                imageUrl: '',
                description: '',
                variants: [],
                isDefault: p.isDefault,
                sortOrder: index
            }));

            await bulkImportProducts(firestoreProducts);
            setImported(true);

            // Return parsed products to parent
            onImportComplete(parsedProducts);
        } catch (error) {
            console.error('Import error:', error);
            setErrors([{ row: 0, message: 'Failed to import products to Firestore' }]);
        } finally {
            setImporting(false);
        }
    };

    // Calculate summary
    const baseProducts = parsedProducts.filter(p => p.isDefault);
    const totalBasePrice = baseProducts.reduce((sum, p) => sum + p.price, 0);
    const uniqueRooms = [...new Set(parsedProducts.map(p => p.room))];

    // Group products by room for display
    const productsByRoom = parsedProducts.reduce((acc, product) => {
        if (!acc[product.room]) {
            acc[product.room] = [];
        }
        acc[product.room].push(product);
        return acc;
    }, {} as Record<string, ParsedProduct[]>);

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-semibold text-ink">Import Products from CSV</h3>
                    <p className="text-sm text-muted">Upload a CSV file with product data</p>
                </div>
                <button onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-lg">
                    <X className="w-5 h-5 text-gray-500" />
                </button>
            </div>

            {/* CSV Format Info */}
            <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-lg">
                <p className="text-sm font-medium text-blue-800 mb-2">Expected CSV Format:</p>
                <code className="text-xs text-blue-700 block">
                    Room, Category, Product name, Price, Type
                </code>
                <p className="text-xs text-blue-600 mt-2">
                    • Type: "base" = pre-selected, anything else = optional
                </p>
                <button
                    onClick={downloadSampleCsv}
                    className="mt-3 flex items-center gap-2 text-sm text-blue-700 hover:text-blue-800"
                >
                    <Download className="w-4 h-4" />
                    Download Sample CSV
                </button>
            </div>

            {/* File Upload */}
            {!imported && (
                <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center cursor-pointer hover:border-accent/50 transition-colors"
                >
                    <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                    <p className="text-sm text-gray-600">Click to upload CSV file</p>
                    <p className="text-xs text-gray-400 mt-1">or drag and drop</p>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".csv"
                        onChange={handleFileSelect}
                        className="hidden"
                    />
                </div>
            )}

            {/* Validation Errors */}
            {errors.length > 0 && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                        <AlertCircle className="w-5 h-5 text-red-500" />
                        <span className="font-medium text-red-700">Errors Found</span>
                    </div>
                    <ul className="text-sm text-red-600 space-y-1">
                        {errors.slice(0, 5).map((err, i) => (
                            <li key={i}>Row {err.row}: {err.message}</li>
                        ))}
                        {errors.length > 5 && (
                            <li>...and {errors.length - 5} more errors</li>
                        )}
                    </ul>
                </div>
            )}

            {/* Parsed Products Summary */}
            {parsedProducts.length > 0 && !imported && (
                <div className="mt-6">
                    {/* Summary Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div className="bg-gray-50 rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-ink">{parsedProducts.length}</p>
                            <p className="text-xs text-muted">Total Products</p>
                        </div>
                        <div className="bg-green-50 rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-green-700">{baseProducts.length}</p>
                            <p className="text-xs text-green-600">Base Products</p>
                        </div>
                        <div className="bg-blue-50 rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-blue-700">{uniqueRooms.length}</p>
                            <p className="text-xs text-blue-600">Rooms</p>
                        </div>
                        <div className="bg-accent/10 rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-accent">₹{totalBasePrice.toLocaleString()}</p>
                            <p className="text-xs text-accent/70">Base Total</p>
                        </div>
                    </div>

                    {/* Products by Room */}
                    <div className="max-h-64 overflow-y-auto border border-gray-100 rounded-lg">
                        {Object.entries(productsByRoom).map(([room, products]) => (
                            <div key={room} className="border-b border-gray-100 last:border-b-0">
                                <div className="bg-gray-50 px-4 py-2 font-medium text-sm text-ink">
                                    {room} ({products.length} products)
                                </div>
                                <div className="divide-y divide-gray-50">
                                    {products.map((product, i) => (
                                        <div key={i} className="px-4 py-2 flex items-center justify-between text-sm">
                                            <div className="flex items-center gap-2">
                                                <span className={product.isDefault ? 'text-ink' : 'text-gray-500'}>
                                                    {product.name}
                                                </span>
                                                <span className="text-xs text-muted">({product.category})</span>
                                                {product.isDefault && (
                                                    <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded">
                                                        base
                                                    </span>
                                                )}
                                            </div>
                                            <span className="text-ink font-medium">
                                                ₹{product.price.toLocaleString()}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Import Button */}
                    <div className="flex justify-end gap-3 mt-6">
                        <button
                            onClick={onCancel}
                            className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleImport}
                            disabled={importing || errors.length > 0}
                            className="flex items-center gap-2 px-6 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 disabled:opacity-50"
                        >
                            {importing ? (
                                <span>Importing...</span>
                            ) : (
                                <>
                                    <CheckCircle className="w-4 h-4" />
                                    Import {parsedProducts.length} Products
                                </>
                            )}
                        </button>
                    </div>
                </div>
            )}

            {/* Success State */}
            {imported && (
                <div className="mt-6 p-6 bg-green-50 border border-green-200 rounded-lg text-center">
                    <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                    <h4 className="font-semibold text-green-800">Import Successful!</h4>
                    <p className="text-sm text-green-600 mt-1">
                        {parsedProducts.length} products imported to Firestore
                    </p>
                </div>
            )}
        </div>
    );
};
