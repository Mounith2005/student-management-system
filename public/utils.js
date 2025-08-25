// Utility functions for the application

// Format date to YYYY-MM-DD
function formatDate(date) {
    return new Date(date).toLocaleDateString();
}

// Format date to ISO string (YYYY-MM-DD)
function formatDateToISO(date) {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0];
}

// Format date to local string
function formatDateLocal(date) {
    return new Date(date).toLocaleDateString();
}

// Show success message
function showSuccess(message) {
    alert(message); // You can replace this with a better UI notification
}

// Show error message
function showError(message) {
    alert(message); // You can replace this with a better UI notification
}

// Handle API errors
function handleApiError(error, defaultMessage) {
    console.error(error);
    showError(error.message || defaultMessage);
}

// Validate form data
function validateForm(data) {
    for (const [key, value] of Object.entries(data)) {
        if (!value && key !== 'remarks') {
            showError(`Please fill in all required fields`);
            return false;
        }
    }
    return true;
}

// Reset form
function resetForm(formId) {
    document.getElementById(formId).reset();
}

// Confirm action
function confirmAction(message) {
    return confirm(message);
}

// Export functions
window.utils = {
    formatDate,
    formatDateToISO,
    formatDateLocal,
    showSuccess,
    showError,
    handleApiError,
    validateForm,
    resetForm,
    confirmAction
}; 