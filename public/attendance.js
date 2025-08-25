document.addEventListener('DOMContentLoaded', function() {
    // Load initial data
    loadStudents();
    loadCourses();
    loadAttendanceRecords();

    // Form submission handler
    document.getElementById('attendanceForm').addEventListener('submit', function(e) {
        e.preventDefault();
        markAttendance();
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

// Load attendance records
async function loadAttendanceRecords() {
    try {
        const response = await fetch('/api/attendance');
        if (!response.ok) throw new Error('Failed to fetch attendance records');
        
        const records = await response.json();
        const tableBody = document.getElementById('attendanceTableBody');
        tableBody.innerHTML = '';

        records.forEach(record => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${record.student_name}</td>
                <td>${record.course_name}</td>
                <td>${utils.formatDateLocal(record.date)}</td>
                <td><span class="badge ${getStatusBadgeClass(record.status)}">${record.status}</span></td>
                <td>${record.remarks || '-'}</td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="editAttendance(${record.id})">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteAttendance(${record.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    } catch (error) {
        utils.handleApiError(error, 'Failed to load attendance records');
    }
}

// Mark attendance
async function markAttendance() {
    const attendanceData = {
        student_id: document.getElementById('student').value,
        course_id: document.getElementById('course').value,
        date: document.getElementById('date').value,
        status: document.getElementById('status').value,
        remarks: document.getElementById('remarks').value
    };

    if (!utils.validateForm(attendanceData)) return;

    try {
        const response = await fetch('/api/attendance', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(attendanceData)
        });

        if (!response.ok) throw new Error('Failed to mark attendance');
        
        const result = await response.json();
        if (result.success) {
            utils.showSuccess('Attendance marked successfully');
            utils.resetForm('attendanceForm');
            loadAttendanceRecords();
        } else {
            throw new Error(result.message || 'Failed to mark attendance');
        }
    } catch (error) {
        utils.handleApiError(error, 'Failed to mark attendance');
    }
}

// Edit attendance record
async function editAttendance(id) {
    try {
        const response = await fetch(`/api/attendance/${id}`);
        if (!response.ok) throw new Error('Failed to fetch attendance record');
        
        const record = await response.json();
        document.getElementById('student').value = record.student_id;
        document.getElementById('course').value = record.course_id;
        document.getElementById('date').value = utils.formatDate(record.date);
        document.getElementById('status').value = record.status;
        document.getElementById('remarks').value = record.remarks || '';

        // Change form submission to update instead of create
        const form = document.getElementById('attendanceForm');
        form.onsubmit = function(e) {
            e.preventDefault();
            updateAttendance(id);
        };
        
        // Change button text
        form.querySelector('button[type="submit"]').textContent = 'Update Attendance';
    } catch (error) {
        utils.handleApiError(error, 'Failed to load attendance record');
    }
}

// Update attendance record
async function updateAttendance(id) {
    const attendanceData = {
        student_id: document.getElementById('student').value,
        course_id: document.getElementById('course').value,
        date: document.getElementById('date').value,
        status: document.getElementById('status').value,
        remarks: document.getElementById('remarks').value
    };

    if (!utils.validateForm(attendanceData)) return;

    try {
        const response = await fetch(`/api/attendance/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(attendanceData)
        });

        if (!response.ok) throw new Error('Failed to update attendance');
        
        const result = await response.json();
        if (result.success) {
            utils.showSuccess('Attendance updated successfully');
            utils.resetForm('attendanceForm');
            loadAttendanceRecords();
            
            // Reset form submission to create new record
            const form = document.getElementById('attendanceForm');
            form.onsubmit = function(e) {
                e.preventDefault();
                markAttendance();
            };
            form.querySelector('button[type="submit"]').textContent = 'Mark Attendance';
        } else {
            throw new Error(result.message || 'Failed to update attendance');
        }
    } catch (error) {
        utils.handleApiError(error, 'Failed to update attendance');
    }
}

// Delete attendance record
async function deleteAttendance(id) {
    if (!utils.confirmAction('Are you sure you want to delete this attendance record?')) {
        return;
    }

    try {
        const response = await fetch(`/api/attendance/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Failed to delete attendance record');
        
        const result = await response.json();
        if (result.success) {
            utils.showSuccess('Attendance record deleted successfully');
            loadAttendanceRecords();
        } else {
            throw new Error(result.message || 'Failed to delete attendance record');
        }
    } catch (error) {
        utils.handleApiError(error, 'Failed to delete attendance record');
    }
}

// Helper function to get badge class based on status
function getStatusBadgeClass(status) {
    switch (status.toLowerCase()) {
        case 'present':
            return 'bg-success';
        case 'absent':
            return 'bg-danger';
        case 'late':
            return 'bg-warning';
        default:
            return 'bg-secondary';
    }
} 