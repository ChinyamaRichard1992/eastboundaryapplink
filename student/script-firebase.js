// East Boundary School Management System - Firebase Cloud Sync Version
class SchoolManagementSystem {
    constructor() {
        this.students = [];
        this.firebaseService = window.firebaseService;
        this.currentStudentId = null;
        this.currentGradeFilter = 'all';
        this.unsubscribe = null; // For cleanup
        this.init();
    }

    syncStudentsToLocalStorage() {
        const storageKey = 'eastBoundaryStudents';
        try {
            if (typeof window === 'undefined' || !window.localStorage) {
                return;
            }
            const simplifiedStudents = (this.students || []).map(student => ({
                id: student.studentId || student.id,
                name: student.name,
                grade: student.grade,
                dateOfBirth: student.dateOfBirth,
                gender: student.gender,
                status: student.status || 'Active',
                enrollmentDate: student.enrollmentDate || '',
                guardianName: student.guardianName || '',
                guardianPhone: student.phoneNumber || '',
                guardianAddress: student.address || '',
                guardianEmail: student.email || '',
                guardianRelationship: student.relationship || ''
            }));
            localStorage.setItem(storageKey, JSON.stringify(simplifiedStudents));
            localStorage.setItem('eastBoundaryStudents_last_synced', new Date().toISOString());
        } catch (error) {
            console.error('❌ Failed to sync students to localStorage:', error);
        }
    }

    async init() {
        try {
            // Check if Firebase is ready
            if (!this.firebaseService) {
                console.error('❌ Firebase Service not initialized');
                this.showNotification('System initialization error. Please refresh the page.', 'error');
                return;
            }

            // MIGRATE localStorage data to Firebase (one-time migration)
            await this.migrateLocalStorageData();

            // Set up real-time listener for students
            this.setupRealtimeSync();

            this.bindEvents();
            this.selectGrade('all');
            
            console.log('✅ Student Management System initialized with Firebase');
        } catch (error) {
            console.error('❌ Initialization error:', error);
            this.showNotification('Failed to initialize system. Please check your connection.', 'error');
        }
    }

    // ============================================
    // FIREBASE REAL-TIME SYNC
    // ============================================
    setupRealtimeSync() {
        console.log('🔄 Setting up real-time sync...');
        let firstLoad = true;
        
        try {
            this.unsubscribe = this.firebaseService.onCollectionChange('students', (students) => {
                console.log(`📥 Received ${students.length} students from Firebase`);
                this.students = students;
                this.syncStudentsToLocalStorage();
                this.renderStudents();
                this.updateEmptyState();
                
                // Show sync notification only on first load
                if (firstLoad && students.length > 0) {
                    this.showNotification(`✅ Loaded ${students.length} students from cloud`, 'success');
                    firstLoad = false;
                }
            });
            
            console.log('✅ Real-time sync enabled - changes will appear instantly');
        } catch (error) {
            console.error('❌ Failed to set up real-time sync:', error);
            this.showNotification('⚠️ Cloud sync failed. Check your internet connection.', 'error');
        }
    }

    // ============================================
    // MIGRATION: localStorage to Firebase
    // ============================================
    async migrateLocalStorageData() {
        const migrationKey = 'students_migrated_to_firebase';
        
        // Check if already migrated
        if (localStorage.getItem(migrationKey)) {
            console.log('✅ Data already migrated to Firebase');
            return;
        }

        try {
            const localData = localStorage.getItem('eastBoundaryStudents');
            if (localData) {
                const students = JSON.parse(localData);
                if (Array.isArray(students) && students.length > 0) {
                    console.log(`🔄 Migrating ${students.length} students to Firebase...`);
                    
                    // Create each student in Firebase
                    for (const student of students) {
                        await this.firebaseService.create('students', student, student.id);
                    }
                    
                    console.log('✅ Migration complete!');
                    this.showNotification(`Successfully migrated ${students.length} students to cloud!`, 'success');
                }
            }
            
            // Mark as migrated
            localStorage.setItem(migrationKey, 'true');
        } catch (error) {
            console.error('❌ Migration error:', error);
            // Don't block the app if migration fails
        }
    }

    // ============================================
    // CRUD OPERATIONS - Now using Firebase
    // ============================================
    async handleFormSubmit(e) {
        e.preventDefault();

        try {
            const studentIdInput = document.getElementById('studentId');
            let inputIdValue = studentIdInput?.value.trim() || '';
            const studentData = {
                name: document.getElementById('studentName').value.trim(),
                grade: document.getElementById('studentGrade').value,
                dateOfBirth: document.getElementById('dateOfBirth').value,
                gender: document.getElementById('gender').value,
                guardianName: document.getElementById('guardianName').value.trim(),
                relationship: document.getElementById('relationship').value.trim(),
                phoneNumber: document.getElementById('phoneNumber').value.trim(),
                email: document.getElementById('email').value.trim(),
                address: document.getElementById('address').value.trim(),
                status: document.getElementById('studentStatus').value || 'Active',
                medicalInfo: document.getElementById('medicalInfo').value.trim(),
                photoUrl: document.getElementById('photoPreview').querySelector('img')?.src || ''
            };

            if (this.currentStudentId) {
                if (!inputIdValue) {
                    const existingStudent = this.students.find(s => s.id === this.currentStudentId);
                    inputIdValue = existingStudent?.studentId || existingStudent?.id || this.currentStudentId;
                    if (studentIdInput) {
                        studentIdInput.value = inputIdValue;
                    }
                }
                studentData.id = inputIdValue;
                studentData.studentId = inputIdValue;
                // UPDATE existing student
                await this.firebaseService.update('students', this.currentStudentId, studentData);
                this.showNotification('✅ Student updated and synced to cloud!', 'success');
                console.log('✅ Student updated in Firebase:', this.currentStudentId);
            } else {
                // CREATE new student
                const studentId = inputIdValue || this.generateStudentId();
                if (studentIdInput) {
                    studentIdInput.value = studentId;
                }
                studentData.id = studentId;
                studentData.studentId = studentId;
                studentData.enrollmentDate = new Date().toISOString().split('T')[0];
                
                await this.firebaseService.create('students', studentData, studentId);
                this.showNotification('✅ Student added and synced to cloud! Other devices will see this instantly.', 'success');
                console.log('✅ Student created in Firebase:', studentId, studentData);
            }

            this.closeStudentModal();
            // Data will update automatically via real-time listener on all devices
        } catch (error) {
            console.error('❌ Error saving student:', error);
            this.showNotification(`❌ Failed to save student: ${error.message || 'Please check your internet and try again.'}`, 'error');
        }
    }

    async deleteStudent(studentId) {
        console.log('🗑️ deleteStudent called with ID:', studentId);
        
        if (!confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
            console.log('Delete cancelled by user');
            return;
        }

        try {
            console.log('Attempting to delete student from Firebase...');
            await this.firebaseService.delete('students', studentId);
            console.log('✅ Student deleted from Firebase');
            this.showNotification('✅ Student deleted and synced to cloud!', 'success');
            // Data will update automatically via real-time listener
        } catch (error) {
            console.error('❌ Error deleting student:', error);
            this.showNotification(`❌ Failed to delete: ${error.message}`, 'error');
        }
    }

    // ============================================
    // ALL OTHER METHODS (Keep as-is, no changes needed)
    // ============================================
    
    bindEvents() {
        // Hamburger menu toggle
        const hamburgerBtn = document.getElementById('hamburgerBtn');
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('overlay');
        const closeBtn = document.getElementById('closeBtn');

        hamburgerBtn.addEventListener('click', () => this.toggleSidebar());
        closeBtn.addEventListener('click', () => this.closeSidebar());
        overlay.addEventListener('click', () => this.closeSidebar());

        // Sidebar menu items
        const menuItems = document.querySelectorAll('.menu-item');
        menuItems.forEach(item => {
            item.addEventListener('click', () => {
                const section = item.dataset.section;
                this.handleMenuClick(section);
            });
        });

        // Ensure Payments link navigates reliably regardless of relative path context
        const paymentsLink = document.querySelector('.menu-item[data-section="payments"] a');
        if (paymentsLink) {
            paymentsLink.addEventListener('click', (e) => {
                e.preventDefault();
                this.navigateToPayments();
            });
        }

        // Grade selection buttons
        const gradeButtons = document.querySelectorAll('.grade-btn');
        gradeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const grade = btn.dataset.grade;
                this.selectGrade(grade);
            });
        });

        // Student form events
        const addStudentBtn = document.getElementById('addStudentBtn');
        const emptyStateAddBtn = document.getElementById('emptyStateAddBtn');
        const studentForm = document.getElementById('studentForm');
        const modalCloseBtn = document.getElementById('modalCloseBtn');
        const cancelBtn = document.getElementById('cancelBtn');
        const changeGradeBtn = document.getElementById('changeGradeBtn');
        const filterByGradeBtn = document.getElementById('filterByGradeBtn');

        addStudentBtn.addEventListener('click', () => this.openStudentModal());
        emptyStateAddBtn.addEventListener('click', () => this.openStudentModal());
        studentForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        modalCloseBtn.addEventListener('click', () => this.closeStudentModal());
        cancelBtn.addEventListener('click', () => this.closeStudentModal());
        changeGradeBtn.addEventListener('click', () => this.showGradeSelection());
        filterByGradeBtn.addEventListener('click', () => this.showGradeSelection());

        // Photo upload events
        const uploadPhotoBtn = document.getElementById('uploadPhotoBtn');
        const removePhotoBtn = document.getElementById('removePhotoBtn');
        const studentPhoto = document.getElementById('studentPhoto');
        const photoPreview = document.getElementById('photoPreview');

        uploadPhotoBtn.addEventListener('click', () => studentPhoto.click());
        removePhotoBtn.addEventListener('click', () => this.removePhoto());
        studentPhoto.addEventListener('change', (e) => this.handlePhotoUpload(e));
        photoPreview.addEventListener('click', () => studentPhoto.click());

        // Search functionality
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));

        // Event delegation for dynamically created buttons
        const tableBody = document.getElementById('studentsTableBody');
        if (tableBody) {
            tableBody.addEventListener('click', (e) => {
                // Find the button even if user clicks on icon or text inside button
                const target = e.target.closest('button');
                if (!target) {
                    console.log('No button clicked');
                    return;
                }

                const studentId = target.getAttribute('data-student-id');
                console.log('Button clicked, student ID:', studentId);
                
                if (!studentId) {
                    console.error('No student ID found on button');
                    return;
                }

                if (target.classList.contains('btn-edit')) {
                    console.log('Edit button clicked for:', studentId);
                    this.editStudent(studentId);
                } else if (target.classList.contains('btn-delete')) {
                    console.log('Delete button clicked for:', studentId);
                    this.deleteStudent(studentId);
                }
            });
            console.log('✅ Event delegation set up for student buttons');
        } else {
            console.error('❌ Could not find studentsTableBody element');
        }

        // Close modal on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeStudentModal();
                this.closeSidebar();
            }
        });
    }

    handleMenuClick(section) {
        // Update active menu item
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-section="${section}"]`).classList.add('active');

        if (section === 'students') {
            // Show all students by default when Students menu is clicked
            this.selectGrade('all');
        } else if (section === 'payments') {
            this.navigateToPayments();
        } else {
            this.showNotification(`${section.charAt(0).toUpperCase() + section.slice(1)} section coming soon!`, 'info');
        }
    }

    navigateToPayments() {
        try {
            const current = new URL(window.location.href);
            const parts = current.pathname.split('/');
            if (parts.length >= 2) {
                parts[parts.length - 2] = 'payment';
                parts[parts.length - 1] = 'index.html';
                current.pathname = parts.join('/');
                window.location.href = current.toString();
                return;
            }
        } catch {}
        // Fallback replacements for file:// or unusual contexts
        const fallback = window.location.href
            .replace(/student\\index\.html/i, 'payment/index.html')
            .replace(/student\/index\.html/i, 'payment/index.html');
        window.location.href = fallback;
    }

    showGradeSelection() {
        document.getElementById('gradeSelection').style.display = 'block';
        document.getElementById('studentsSection').classList.remove('active');
        this.currentGradeFilter = 'all';
    }

    selectGrade(grade) {
        this.currentGradeFilter = grade;
        
        // Update active grade button
        document.querySelectorAll('.grade-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-grade="${grade}"]`).classList.add('active');

        // Show students section
        document.getElementById('gradeSelection').style.display = 'none';
        document.getElementById('studentsSection').classList.add('active');

        // Update section title and filter info
        const sectionTitle = document.getElementById('sectionTitle');
        const gradeFilterInfo = document.getElementById('gradeFilterInfo');
        const currentGrade = document.getElementById('currentGrade');

        if (grade === 'all') {
            sectionTitle.textContent = 'All Students';
            gradeFilterInfo.style.display = 'none';
        } else {
            sectionTitle.textContent = `${grade} Students`;
            currentGrade.textContent = grade;
            gradeFilterInfo.style.display = 'flex';
        }

        this.renderStudents();
        this.updateEmptyState();
    }

    toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('overlay');
        const hamburgerBtn = document.getElementById('hamburgerBtn');
        const mainContent = document.querySelector('.main-content');

        sidebar.classList.toggle('open');
        overlay.classList.toggle('active');
        hamburgerBtn.classList.toggle('active');
        mainContent.classList.toggle('sidebar-open');
    }

    closeSidebar() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('overlay');
        const hamburgerBtn = document.getElementById('hamburgerBtn');
        const mainContent = document.querySelector('.main-content');

        sidebar.classList.remove('open');
        overlay.classList.remove('active');
        hamburgerBtn.classList.remove('active');
        mainContent.classList.remove('sidebar-open');
    }

    generateStudentId() {
        // Generate unique student ID with format: EBS-YYYY-NNNN
        const year = new Date().getFullYear();
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        return `EBS-${year}-${randomNum}`;
    }

    openStudentModal() {
        const modal = document.getElementById('studentModal');
        const form = document.getElementById('studentForm');
        const modalTitle = document.getElementById('modalTitle');

        form.reset();
        this.currentStudentId = null;
        modalTitle.textContent = 'Add New Student';
        const generatedId = this.generateStudentId();
        const studentIdInput = document.getElementById('studentId');
        if (studentIdInput) {
            studentIdInput.value = generatedId;
        }
        
        // Clear photo preview
        const photoPreview = document.getElementById('photoPreview');
        photoPreview.innerHTML = `
            <i class="fas fa-user-circle"></i>
            <span>Click to upload photo</span>
        `;

        if (modal) {
            modal.classList.add('active');
        }
    }

    closeStudentModal() {
        const modal = document.getElementById('studentModal');
        if (modal) {
            modal.classList.remove('active');
        }
        this.currentStudentId = null;
    }

    async handlePhotoUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            this.showNotification('Please select a valid image file', 'error');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            this.showNotification('Image size should be less than 5MB', 'error');
            return;
        }

        try {
            // Upload to Firebase Storage
            const photoUrl = await this.firebaseService.uploadFile(file, `students/${Date.now()}_${file.name}`);
            
            // Update preview
            const photoPreview = document.getElementById('photoPreview');
            photoPreview.innerHTML = `<img src="${photoUrl}" alt="Student Photo">`;
            
            this.showNotification('Photo uploaded successfully!', 'success');
        } catch (error) {
            console.error('❌ Error uploading photo:', error);
            this.showNotification('Failed to upload photo. Please try again.', 'error');
        }
    }

    removePhoto() {
        const photoPreview = document.getElementById('photoPreview');
        photoPreview.innerHTML = `
            <i class="fas fa-user-circle"></i>
            <span>Click to upload photo</span>
        `;
        document.getElementById('studentPhoto').value = '';
    }

    editStudent(studentId) {
        console.log('✏️ editStudent called with ID:', studentId);
        const student = this.students.find(s => s.id === studentId);
        
        if (!student) {
            console.error('❌ Student not found:', studentId);
            this.showNotification('Student not found', 'error');
            return;
        }

        console.log('Found student:', student.name);
        this.currentStudentId = studentId;
        
        // Populate form
        document.getElementById('studentId').value = student.studentId || student.id || '';
        document.getElementById('studentName').value = student.name;
        document.getElementById('studentGrade').value = student.grade;
        document.getElementById('dateOfBirth').value = student.dateOfBirth;
        document.getElementById('gender').value = student.gender;
        document.getElementById('guardianName').value = student.guardianName;
        document.getElementById('relationship').value = student.relationship;
        document.getElementById('phoneNumber').value = student.phoneNumber;
        document.getElementById('email').value = student.email;
        document.getElementById('address').value = student.address;
        document.getElementById('studentStatus').value = student.status || 'Active';
        document.getElementById('medicalInfo').value = student.medicalInfo || '';

        // Update photo preview
        if (student.photoUrl) {
            const photoPreview = document.getElementById('photoPreview');
            photoPreview.innerHTML = `<img src="${student.photoUrl}" alt="Student Photo">`;
        }

        // Open modal
        const modal = document.getElementById('studentModal');
        const modalTitle = document.getElementById('modalTitle');
        modalTitle.textContent = 'Edit Student';
        modal.style.display = 'flex';
    }

    calculateAge(dob) {
        if (!dob) return 'N/A';
        const today = new Date();
        const birthDate = new Date(dob);
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        
        return age;
    }

    formatDate(dateString) {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    renderStudents() {
        const tbody = document.getElementById('studentsTableBody');
        
        // Filter students by grade
        let filteredStudents = this.currentGradeFilter === 'all' 
            ? this.students 
            : this.students.filter(s => s.grade === this.currentGradeFilter);

        // Sort by enrollment date (newest first)
        filteredStudents.sort((a, b) => {
            const dateA = new Date(a.enrollmentDate || 0);
            const dateB = new Date(b.enrollmentDate || 0);
            return dateB - dateA;
        });

        tbody.innerHTML = filteredStudents.map(student => {
            const age = this.calculateAge(student.dateOfBirth);
            const formattedDob = this.formatDate(student.dateOfBirth);
            const photoHtml = student.photoUrl 
                ? `<img src="${student.photoUrl}" alt="${student.name}" class="student-photo">`
                : `<div class="student-photo-placeholder"><i class="fas fa-user"></i></div>`;
            const displayId = student.studentId || student.id || 'N/A';
            
            return `
            <tr class="fade-in">
                <td>${photoHtml}</td>
                <td><strong>${displayId}</strong></td>
                <td>${student.name}</td>
                <td><span class="grade-badge">${student.grade}</span></td>
                <td>${formattedDob}</td>
                <td>${age} years</td>
                <td><span class="status-badge ${(student.status || 'Active').toLowerCase()}">${student.status || 'Active'}</span></td>
                <td>${student.enrollmentDate ? this.formatDate(student.enrollmentDate) : 'N/A'}</td>
                <td>
                    <div class="guardian-info">
                        <div class="guardian-name">${student.guardianName || 'N/A'}</div>
                        <div class="guardian-relationship">${student.relationship || 'N/A'}</div>
                    </div>
                </td>
                <td>
                    <div class="contact-info">
                        <div class="phone-number">${student.phoneNumber || 'N/A'}</div>
                        ${student.email ? `<div class="email-address">${student.email}</div>` : ''}
                    </div>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-success btn-edit" data-student-id="${student.id}">
                            <i class="fas fa-edit"></i>
                            Edit
                        </button>
                        <button class="btn btn-danger btn-delete" data-student-id="${student.id}">
                            <i class="fas fa-trash"></i>
                            Delete
                        </button>
                    </div>
                </td>
            </tr>
        `;
        }).join('');

        this.updateEmptyState();
    }

    handleSearch(searchTerm) {
        const term = searchTerm.toLowerCase().trim();
        
        if (!term) {
            this.renderStudents();
            return;
        }

        const filtered = this.students.filter(student => {
            const friendlyId = (student.studentId || '').toLowerCase();
            const docId = (student.id || '').toLowerCase();
            const guardianName = student.guardianName?.toLowerCase() || '';
            const phone = student.phoneNumber?.toLowerCase() || '';
            const email = student.email?.toLowerCase() || '';

            return student.name.toLowerCase().includes(term) ||
                docId.includes(term) ||
                friendlyId.includes(term) ||
                guardianName.includes(term) ||
                phone.includes(term) ||
                email.includes(term);
        });

        const tbody = document.getElementById('studentsTableBody');
        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="11" style="text-align: center; padding: 2rem;">No students found matching your search.</td></tr>';
            return;
        }

        tbody.innerHTML = filtered.map(student => {
            const age = this.calculateAge(student.dateOfBirth);
            const formattedDob = this.formatDate(student.dateOfBirth);
            const photoHtml = student.photoUrl 
                ? `<img src="${student.photoUrl}" alt="${student.name}" class="student-photo">`
                : `<div class="student-photo-placeholder"><i class="fas fa-user"></i></div>`;
            const displayId = student.studentId || student.id || 'N/A';
            
            return `
            <tr class="fade-in">
                <td>${photoHtml}</td>
                <td><strong>${displayId}</strong></td>
                <td>${student.name}</td>
                <td><span class="grade-badge">${student.grade}</span></td>
                <td>${formattedDob}</td>
                <td>${age} years</td>
                <td><span class="status-badge ${(student.status || 'Active').toLowerCase()}">${student.status || 'Active'}</span></td>
                <td>${student.enrollmentDate ? this.formatDate(student.enrollmentDate) : 'N/A'}</td>
                <td>
                    <div class="guardian-info">
                        <div class="guardian-name">${student.guardianName || 'N/A'}</div>
                        <div class="guardian-relationship">${student.relationship || 'N/A'}</div>
                    </div>
                </td>
                <td>
                    <div class="contact-info">
                        <div class="phone-number">${student.phoneNumber || 'N/A'}</div>
                        ${student.email ? `<div class="email-address">${student.email}</div>` : ''}
                    </div>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-success btn-edit" data-student-id="${student.id}">
                            <i class="fas fa-edit"></i>
                            Edit
                        </button>
                        <button class="btn btn-danger btn-delete" data-student-id="${student.id}">
                            <i class="fas fa-trash"></i>
                            Delete
                        </button>
                    </div>
                </td>
            </tr>
        `;
        }).join('');
    }

    updateEmptyState() {
        const emptyState = document.getElementById('emptyState');
        const tableContainer = document.querySelector('.table-container');
        const emptyMessage = document.getElementById('emptyStateMessage');

        // Add null checks to prevent crashes
        if (!emptyState || !tableContainer) {
            console.warn('⚠️ Empty state elements not found in DOM');
            return;
        }

        // Check if there are students for the current filter
        const filteredStudents = this.currentGradeFilter === 'all'
            ? this.students
            : this.students.filter(s => s.grade === this.currentGradeFilter);

        if (filteredStudents.length === 0) {
            emptyState.style.display = 'block';
            tableContainer.style.display = 'none';
            
            if (emptyMessage) {
                if (this.currentGradeFilter === 'all') {
                    emptyMessage.textContent = 'Start by adding your first student to the system.';
                } else {
                    emptyMessage.textContent = `No students found in ${this.currentGradeFilter}. Add a student or select a different grade.`;
                }
            }
        } else {
            emptyState.style.display = 'none';
            tableContainer.style.display = 'block';
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Cleanup when leaving the page
    destroy() {
        if (this.unsubscribe) {
            this.unsubscribe();
        }
    }
}

// Initialize the system when page loads
window.addEventListener('DOMContentLoaded', () => {
    window.schoolSystem = new SchoolManagementSystem();
    console.log('✅ School Management System ready as window.schoolSystem');
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (window.schoolSystem) {
        window.schoolSystem.destroy();
    }
});
