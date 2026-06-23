import { useState, useEffect } from 'react';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Project, UserProfile, DashboardStats, Lead } from '../types/admin';

// Extended user interface with all available fields
interface ExtendedUserProfile extends UserProfile {
    name?: string;  // From main user doc
}

import { useAdminAuth } from '../context/AdminAuthContext';

// Hook to fetch all users with their profiles
export const useUsers = () => {
    const { user, loading: authLoading } = useAdminAuth();
    const [users, setUsers] = useState<ExtendedUserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [rawCount, setRawCount] = useState(0);

    useEffect(() => {
        const fetchUsers = async () => {
            if (authLoading) return;

            if (!user) {
                setLoading(false);
                return;
            }

            try {
                console.log('Fetching users...');
                // Get all user documents from users collection
                const usersRef = collection(db, 'users');
                const usersSnap = await getDocs(usersRef);
                console.log('Found', usersSnap.docs.length, 'user documents');
                setRawCount(usersSnap.docs.length);

                // Parallel fetch for all users
                const userPromises = usersSnap.docs.map(async (userDoc) => {
                    try {
                        // Get main user document data (has name, email, phone from form)
                        const mainUserData = userDoc.data();

                        // Use Promise.all to fetch profile and projects concurrently for this user
                        const [profileSnap, projectsSnap] = await Promise.all([
                            getDoc(doc(db, 'users', userDoc.id, 'profile', 'data')),
                            getDocs(collection(db, 'users', userDoc.id, 'projects'))
                        ]);

                        const profileData = profileSnap.exists() ? profileSnap.data() : {};
                        const projectCount = projectsSnap.docs.filter(d => d.id !== 'current-project').length;

                        // Merge all available data
                        return {
                            uid: userDoc.id,
                            // From main user document (form data)
                            name: mainUserData.name || null,
                            email: mainUserData.email || profileData.email || null,
                            phone: mainUserData.phone || profileData.phone || null,
                            // From profile subcollection
                            displayName: profileData.displayName || mainUserData.name || null,
                            photoURL: profileData.photoURL || null,
                            createdAt: profileData.createdAt || mainUserData.lastLogin?.toDate?.()?.toISOString() || new Date().toISOString(),
                            lastActive: profileData.lastActive || mainUserData.lastLogin?.toDate?.()?.toISOString() || new Date().toISOString(),
                            totalProjects: projectCount
                        } as ExtendedUserProfile;
                    } catch (err) {
                        console.warn(`Error fetching data for ${userDoc.id}:`, err);
                        // Fallback data
                        const mainData = userDoc.data();
                        return {
                            uid: userDoc.id,
                            name: mainData.name || null,
                            email: mainData.email || null,
                            phone: mainData.phone || null,
                            displayName: mainData.name || null,
                            photoURL: null,
                            createdAt: new Date().toISOString(),
                            lastActive: new Date().toISOString(),
                            totalProjects: 0
                        } as ExtendedUserProfile;
                    }
                });

                // Wait for all user data to solve
                const userProfiles = await Promise.all(userPromises);

                console.log('Loaded', userProfiles.length, 'user profiles (before dedup)');

                // Deduplicate users by email or phone
                const deduplicatedUsers = deduplicateUsers(userProfiles);

                console.log('After deduplication:', deduplicatedUsers.length, 'unique users');
                setUsers(deduplicatedUsers);
            } catch (err) {
                setError('Failed to fetch users');
                console.error('Error fetching users:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, [user, authLoading]);

    return { users, loading, error, rawCount, refetch: () => { } };
};

// Deduplication helper: merges users with same email AND phone (exact match only)
function deduplicateUsers(users: ExtendedUserProfile[]): ExtendedUserProfile[] {
    const processed = new Set<string>();
    const result: ExtendedUserProfile[] = [];

    // Process each user
    users.forEach(user => {
        if (processed.has(user.uid)) return;

        // Find users that share BOTH email AND phone with this user
        const relatedUsers: ExtendedUserProfile[] = [user];

        users.forEach(otherUser => {
            if (otherUser.uid === user.uid || processed.has(otherUser.uid)) return;

            // Only merge if BOTH email AND phone match (when available)
            const emailMatch = user.email && otherUser.email &&
                user.email.toLowerCase().trim() === otherUser.email.toLowerCase().trim();

            const phoneMatch = user.phone && otherUser.phone &&
                user.phone.replace(/\D/g, '').slice(-10) === otherUser.phone.replace(/\D/g, '').slice(-10);

            // Merge only if they share the same contact info (both must match if both exist)
            if (emailMatch && phoneMatch) {
                relatedUsers.push(otherUser);
                processed.add(otherUser.uid);
            }
        });

        // Mark this user as processed
        processed.add(user.uid);

        // Merge all related users into one
        const merged = mergeUserProfiles(relatedUsers);
        result.push(merged);
    });

    console.log(`Deduplication: ${users.length} raw users → ${result.length} unique users`);
    return result;
}

// Merge multiple user profiles into one, keeping the best data
function mergeUserProfiles(users: ExtendedUserProfile[]): ExtendedUserProfile {
    // Sort by totalProjects (desc), then by lastActive (desc) to pick the "primary" user
    users.sort((a, b) => {
        if (b.totalProjects !== a.totalProjects) return b.totalProjects - a.totalProjects;
        return new Date(b.lastActive).getTime() - new Date(a.lastActive).getTime();
    });



    // Combine all UIDs for reference
    const allUids = users.map(u => u.uid);

    // Merge: prefer non-null values, sum projects
    const merged: ExtendedUserProfile = {
        uid: allUids.join(', '), // Store all UIDs for reference
        name: users.find(u => u.name)?.name,
        email: users.find(u => u.email)?.email || null,
        phone: users.find(u => u.phone)?.phone || null,
        displayName: users.find(u => u.displayName)?.displayName || users.find(u => u.name)?.name || null,
        photoURL: users.find(u => u.photoURL)?.photoURL || null,
        createdAt: users.reduce((earliest, u) => {
            const d = new Date(u.createdAt);
            return d < new Date(earliest) ? u.createdAt : earliest;
        }, users[0].createdAt),
        lastActive: users.reduce((latest, u) => {
            const d = new Date(u.lastActive);
            return d > new Date(latest) ? u.lastActive : latest;
        }, users[0].lastActive),
        // Sum projects from all accounts
        totalProjects: users.reduce((sum, u) => sum + u.totalProjects, 0)
    };

    return merged;
}

// Hook to fetch all projects across all users
export const useAllProjects = () => {
    const { user, loading: authLoading } = useAdminAuth();
    const [projects, setProjects] = useState<(Project & { userId: string })[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchProjects = async () => {
            if (authLoading) return;

            if (!user) {
                setLoading(false);
                return;
            }

            try {
                const usersRef = collection(db, 'users');
                const usersSnap = await getDocs(usersRef);

                const allProjects: (Project & { userId: string })[] = [];

                for (const userDoc of usersSnap.docs) {
                    const projectsRef = collection(db, 'users', userDoc.id, 'projects');
                    const projectsSnap = await getDocs(projectsRef);

                    projectsSnap.docs.forEach(doc => {
                        if (doc.id !== 'current-project') {
                            const projectData = doc.data() as Project;
                            allProjects.push({
                                ...projectData,
                                id: doc.id,
                                userId: userDoc.id
                            });
                        }
                    });
                }

                // Sort by lastModified descending
                allProjects.sort((a, b) => {
                    const dateA = new Date(a.lastModified || a.createdAt || 0).getTime();
                    const dateB = new Date(b.lastModified || b.createdAt || 0).getTime();
                    return dateB - dateA;
                });

                setProjects(allProjects);
                console.log(`Fetched ${allProjects.length} total projects across all users`);
            } catch (err) {
                setError('Failed to fetch projects');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchProjects();
    }, [user, authLoading]);

    return { projects, loading, error };
};

// Hook to calculate dashboard statistics
export const useDashboardStats = () => {
    const { users, loading: usersLoading } = useUsers();
    const { projects, loading: projectsLoading } = useAllProjects();
    const [stats, setStats] = useState<DashboardStats>({
        totalUsers: 0,
        totalProjects: 0,
        totalLeads: 0,
        conversionRate: 0,
        totalRevenue: 0,
        avgProjectValue: 0
    });

    useEffect(() => {
        if (!usersLoading && !projectsLoading) {
            const leads = projects.filter(p => p.pdfDownloaded || p.whatsappClicked);
            const converted = projects.filter(p => p.status === 'converted');
            const totalRevenue = projects.reduce((sum, p) => sum + (p.totals?.grandTotal || 0), 0);

            setStats({
                totalUsers: users.length,
                totalProjects: projects.length,
                totalLeads: leads.length,
                conversionRate: leads.length > 0 ? (converted.length / leads.length) * 100 : 0,
                totalRevenue,
                avgProjectValue: projects.length > 0 ? totalRevenue / projects.length : 0
            });
        }
    }, [users, projects, usersLoading, projectsLoading]);

    return { stats, loading: usersLoading || projectsLoading };
};

// Hook to get leads (users who downloaded PDF or clicked WhatsApp)
export const useLeads = () => {
    const { users } = useUsers();
    const { projects, loading } = useAllProjects();
    const [leads, setLeads] = useState<Lead[]>([]);

    useEffect(() => {
        const leadProjects = projects.filter(p => p.pdfDownloaded || p.whatsappClicked);

        const formattedLeads: Lead[] = leadProjects.map(project => {
            const userProfile = users.find(u => u.uid === project.userId) || null;
            return {
                userId: project.userId,
                userProfile,
                project,
                pdfDownloaded: !!project.pdfDownloaded,
                whatsappClicked: !!project.whatsappClicked,
                status: project.status || 'draft',
                lastActivity: project.lastModified || project.createdAt || new Date().toISOString()
            };
        });

        // Sort by last activity
        formattedLeads.sort((a, b) =>
            new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime()
        );

        setLeads(formattedLeads);
    }, [projects, users]);

    return { leads, loading };
};

// Hook to fetch all templates
export const useTemplates = () => {
    const [templates, setTemplates] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchTemplates = async () => {
            try {
                const { getAllTemplates } = await import('../lib/templateService');
                const data = await getAllTemplates();
                setTemplates(data);
            } catch (err) {
                console.error('Error fetching templates:', err);
                setError('Failed to fetch templates');
            } finally {
                setLoading(false);
            }
        };

        fetchTemplates();
    }, []);

    return { templates, loading, error };
};

// Hook to get template statistics
export const useTemplateStats = () => {
    const { projects, loading: projectsLoading } = useAllProjects();
    const { templates, loading: templatesLoading } = useTemplates();
    const [templateStats, setTemplateStats] = useState<{
        templateId: string;
        name: string;
        count: number;
        totalRevenue: number;
        avgValue: number;
    }[]>([]);

    useEffect(() => {
        if (!projectsLoading && !templatesLoading) {
            const stats = templates.map(template => {
                const templateProjects = projects.filter(p => p.selectedTemplateId === template.id);
                const totalRevenue = templateProjects.reduce((sum, p) => sum + (p.totals?.grandTotal || 0), 0);

                return {
                    templateId: template.id,
                    name: template.name,
                    count: templateProjects.length,
                    totalRevenue,
                    avgValue: templateProjects.length > 0 ? totalRevenue / templateProjects.length : 0
                };
            });

            // Sort by revenue descending
            stats.sort((a, b) => b.totalRevenue - a.totalRevenue);

            setTemplateStats(stats);
        }
    }, [projects, templates, projectsLoading, templatesLoading]);

    return { templateStats, loading: projectsLoading || templatesLoading };
};
