document.addEventListener('DOMContentLoaded', function() {
    // Load dashboard data
    loadDashboardData();
    loadRecentGrades();
    loadRecentAttendance();
});

// Load dashboard overview data
async function loadDashboardData() {
    try {
        const response = await fetch('/api/dashboard');
        if (!response.ok) throw new Error('Failed to fetch dashboard data');
        
        const data = await response.json();
        
        // Update statistics cards
        document.getElementById('totalStudents').textContent = data.total_students;
        document.getElementById('totalCourses').textContent = data.total_courses;
        document.getElementById('activeEnrollments').textContent = data.active_enrollments;
        document.getElementById('avgAttendance').textContent = `${data.avg_attendance}%`;
    } catch (error) {
        utils.handleApiError(error, 'Failed to load dashboard data');
    }
}

// Load recent grades
async function loadRecentGrades() {
    try {
        const response = await fetch('/api/grades/recent');
        if (!response.ok) throw new Error('Failed to fetch recent grades');
        
        const grades = await response.json();
        const tableBody = document.getElementById('recentGrades');
        tableBody.innerHTML = '';

        if (!grades || grades.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td colspan="4" class="text-center text-muted">No recent grades found</td>
            `;
            tableBody.appendChild(row);
            return;
        }

        grades.forEach(grade => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${grade.student_name || 'N/A'}</td>
                <td>${grade.course_name || 'N/A'}</td>
                <td><span class="badge ${getGradeBadgeClass(grade.grade_value)}">${grade.grade_value || 'N/A'}</span></td>
                <td>${grade.created_at ? utils.formatDateLocal(grade.created_at) : 'N/A'}</td>
            `;
            tableBody.appendChild(row);
        });
    } catch (error) {
        console.error('Error loading recent grades:', error);
        const tableBody = document.getElementById('recentGrades');
        tableBody.innerHTML = `
            <tr>
                <td colspan="4" class="text-center text-danger">
                    <i class="bi bi-exclamation-triangle"></i> Failed to load grade records
                </td>
            </tr>
        `;
        utils.handleApiError(error, 'Failed to load recent grades');
    }
}

// Load recent attendance
async function loadRecentAttendance() {
    try {
        const response = await fetch('/api/attendance/recent');
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to fetch recent attendance');
        }
        
        const records = await response.json();
        const tableBody = document.getElementById('recentAttendance');
        tableBody.innerHTML = '';

        if (!records || records.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td colspan="4" class="text-center text-muted">No recent attendance records found</td>
            `;
            tableBody.appendChild(row);
            return;
        }

        records.forEach(record => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${record.student_name || 'N/A'}</td>
                <td>${record.course_name || 'N/A'}</td>
                <td><span class="badge ${getStatusBadgeClass(record.status)}">${record.status || 'Unknown'}</span></td>
                <td>${record.date ? utils.formatDateLocal(record.date) : 'N/A'}</td>
            `;
            tableBody.appendChild(row);
        });
    } catch (error) {
        console.error('Error loading recent attendance:', error);
        const tableBody = document.getElementById('recentAttendance');
        tableBody.innerHTML = `
            <tr>
                <td colspan="4" class="text-center text-danger">
                    <i class="bi bi-exclamation-triangle"></i> Failed to load attendance records
                </td>
            </tr>
        `;
        utils.handleApiError(error, 'Failed to load recent attendance');
    }
}

// Helper function to get badge class based on grade
function getGradeBadgeClass(grade) {
    if (grade.startsWith('A')) {
        return 'bg-success';
    } else if (grade.startsWith('B')) {
        return 'bg-info';
    } else if (grade.startsWith('C')) {
        return 'bg-warning';
    } else if (grade.startsWith('D')) {
        return 'bg-danger';
    } else {
        return 'bg-secondary';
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