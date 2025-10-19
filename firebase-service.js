// ============================================
// FIREBASE SERVICE LAYER
// Replaces localStorage with Firestore
// Offline-first with real-time sync
// ============================================

class FirebaseService {
    constructor() {
        this.db = window.firebaseDB;
        this.auth = window.firebaseAuth;
        this.storage = window.firebaseStorage;
        this.listeners = new Map(); // Track active listeners for cleanup
    }

    // ============================================
    // HELPER: Get current user ID
    // ============================================
    getCurrentUserId() {
        const user = this.auth.currentUser;
        if (!user) {
            throw new Error('No user logged in');
        }
        return user.uid;
    }

    // ============================================
    // HELPER: Get school organization ID
    // School data is shared across all users in the organization
    // For now, using a fixed org ID (can be extended for multi-tenant)
    // ============================================
    getOrganizationId() {
        return 'east-boundary-school'; // Fixed for single school
    }

    // ============================================
    // CREATE - Add a document to a collection
    // ============================================
    async create(collection, data, customId = null) {
        try {
            const userId = this.getCurrentUserId();
            const orgId = this.getOrganizationId();
            
            const docData = {
                ...data,
                createdBy: userId,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
                organizationId: orgId
            };

            const collectionRef = this.db.collection(collection);
            
            if (customId) {
                await collectionRef.doc(customId).set(docData);
                return customId;
            } else {
                const docRef = await collectionRef.add(docData);
                return docRef.id;
            }
        } catch (error) {
            console.error(`Error creating document in ${collection}:`, error);
            throw error;
        }
    }

    // ============================================
    // READ - Get a single document by ID
    // ============================================
    async get(collection, docId) {
        try {
            const docRef = this.db.collection(collection).doc(docId);
            const doc = await docRef.get();
            
            if (doc.exists) {
                return { id: doc.id, ...doc.data() };
            } else {
                return null;
            }
        } catch (error) {
            console.error(`Error reading document ${docId} from ${collection}:`, error);
            throw error;
        }
    }

    // ============================================
    // READ ALL - Get all documents in a collection
    // ============================================
    async getAll(collection, filters = {}) {
        try {
            // Start with basic collection query
            let query = this.db.collection(collection);

            // Apply additional filters
            Object.entries(filters).forEach(([field, value]) => {
                query = query.where(field, '==', value);
            });

            const snapshot = await query.get();
            const documents = [];
            
            snapshot.forEach(doc => {
                documents.push({ id: doc.id, ...doc.data() });
            });

            return documents;
        } catch (error) {
            console.error(`Error reading all documents from ${collection}:`, error);
            throw error;
        }
    }

    // ============================================
    // UPDATE - Update a document
    // ============================================
    async update(collection, docId, data) {
        try {
            const userId = this.getCurrentUserId();
            const docRef = this.db.collection(collection).doc(docId);
            
            const updateData = {
                ...data,
                updatedBy: userId,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            };

            await docRef.update(updateData);
            return true;
        } catch (error) {
            console.error(`Error updating document ${docId} in ${collection}:`, error);
            throw error;
        }
    }

    // ============================================
    // DELETE - Delete a document
    // ============================================
    async delete(collection, docId) {
        try {
            await this.db.collection(collection).doc(docId).delete();
            return true;
        } catch (error) {
            console.error(`Error deleting document ${docId} from ${collection}:`, error);
            throw error;
        }
    }

    // ============================================
    // REAL-TIME LISTENER - Subscribe to collection changes
    // ============================================
    onCollectionChange(collection, callback, filters = {}) {
        try {
            // Start with basic collection query (no organizationId filter for now)
            let query = this.db.collection(collection);

            // Apply any custom filters
            Object.entries(filters).forEach(([field, value]) => {
                query = query.where(field, '==', value);
            });

            const unsubscribe = query.onSnapshot((snapshot) => {
                const documents = [];
                snapshot.forEach(doc => {
                    const data = doc.data();
                    documents.push({ ...data, studentId: data.studentId || data.id || doc.id, id: doc.id });
                });
                console.log(`📥 Real-time update: ${documents.length} documents in ${collection}`);
                callback(documents);
            }, (error) => {
                console.error(`❌ Error in real-time listener for ${collection}:`, error);
            });

            // Store listener for cleanup
            this.listeners.set(collection, unsubscribe);
            return unsubscribe;
        } catch (error) {
            console.error(`❌ Error setting up listener for ${collection}:`, error);
            throw error;
        }
    }

    // ============================================
    // BATCH OPERATIONS - For bulk inserts/updates
    // ============================================
    async batchWrite(operations) {
        try {
            const batch = this.db.batch();
            const userId = this.getCurrentUserId();
            const orgId = this.getOrganizationId();

            operations.forEach(({ type, collection, docId, data }) => {
                const docRef = this.db.collection(collection).doc(docId);

                if (type === 'create' || type === 'set') {
                    batch.set(docRef, {
                        ...data,
                        createdBy: userId,
                        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
                        organizationId: orgId
                    });
                } else if (type === 'update') {
                    batch.update(docRef, {
                        ...data,
                        updatedBy: userId,
                        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                    });
                } else if (type === 'delete') {
                    batch.delete(docRef);
                }
            });

            await batch.commit();
            return true;
        } catch (error) {
            console.error('Error in batch operation:', error);
            throw error;
        }
    }

    // ============================================
    // UPLOAD FILE to Firebase Storage
    // ============================================
    async uploadFile(file, path) {
        try {
            const userId = this.getCurrentUserId();
            const orgId = this.getOrganizationId();
            const fullPath = `${orgId}/${path}`;
            const storageRef = this.storage.ref(fullPath);
            
            const snapshot = await storageRef.put(file);
            const downloadURL = await snapshot.ref.getDownloadURL();
            
            return downloadURL;
        } catch (error) {
            console.error('Error uploading file:', error);
            throw error;
        }
    }

    // ============================================
    // DELETE FILE from Firebase Storage
    // ============================================
    async deleteFile(path) {
        try {
            const orgId = this.getOrganizationId();
            const fullPath = `${orgId}/${path}`;
            const storageRef = this.storage.ref(fullPath);
            
            await storageRef.delete();
            return true;
        } catch (error) {
            console.error('Error deleting file:', error);
            throw error;
        }
    }

    // ============================================
    // QUERY with complex filters
    // ============================================
    async query(collection, queryBuilder, filters = {}) {
        try {
            // Start with basic collection query
            let query = this.db.collection(collection);

            // queryBuilder is a function that receives the query and returns modified query
            if (queryBuilder) {
                query = queryBuilder(query);
            }

            const snapshot = await query.get();
            const documents = [];
            
            snapshot.forEach(doc => {
                documents.push({ id: doc.id, ...doc.data() });
            });

            return documents;
        } catch (error) {
            console.error(`Error querying ${collection}:`, error);
            throw error;
        }
    }

    // ============================================
    // CLEANUP - Remove all listeners
    // ============================================
    cleanup() {
        this.listeners.forEach((unsubscribe) => {
            if (typeof unsubscribe === 'function') {
                unsubscribe();
            }
        });
        this.listeners.clear();
    }

    // ============================================
    // MIGRATION HELPER - Import from localStorage
    // This helps migrate existing localStorage data to Firebase
    // ============================================
    async migrateFromLocalStorage(localStorageKey, firestoreCollection) {
        try {
            const data = localStorage.getItem(localStorageKey);
            if (!data) {
                console.log(`No data found in localStorage for key: ${localStorageKey}`);
                return 0;
            }

            const items = JSON.parse(data);
            if (!Array.isArray(items) || items.length === 0) {
                console.log(`No items to migrate from ${localStorageKey}`);
                return 0;
            }

            console.log(`Migrating ${items.length} items from ${localStorageKey} to ${firestoreCollection}...`);

            // Use batch operations for efficiency
            const batchSize = 500; // Firestore limit
            let migrated = 0;

            for (let i = 0; i < items.length; i += batchSize) {
                const batch = items.slice(i, i + batchSize);
                const operations = batch.map(item => ({
                    type: 'create',
                    collection: firestoreCollection,
                    docId: item.id || this.db.collection(firestoreCollection).doc().id,
                    data: item
                }));

                await this.batchWrite(operations);
                migrated += batch.length;
                console.log(`Migrated ${migrated}/${items.length} items...`);
            }

            console.log(`✅ Successfully migrated ${migrated} items from ${localStorageKey}`);
            return migrated;
        } catch (error) {
            console.error(`Error migrating data from ${localStorageKey}:`, error);
            throw error;
        }
    }
}

// Create and export global instance
window.firebaseService = new FirebaseService();
console.log('✅ Firebase Service Layer initialized');
