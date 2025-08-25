document.addEventListener('DOMContentLoaded', function() {
    // Load initial data
    loadStudents();
    loadCourses();
    loadGrades();

    // Form submission handler
    document.getElementById('gradeForm').addEventListener('submit', function(e) {
        e.preventDefault();
        addGrade();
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

// Load grades
async function loadGrades() {
    try {
        const response = await fetch('/api/grades');
        if (!response.ok) throw new Error('Failed to fetch grades');
        
        const grades = await response.json();
        const tableBody = document.getElementById('gradesTableBody');
        tableBody.innerHTML = '';

        grades.forEach(grade => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${grade.student_name}</td>
                <td>${grade.course_name}</td>
                <td><span class="badge ${getGradeBadgeClass(grade.grade_value)}">${grade.grade_value}</span></td>
                <td>${grade.semester}</td>
                <td>${grade.academic_year}</td>
                <td>${grade.remarks || '-'}</td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="editGrade(${grade.id})">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteGrade(${grade.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    } catch (error) {
        utils.handleApiError(error, 'Failed to load grades');
    }
}

// Add grade
async function addGrade() {
    const gradeData = {
        student_id: document.getElementById('student').value,
        course_id: document.getElementById('course').value,
        grade_value: document.getElementById('grade').value,
        semester: document.getElementById('semester').value,
        academic_year: document.getElementById('academicYear').value,
        remarks: document.getElementById('remarks').value
    };

    if (!utils.validateForm(gradeData)) return;

    try {
        const response = await fetch('/api/grades', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(gradeData)
        });

        if (!response.ok) throw new Error('Failed to add grade');
        
        const result = await response.json();
        if (result.success) {
            utils.showSuccess('Grade added successfully');
            utils.resetForm('gradeForm');
            loadGrades();
        } else {
            throw new Error(result.message || 'Failed to add grade');
        }
    } catch (error) {
        utils.handleApiError(error, 'Failed to add grade');
    }
}

// Edit grade
async function editGrade(id) {
    try {
        const response = await fetch(`/api/grades/${id}`);
        if (!response.ok) throw new Error('Failed to fetch grade');
        
        const grade = await response.json();
        document.getElementById('student').value = grade.student_id;
        document.getElementById('course').value = grade.course_id;
        document.getElementById('grade').value = grade.grade_value;
        document.getElementById('semester').value = grade.semester;
        document.getElementById('academicYear').value = grade.academic_year;
        document.getElementById('remarks').value = grade.remarks || '';

        // Change form submission to update instead of create
        const form = document.getElementById('gradeForm');
        form.onsubmit = function(e) {
            e.preventDefault();
            updateGrade(id);
        };
        
        // Change button text
        form.querySelector('button[type="submit"]').textContent = 'Update Grade';
    } catch (error) {
        utils.handleApiError(error, 'Failed to load grade');
    }
}

// Update grade
async function updateGrade(id) {
    const gradeData = {
        student_id: document.getElementById('student').value,
        course_id: document.getElementById('course').value,
        grade_value: document.getElementById('grade').value,
        semester: document.getElementById('semester').value,
        academic_year: document.getElementById('academicYear').value,
        remarks: document.getElementById('remarks').value
    };

    if (!utils.validateForm(gradeData)) return;

    try {
        const response = await fetch(`/api/grades/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(gradeData)
        });

        if (!response.ok) throw new Error('Failed to update grade');
        
        const result = await response.json();
        if (result.success) {
            utils.showSuccess('Grade updated successfully');
            utils.resetForm('gradeForm');
            loadGrades();
            
            // Reset form submission to create new record
            const form = document.getElementById('gradeForm');
            form.onsubmit = function(e) {
                e.preventDefault();
                addGrade();
            };
            form.querySelector('button[type="submit"]').textContent = 'Add Grade';
        } else {
            throw new Error(result.message || 'Failed to update grade');
        }
    } catch (error) {
        utils.handleApiError(error, 'Failed to update grade');
    }
}

// Delete grade
async function deleteGrade(id) {
    if (!utils.confirmAction('Are you sure you want to delete this grade?')) {
        return;
    }

    try {
        const response = await fetch(`/api/grades/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Failed to delete grade');
        
        const result = await response.json();
        if (result.success) {
            utils.showSuccess('Grade deleted successfully');
            loadGrades();
        } else {
            throw new Error(result.message || 'Failed to delete grade');
        }
    } catch (error) {
        utils.handleApiError(error, 'Failed to delete grade');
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