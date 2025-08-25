document.addEventListener('DOMContentLoaded', function() {
    // Load initial data
    loadStudents();
    loadCourses();
    loadEnrollments();

    // Form submission handler
    document.getElementById('enrollmentForm').addEventListener('submit', function(e) {
        e.preventDefault();
        addEnrollment();
    });
});

// Load students into the dropdown
async function loadStudents() {
    try {
        const response = await fetch('/api/students');
        if (!response.ok) throw new Error('Failed to fetch students');
        
        const students = await response.json();
        const studentSelect = document.getElementById('student');
        studentSelect.innerHTML = '<option value="">Select Student</option>';
        
        students.forEach(student => {
            const option = document.createElement('option');
            option.value = student.id;
            option.textContent = `${student.name} (${student.roll_number})`;
            studentSelect.appendChild(option);
        });
    } catch (error) {
        utils.handleApiError(error, 'Failed to load students');
    }
}

// Load courses into the dropdown
async function loadCourses() {
    try {
        const response = await fetch('/api/courses');
        if (!response.ok) throw new Error('Failed to fetch courses');
        
        const courses = await response.json();
        const courseSelect = document.getElementById('course');
        courseSelect.innerHTML = '<option value="">Select Course</option>';
        
        courses.forEach(course => {
            const option = document.createElement('option');
            option.value = course.id;
            option.textContent = course.name;
            courseSelect.appendChild(option);
        });
    } catch (error) {
        utils.handleApiError(error, 'Failed to load courses');
    }
}

// Load enrollments
async function loadEnrollments() {
    try {
        const response = await fetch('/api/enrollments');
        if (!response.ok) throw new Error('Failed to fetch enrollments');
        
        const enrollments = await response.json();
        const tableBody = document.getElementById('enrollmentsTableBody');
        tableBody.innerHTML = '';

        enrollments.forEach(enrollment => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${enrollment.student_name}</td>
                <td>${enrollment.course_name}</td>
                <td>${utils.formatDate(enrollment.enrollment_date)}</td>
                <td><span class="badge ${getStatusBadgeClass(enrollment.status)}">${enrollment.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="editEnrollment(${enrollment.id})">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteEnrollment(${enrollment.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    } catch (error) {
        utils.handleApiError(error, 'Failed to load enrollments');
    }
}

// Add enrollment
async function addEnrollment() {
    const enrollmentData = {
        student_id: document.getElementById('student').value,
        course_id: document.getElementById('course').value,
        enrollment_date: document.getElementById('enrollmentDate').value,
        status: document.getElementById('status').value
    };

    if (!utils.validateForm(enrollmentData)) return;

    try {
        const response = await fetch('/api/enrollments', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(enrollmentData)
        });

        if (!response.ok) throw new Error('Failed to add enrollment');
        
        const result = await response.json();
        if (result.success) {
            utils.showSuccess('Enrollment added successfully');
            utils.resetForm('enrollmentForm');
            loadEnrollments();
        } else {
            throw new Error(result.message || 'Failed to add enrollment');
        }
    } catch (error) {
        utils.handleApiError(error, 'Failed to add enrollment');
    }
}

// Edit enrollment
async function editEnrollment(id) {
    try {
        const response = await fetch(`/api/enrollments/${id}`);
        if (!response.ok) throw new Error('Failed to fetch enrollment');
        
        const enrollment = await response.json();
        document.getElementById('student').value = enrollment.student_id;
        document.getElementById('course').value = enrollment.course_id;
        document.getElementById('enrollmentDate').value = utils.formatDateToISO(enrollment.enrollment_date);
        document.getElementById('status').value = enrollment.status;

        // Change form submission to update instead of create
        const form = document.getElementById('enrollmentForm');
        form.onsubmit = function(e) {
            e.preventDefault();
            updateEnrollment(id);
        };
        
        // Change button text
        form.querySelector('button[type="submit"]').textContent = 'Update Enrollment';
    } catch (error) {
        utils.handleApiError(error, 'Failed to load enrollment');
    }
}

// Update enrollment
async function updateEnrollment(id) {
    const enrollmentData = {
        student_id: document.getElementById('student').value,
        course_id: document.getElementById('course').value,
        enrollment_date: document.getElementById('enrollmentDate').value,
        status: document.getElementById('status').value
    };

    if (!utils.validateForm(enrollmentData)) return;

    try {
        const response = await fetch(`/api/enrollments/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(enrollmentData)
        });

        if (!response.ok) throw new Error('Failed to update enrollment');
        
        const result = await response.json();
        if (result.success) {
            utils.showSuccess('Enrollment updated successfully');
            utils.resetForm('enrollmentForm');
            loadEnrollments();
            
            // Reset form submission to create new record
            const form = document.getElementById('enrollmentForm');
            form.onsubmit = function(e) {
                e.preventDefault();
                addEnrollment();
            };
            form.querySelector('button[type="submit"]').textContent = 'Add Enrollment';
        } else {
            throw new Error(result.message || 'Failed to update enrollment');
        }
    } catch (error) {
        utils.handleApiError(error, 'Failed to update enrollment');
    }
}

// Delete enrollment
async function deleteEnrollment(id) {
    if (!utils.confirmAction('Are you sure you want to delete this enrollment?')) {
        return;
    }

    try {
        const response = await fetch(`/api/enrollments/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Failed to delete enrollment');
        
        const result = await response.json();
        if (result.success) {
            utils.showSuccess('Enrollment deleted successfully');
            loadEnrollments();
        } else {
            throw new Error(result.message || 'Failed to delete enrollment');
        }
    } catch (error) {
        utils.handleApiError(error, 'Failed to delete enrollment');
    }
}

// Helper function to get badge class based on status
function getStatusBadgeClass(status) {
    switch (status.toLowerCase()) {
        case 'active':
            return 'bg-success';
        case 'completed':
            return 'bg-info';
        case 'dropped':
            return 'bg-danger';
        default:
            return 'bg-secondary';
    }
} 