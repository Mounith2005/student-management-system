document.addEventListener('DOMContentLoaded', function() {
    // Load initial data
    loadCourses();

    // Handle form submission
    document.getElementById('courseForm').addEventListener('submit', function(e) {
        e.preventDefault();
        addCourse();
    });
});

// Load courses
function loadCourses() {
    fetch('/api/courses')
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to fetch courses');
            }
            return response.json();
        })
        .then(data => {
            const tableBody = document.getElementById('coursesTableBody');
            tableBody.innerHTML = '';
            
            if (data.length === 0) {
                const row = document.createElement('tr');
                row.innerHTML = '<td colspan="5" class="text-center">No courses found</td>';
                tableBody.appendChild(row);
                return;
            }
            
            data.forEach(course => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${course.name}</td>
                    <td>${course.description || '-'}</td>
                    <td>${course.duration_months || '-'} months</td>
                    <td>${new Date(course.created_at).toLocaleDateString()}</td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="editCourse(${course.id})">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteCourse(${course.id})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        })
        .catch(error => {
            console.error('Error loading courses:', error);
            const tableBody = document.getElementById('coursesTableBody');
            tableBody.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center text-danger">
                        Failed to load courses. Please try again.
                    </td>
                </tr>
            `;
        });
}

// Add new course
function addCourse() {
    const courseData = {
        name: document.getElementById('courseName').value,
        description: document.getElementById('description').value,
        duration_months: parseInt(document.getElementById('duration').value) || null
    };

    fetch('/api/courses', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(courseData)
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(data => {
                throw new Error(data.message || 'Failed to add course');
            });
        }
        return response.json();
    })
    .then(data => {
        alert('Course added successfully!');
        document.getElementById('courseForm').reset();
        loadCourses();
    })
    .catch(error => {
        console.error('Error adding course:', error);
        alert(error.message || 'Failed to add course. Please try again.');
    });
}

// Edit course
function editCourse(id) {
    fetch(`/api/courses/${id}`)
        .then(response => response.json())
        .then(data => {
            document.getElementById('courseName').value = data.name;
            document.getElementById('courseCode').value = data.code;
            document.getElementById('credits').value = data.credits;
            document.getElementById('description').value = data.description || '';
            
            // Change form submit handler to update instead of add
            const form = document.getElementById('courseForm');
            form.onsubmit = function(e) {
                e.preventDefault();
                updateCourse(id);
            };
            
            // Change button text
            form.querySelector('button[type="submit"]').textContent = 'Update Course';
        })
        .catch(error => {
            console.error('Error loading course:', error);
            alert('Failed to load course details. Please try again.');
        });
}

// Update course
function updateCourse(id) {
    const courseData = {
        name: document.getElementById('courseName').value,
        code: document.getElementById('courseCode').value,
        credits: parseInt(document.getElementById('credits').value),
        description: document.getElementById('description').value
    };

    fetch(`/api/courses/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(courseData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('Course updated successfully!');
            // Reset form and its submit handler
            const form = document.getElementById('courseForm');
            form.reset();
            form.onsubmit = function(e) {
                e.preventDefault();
                addCourse();
            };
            form.querySelector('button[type="submit"]').textContent = 'Add Course';
            loadCourses();
        } else {
            alert(data.message || 'Failed to update course.');
        }
    })
    .catch(error => {
        console.error('Error updating course:', error);
        alert('Failed to update course. Please try again.');
    });
}

// Delete course
function deleteCourse(id) {
    if (confirm('Are you sure you want to delete this course? This will also delete all associated enrollments and grades.')) {
        fetch(`/api/courses/${id}`, {
            method: 'DELETE'
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(data => {
                    throw new Error(data.message || 'Failed to delete course');
                });
            }
            return response.json();
        })
        .then(data => {
            if (data.success) {
                alert('Course deleted successfully!');
                loadCourses();
            } else {
                throw new Error(data.message || 'Failed to delete course');
            }
        })
        .catch(error => {
            console.error('Error deleting course:', error);
            alert(error.message || 'Failed to delete course. Please try again.');
        });
    }
} 