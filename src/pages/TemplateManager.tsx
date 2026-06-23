import React, { useState, useEffect } from 'react';
import { PlusCircle, Edit2, Trash2, Image, Upload, AlertCircle, CheckCircle, Database, Download, UploadCloud, FileUp, FileSpreadsheet, Filter } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { getAllTemplates, deleteTemplate, getTemplateById } from '../lib/templateService';
import { createSystemSnapshot, uploadBackupToCloud, downloadBackupFile, restoreSystemFromSnapshot } from '../lib/backupService';
import { mapAssetsToTemplate } from '../lib/assetMapperService';
import { healProjectLinks } from '../lib/projectHealerService';
import type { FirestoreTemplate } from '../types/template';
import { TemplateForm } from '../components/TemplateForm';

type ViewMode = 'list' | 'create' | 'edit';

export const TemplateManager: React.FC = () => {
    const { user } = useAdminAuth();
    const [templates, setTemplates] = useState<FirestoreTemplate[]>([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<ViewMode>('list');
    const [editingTemplate, setEditingTemplate] = useState<FirestoreTemplate | null>(null);

    // Backup State
    const [backupStatus, setBackupStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
    const [statusMessage, setStatusMessage] = useState('');

    // Bulk Mapper State
    const [bulkStatus, setBulkStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
    const [bulkMessage, setBulkMessage] = useState('');
    const [bulkProgress, setBulkProgress] = useState(0);

    // Filter State
    const [filterArea, setFilterArea] = useState<string>('all');
    const [filterTier, setFilterTier] = useState<string>('all');
    const [filterOrientation, setFilterOrientation] = useState<string>('all');

    const fetchTemplates = async () => {
        setLoading(true);
        try {
            const data = await getAllTemplates();
            setTemplates(data);
        } catch (error) {
            console.error('Error fetching templates:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTemplates();
    }, []);

    const handleCreateBackup = async (target: 'local' | 'cloud') => {
        if (!user?.email) return;
        setBackupStatus('processing');
        setStatusMessage('Creating system snapshot...');

        try {
            const snapshot = await createSystemSnapshot(user.email);

            if (target === 'local') {
                downloadBackupFile(snapshot);
                setStatusMessage('Backup downloaded successfully');
            } else {
                setStatusMessage('Uploading to cloud...');
                await uploadBackupToCloud(snapshot);
                setStatusMessage('Backup saved to Firebase Storage');
            }
            setBackupStatus('success');
            setTimeout(() => setBackupStatus('idle'), 3000);
        } catch (error: any) {
            console.error('Backup failed:', error);
            setBackupStatus('error');
            setStatusMessage('Backup failed: ' + error.message);
        }
    };

    const handleRestoreFromFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (!window.confirm('WARNING: restoring will OVERWRITE existing Room Configurations and update Templates. Are you sure?')) {
            event.target.value = ''; // Reset input
            return;
        }

        setBackupStatus('processing');
        setStatusMessage('Reading backup file...');

        try {
            const text = await file.text();
            const backup = JSON.parse(text);

            setStatusMessage('Restoring data (this may take a moment)...');
            await restoreSystemFromSnapshot(backup);

            setStatusMessage('System restored successfully!');
            setBackupStatus('success');
            fetchTemplates(); // Refresh UI
            setTimeout(() => setBackupStatus('idle'), 3000);
        } catch (error: any) {
            console.error('Restore failed:', error);
            setBackupStatus('error');
            setStatusMessage('Restore failed: ' + error.message);
        }

        event.target.value = ''; // Reset input for next time
    };

    const handleBulkAssetMap = async (event: React.ChangeEvent<HTMLInputElement>, templateId: string) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;

        if (!window.confirm(`Found ${files.length} files. This will Auto-Map images to Template: ${templateId}. \n\nCrucially, it will also HEAL existing User Projects to fix broken links. Proceed?`)) {
            event.target.value = '';
            return;
        }

        setBulkStatus('processing');
        setBulkProgress(0);
        setBulkMessage('Analyzing files...');

        try {
            // 1. Map & Upload
            const fileArray = Array.from(files);
            const mappingResult = await mapAssetsToTemplate(templateId, fileArray, (pct, msg) => {
                setBulkProgress(pct);
                setBulkMessage(msg);
            });

            if (mappingResult.errors.length > 0) {
                console.warn('Mapping Errors:', mappingResult.errors);
            }

            // 2. Build Lookup Map for Healer (ProductId -> NewURL)
            // Note: In real app, we need to pass this map out from assetMapper.
            // For now, let's fetch the fresh products to build the Healer Map.
            // Actually, simpler: healProjectLinks will fetch canonical data if map is missing.

            // 3. Heal Projects
            setBulkMessage('Healing User Projects (Fixing Links)...');
            // We pass undefined map, so healer fetches fresh canonical data from DB
            const healResult = await healProjectLinks(templateId, undefined, (msg) => setBulkMessage(msg));

            setBulkStatus('success');
            setBulkMessage(`Success! Uploaded: ${mappingResult.uploadedFiles}. Healed Projects: ${healResult.projectsHealed}.`);

            setTimeout(() => setBulkStatus('idle'), 5000);

        } catch (error: any) {
            console.error('Bulk Map failed:', error);
            setBulkStatus('error');
            setBulkMessage('Failed: ' + error.message);
        }

        event.target.value = '';
    };

    const handleEditTemplate = async (templateId: string) => {
        const template = await getTemplateById(templateId);
        if (template) {
            setEditingTemplate(template);
            setViewMode('edit');
        }
    };

    const handleDeleteTemplate = async (templateId: string) => {
        if (window.confirm('Are you sure you want to delete this template?')) {
            try {
                await deleteTemplate(templateId);
                fetchTemplates();
            } catch (error) {
                console.error('Error deleting template:', error);
            }
        }
    };

    const handleFormSave = () => {
        setViewMode('list');
        setEditingTemplate(null);
        fetchTemplates();
    };

    const handleFormCancel = () => {
        setViewMode('list');
        setEditingTemplate(null);
    };

    const formatCurrency = (value: number) => {
        if (value >= 100000) return '\u20B9' + (value / 100000).toFixed(1) + 'L';
        if (value >= 1000) return '\u20B9' + (value / 1000).toFixed(1) + 'K';
        return '\u20B9' + value.toFixed(0);
    };

    if (viewMode === 'create' || viewMode === 'edit') {
        return (
            <TemplateForm
                template={editingTemplate}
                onSave={handleFormSave}
                onCancel={handleFormCancel}
            />
        );
    }

    // Apply filters to templates
    const filteredTemplates = templates.filter(template => {
        // Debug log for first template to see data structure
        if (templates.indexOf(template) === 0) {
            console.log('Sample template data:', {
                name: template.name,
                areaRange: template.areaRange,
                baseCost: template.baseCost,
                orientation: template.orientation
            });
        }

        let passes = true;
        const debugInfo: any = { name: template.name };

        // Area filter (flexible matching - checks if filter value is contained in any area)
        if (filterArea !== 'all') {
            const hasMatchingArea = template.areaRange?.some(area =>
                area.toLowerCase().includes(filterArea.toLowerCase().replace(' sq.ft', ''))
            );
            debugInfo.areaCheck = {
                filterValue: filterArea,
                templateAreas: template.areaRange,
                passes: hasMatchingArea
            };
            if (!hasMatchingArea) {
                passes = false;
            }
        }

        // Budget tier filter (extract tier from template name)
        if (filterTier !== 'all') {
            let tierPasses = false;

            // Extract tier from template name (e.g., "Modern Element 1" -> "Element")
            const tierInName = template.name.match(/\b(Element|Signature|Bespoke)\b/i)?.[1];

            if (tierInName) {
                tierPasses = tierInName.toLowerCase() === filterTier.toLowerCase();
            }

            debugInfo.tierCheck = {
                filterValue: filterTier,
                templateName: template.name,
                extractedTier: tierInName,
                passes: tierPasses
            };
            if (!tierPasses) {
                passes = false;
            }
        }

        // Orientation filter (flexible matching - checks if filter value is contained)
        if (filterOrientation !== 'all') {
            const hasMatchingOrientation = template.orientation?.some(orient =>
                orient.toLowerCase().includes(filterOrientation.toLowerCase())
            );
            debugInfo.orientationCheck = {
                filterValue: filterOrientation,
                templateOrientations: template.orientation,
                passes: hasMatchingOrientation
            };
            if (!hasMatchingOrientation) {
                passes = false;
            }
        }

        // Log templates that fail all filters
        if (!passes && (filterArea !== 'all' || filterTier !== 'all' || filterOrientation !== 'all')) {
            console.log('Template filtered out:', debugInfo);
        }

        return passes;
    });

    console.log(`Filter applied: Area=${filterArea}, Tier=${filterTier}, Orientation=${filterOrientation}`);
    console.log(`Results: ${filteredTemplates.length} of ${templates.length} templates match`);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-ink">Template Manager</h1>
                    <p className="text-muted">Create and manage design templates - {filteredTemplates.length} of {templates.length} shown</p>
                </div>
                <button
                    onClick={() => setViewMode('create')}
                    className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors"
                >
                    <PlusCircle className="w-5 h-5" />
                    Create Template
                </button>
            </div>

            {/* Filters */}
            <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-gray-700">
                        <Filter className="w-4 h-4" />
                        <span className="font-medium text-sm">Filters:</span>
                    </div>

                    {/* Area Filter */}
                    <select
                        value={filterArea}
                        onChange={(e) => setFilterArea(e.target.value)}
                        className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-accent"
                    >
                        <option value="all">All Areas</option>
                        <option value="1980 sq.ft">1980 sqft</option>
                        <option value="2210 sq.ft">2210 sqft</option>
                        <option value="2220 sq.ft">2220 sqft</option>
                    </select>

                    {/* Budget Tier Filter */}
                    <select
                        value={filterTier}
                        onChange={(e) => setFilterTier(e.target.value)}
                        className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-accent"
                    >
                        <option value="all">All Tiers</option>
                        <option value="Element">Element</option>
                        <option value="Signature">Signature</option>
                        <option value="Bespoke">Bespoke</option>
                    </select>

                    {/* Orientation Filter */}
                    <select
                        value={filterOrientation}
                        onChange={(e) => setFilterOrientation(e.target.value)}
                        className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-accent"
                    >
                        <option value="all">All Orientations</option>
                        <option value="East">East</option>
                        <option value="West">West</option>
                    </select>

                    {/* Reset Filters */}
                    {(filterArea !== 'all' || filterTier !== 'all' || filterOrientation !== 'all') && (
                        <button
                            onClick={() => {
                                setFilterArea('all');
                                setFilterTier('all');
                                setFilterOrientation('all');
                            }}
                            className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                            Clear Filters
                        </button>
                    )}
                </div>
            </div>

            {/* Backup & Restore Hub */}
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <Database className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900">System Backup & Restore</h3>
                            <p className="text-sm text-gray-500 mt-1">
                                Secure your Templates, Products, and Category configurations.
                            </p>
                            <p className="text-xs text-orange-600 mt-1 font-medium bg-orange-50 inline-block px-2 py-0.5 rounded">
                                Note: Backups include data only. Image files remain in Cloud Storage.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        {/* Backup Controls */}
                        <div className="flex gap-2">
                            <button
                                onClick={() => handleCreateBackup('local')}
                                disabled={backupStatus === 'processing'}
                                className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 text-sm font-medium transition-colors"
                            >
                                <Download className="w-4 h-4" />
                                Download Local
                            </button>
                            <button
                                onClick={() => handleCreateBackup('cloud')}
                                disabled={backupStatus === 'processing'}
                                className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium transition-colors"
                            >
                                <UploadCloud className="w-4 h-4" />
                                Save to Cloud
                            </button>
                        </div>

                        {/* Restore Controls */}
                        <div className="flex gap-2 justify-end">
                            <label className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 text-sm font-medium transition-colors cursor-pointer">
                                <FileUp className="w-4 h-4" />
                                Restore File
                                <input
                                    type="file"
                                    accept=".json"
                                    className="hidden"
                                    onChange={handleRestoreFromFile}
                                    disabled={backupStatus === 'processing'}
                                />
                            </label>
                        </div>
                    </div>
                </div>

                {/* Status & Feedback */}
                {backupStatus !== 'idle' && (
                    <div className={`mt-4 p-3 rounded-lg text-sm flex items-center gap-2 ${backupStatus === 'success' ? 'bg-green-50 text-green-700' :
                        backupStatus === 'error' ? 'bg-red-50 text-red-700' :
                            'bg-blue-50 text-blue-700'
                        }`}>
                        {backupStatus === 'processing' && <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />}
                        {backupStatus === 'success' && <CheckCircle className="w-4 h-4" />}
                        {backupStatus === 'error' && <AlertCircle className="w-4 h-4" />}
                        <span className="font-medium">{statusMessage}</span>
                    </div>
                )}
            </div>

            {/* Bulk Asset Mapper Status (Global) */}
            {bulkStatus !== 'idle' && (
                <div className="bg-purple-50 border border-purple-100 rounded-xl p-4 shadow-sm flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {bulkStatus === 'processing' && <div className="w-5 h-5 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />}
                        {bulkStatus === 'success' && <CheckCircle className="w-5 h-5 text-green-600" />}
                        {bulkStatus === 'error' && <AlertCircle className="w-5 h-5 text-red-600" />}
                        <div>
                            <p className="text-sm font-medium text-purple-900">{bulkMessage}</p>
                            {bulkStatus === 'processing' && (
                                <div className="w-full bg-purple-200 h-1 mt-1 rounded-full overflow-hidden w-[200px]">
                                    <div className="bg-purple-600 h-full transition-all duration-300" style={{ width: `${bulkProgress}%` }} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-xl border border-gray-100">
                <div className="p-6 border-b border-gray-100">
                    <h2 className="font-semibold text-ink">Templates in Firestore</h2>
                    <p className="text-sm text-muted">Templates currently stored in the database</p>
                </div>

                {loading ? (
                    <div className="p-12 text-center">
                        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto" />
                        <p className="text-muted mt-4">Loading templates...</p>
                    </div>
                ) : templates.length === 0 ? (
                    <div className="p-12 text-center">
                        <Database className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-muted">No templates in Firestore yet.</p>
                        <p className="text-sm text-muted mt-1">Run the migration above or create a new template.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {filteredTemplates.length === 0 ? (
                            <div className="p-12 text-center text-gray-500">
                                <Filter className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                <p className="font-medium">No templates match your filters</p>
                                <p className="text-sm mt-1">Try adjusting your filter criteria</p>
                            </div>
                        ) : (
                            filteredTemplates.map(template => (
                                <div key={template.id} className="p-6 flex items-center justify-between hover:bg-gray-50">
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                                            {template.imageUrl ? (
                                                <img
                                                    src={template.imageUrl}
                                                    alt={template.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <Image className="w-6 h-6 text-gray-400" />
                                            )}
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-ink">{template.name}</h3>
                                            <p className="text-sm text-muted">{template.id}</p>
                                            <div className="flex gap-2 mt-1 flex-wrap">
                                                <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded">{formatCurrency(template.baseCost)}</span>
                                                <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded">{template.areaRange?.join(', ') || 'No area'}</span>
                                                <span className="text-xs px-2 py-0.5 bg-purple-100 text-purple-700 rounded">{template.orientation?.join(', ') || 'No orientation'}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {/* Bulk Map Button */}
                                        <label title="Bulk Map Images (Folder Upload)" className="p-2 text-purple-600 hover:bg-purple-50 rounded cursor-pointer transition-colors cursor-help">
                                            <Upload className="w-5 h-5" />
                                            <input
                                                type="file"
                                                // @ts-ignore - webkitdirectory is standard but TS Definitions often miss it
                                                webkitdirectory=""
                                                directory=""
                                                multiple
                                                className="hidden"
                                                onChange={(e) => handleBulkAssetMap(e, template.id)}
                                                disabled={bulkStatus === 'processing'}
                                            />
                                        </label>

                                        <button
                                            onClick={() => handleEditTemplate(template.id)}
                                            className="p-2 text-gray-400 hover:text-accent transition-colors"
                                            title="Edit template"
                                        >
                                            <Edit2 className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteTemplate(template.id)}
                                            className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                                            title="Delete template"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>


            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-6 bg-white rounded-xl border border-gray-100">
                    <Image className="w-8 h-8 text-accent mb-3" />
                    <h3 className="font-medium text-ink">Room Images</h3>
                    <p className="text-sm text-muted mt-1">Upload preview images for each room</p>
                </div>
                <div className="p-6 bg-white rounded-xl border border-gray-100">
                    <FileSpreadsheet className="w-8 h-8 text-accent mb-3" />
                    <h3 className="font-medium text-ink">CSV Import</h3>
                    <p className="text-sm text-muted mt-1">Bulk import products from spreadsheet</p>
                </div>
                <div className="p-6 bg-white rounded-xl border border-gray-100">
                    <Upload className="w-8 h-8 text-accent mb-3" />
                    <h3 className="font-medium text-ink">Firebase Storage</h3>
                    <p className="text-sm text-muted mt-1">Images uploaded to cloud storage</p>
                </div>
            </div>
        </div>
    );
};
