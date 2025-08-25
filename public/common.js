// Common utility functions
const utils = {
    // Format date to YYYY-MM-DD
    formatDate: (date) => {
        return new Date(date).toISOString().split('T')[0];
    },

    // Format date to local string
    formatDateLocal: (date) => {
        return new Date(date).toLocaleDateString();
    },

    // Show success message
    showSuccess: (message) => {
        alert(message); // Replace with a better notification system
    },

    // Show error message
    showError: (message) => {
        alert(message); // Replace with a better notification system
    },

    // Confirm action
    confirmAction: (message) => {
        return confirm(message);
    },

    // Handle API errors
    handleApiError: (error, customMessage = 'An error occurred') => {
        console.error(error);
        utils.showError(customMessage);
    },

    // Validate form
    validateForm: (formData) => {
        for (const [key, value] of Object.entries(formData)) {
            if (!value && value !== 0) {
                utils.showError(`Please fill in all required fields`);
                return false;
            }
        }
        return true;
    },

    // Reset form
    resetForm: (formId) => {
        const form = document.getElementById(formId);
        if (form) {
            form.reset();
        }
    },

    // Set active nav item
    setActiveNavItem: () => {
        const currentPath = window.location.pathname;
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            if (link.getAttribute('href') === currentPath.split('/').pop()) {
                link.classList.add('active');
            }
        });
    }
};

// Initialize common functionality
document.addEventListener('DOMContentLoaded', function() {
    // Set active nav item
    utils.setActiveNavItem();

    // Add loading indicators to all forms
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function() {
            const submitBtn = this.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Loading...';
            }
        });
    });
}); 