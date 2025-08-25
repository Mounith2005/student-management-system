document.addEventListener('DOMContentLoaded', () => {
    loadStudents();
    setupFormHandler();
});

function showMessage(message, isError = false) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${isError ? 'danger' : 'success'} alert-dismissible fade show`;
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    document.querySelector('.container').insertBefore(alertDiv, document.querySelector('.card'));
    setTimeout(() => alertDiv.remove(), 5000);
}

function loadStudents() {
    fetch('/api/students')
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(students => {
            const tableBody = document.getElementById('studentTableBody');
            tableBody.innerHTML = '';
            
            students.forEach(student => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${student.id}</td>
                    <td>${student.name}</td>
                    <td>${student.roll_number}</td>
                    <td>${student.grade}</td>
                    <td>${student.course || '-'}</td>
                    <td>${student.phone_number || '-'}</td>
                    <td>${student.email}</td>
                    <td class="action-buttons">
                        <button class="btn btn-sm btn-warning" onclick="editStudent(${student.id})">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteStudent(${student.id})">Delete</button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        })
        .catch(error => {
            console.error('Error loading students:', error);
            showMessage('Error loading students. Please try again.', true);
        });
}

function setupFormHandler() {
    const form = document.getElementById('studentForm');
    const rollNumberInput = document.getElementById('roll_number');
    const emailInput = document.getElementById('email');
    const submitButton = document.getElementById('submitButton');
    const cancelButton = document.getElementById('cancelButton');

    // Add input event listeners for real-time validation
    rollNumberInput.addEventListener('input', debounce(() => {
        checkRollNumber(rollNumberInput.value);
    }, 500));

    emailInput.addEventListener('input', debounce(() => {
        checkEmail(emailInput.value);
    }, 500));

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const studentId = document.getElementById('student_id').value;
        const studentData = {
            name: document.getElementById('name').value,
            roll_number: rollNumberInput.value,
            grade: document.getElementById('grade').value,
            email: emailInput.value,
            date_of_birth: document.getElementById('date_of_birth').value,
            gender: document.getElementById('gender').value,
            phone_number: document.getElementById('phone_number').value,
            address: document.getElementById('address').value,
            parent_name: document.getElementById('parent_name').value,
            parent_contact: document.getElementById('parent_contact').value,
            course: document.getElementById('course').value,
            enrollment_date: document.getElementById('enrollment_date').value
        };

        try {
            const url = studentId ? `/api/students/${studentId}` : '/api/students';
            const method = studentId ? 'PUT' : 'POST';
            
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(studentData)
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || `Error ${studentId ? 'updating' : 'adding'} student`);
            }
            
            resetForm();
            loadStudents();
            showMessage(`Student ${studentId ? 'updated' : 'added'} successfully!`);
        } catch (error) {
            console.error(`Error ${studentId ? 'updating' : 'adding'} student:`, error);
            showMessage(error.message || `Error ${studentId ? 'updating' : 'adding'} student. Please try again.`, true);
        }
    });
}

function resetForm() {
    const form = document.getElementById('studentForm');
    form.reset();
    document.getElementById('student_id').value = '';
    document.getElementById('submitButton').textContent = 'Add Student';
    document.getElementById('cancelButton').style.display = 'none';
}

// Debounce function to limit API calls
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

async function checkRollNumber(rollNumber) {
    if (!rollNumber) return;
    
    try {
        const response = await fetch(`/api/students/check/${rollNumber}`);
        if (!response.ok) {
            throw new Error('Error checking roll number');
        }
        const data = await response.json();
        
        if (data.exists) {
            showMessage('Roll number already exists', true);
            document.getElementById('roll_number').setCustomValidity('Roll number already exists');
        } else {
            document.getElementById('roll_number').setCustomValidity('');
        }
    } catch (error) {
        console.error('Error checking roll number:', error);
        showMessage('Error checking roll number. Please try again.', true);
    }
}

async function checkEmail(email) {
    if (!email) return;
    
    try {
        const response = await fetch(`/api/students/check/${email}`);
        if (!response.ok) {
            throw new Error('Error checking email');
        }
        const data = await response.json();
        
        if (data.exists) {
            showMessage('Email already exists', true);
            document.getElementById('email').setCustomValidity('Email already exists');
        } else {
            document.getElementById('email').setCustomValidity('');
        }
    } catch (error) {
        console.error('Error checking email:', error);
        showMessage('Error checking email. Please try again.', true);
    }
}

function editStudent(id) {
    fetch(`/api/students/${id}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Error fetching student details');
            }
            return response.json();
        })
        .then(student => {
            document.getElementById('student_id').value = student.id;
            document.getElementById('name').value = student.name;
            document.getElementById('roll_number').value = student.roll_number;
            document.getElementById('grade').value = student.grade;
            document.getElementById('email').value = student.email;
            document.getElementById('date_of_birth').value = student.date_of_birth || '';
            document.getElementById('gender').value = student.gender || '';
            document.getElementById('phone_number').value = student.phone_number || '';
            document.getElementById('address').value = student.address || '';
            document.getElementById('parent_name').value = student.parent_name || '';
            document.getElementById('parent_contact').value = student.parent_contact || '';
            document.getElementById('course').value = student.course || '';
            document.getElementById('enrollment_date').value = student.enrollment_date || '';
            
            document.getElementById('submitButton').textContent = 'Update Student';
            document.getElementById('cancelButton').style.display = 'inline-block';
        })
        .catch(error => {
            console.error('Error fetching student:', error);
            showMessage(error.message || 'Error fetching student details. Please try again.', true);
        });
}

function deleteStudent(id) {
    if (confirm('Are you sure you want to delete this student?')) {
        fetch(`/api/students/${id}`, {
            method: 'DELETE'
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(data => {
                    throw new Error(data.error || 'Error deleting student');
                });
            }
            return response.json();
        })
        .then(data => {
            loadStudents();
            showMessage('Student deleted successfully!');
        })
        .catch(error => {
            console.error('Error deleting student:', error);
            showMessage(error.message || 'Error deleting student. Please try again.', true);
        });
    }
} 