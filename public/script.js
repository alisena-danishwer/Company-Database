// public/script.js

// Updated code to handle authentication and fetching employees
document.addEventListener('DOMContentLoaded', () => {
    // Check if the current page is the admin dashboard
    if (window.location.pathname.endsWith('/admin.html')) {
        const sessionId = localStorage.getItem('adminSessionId');
        
        // 1. Check for Session ID and Redirect if missing
        if (!sessionId) {
            alert('You must log in to view the admin dashboard.');
            window.location.href = 'login.html';
            // Stop execution since we are redirecting
            return; 
        }
        
        // 2. If Session ID exists, fetch data
        fetchEmployees(sessionId);
        
        // 3. Set up the Logout button
        const logoutButton = document.getElementById('logoutButton');
        if (logoutButton) {
            logoutButton.addEventListener('click', () => {
                localStorage.removeItem('adminSessionId'); // Clear the stored session
                alert('Logged out successfully.');
                window.location.href = 'login.html'; // Redirect to login
            });
        }
    }
});


function fetchEmployees(sessionId) {
    // 1. Fetch now includes the method and the Authorization header
    fetch('/api/employees', {
        method: 'GET',
        headers: {
            // Send the stored session ID (token) to the server
            'Authorization': sessionId 
        }
    }) 
    .then(response => {
        // 2. Handle 403 Forbidden status (server rejected the session)
        if (response.status === 403) {
            localStorage.removeItem('adminSessionId');
            alert('Session expired or invalid. Please log in again.');
            window.location.href = 'login.html';
            return { error: 'Access Denied' }; // Return a dummy object to stop processing
        }
        
        return response.json();
    })
    .then(data => {
        // Check if the response is an error message (though 403 handles most cases)
        if (data && data.error) {
             console.error('API Error:', data.error);
             return; 
        }
        
        const tableBody = document.querySelector('#employeeTable tbody');
        tableBody.innerHTML = ''; // Clear existing data

        if (data.length === 0) {
            const row = tableBody.insertRow();
            const cell = row.insertCell();
            cell.colSpan = 6;
            cell.textContent = "No employees registered yet.";
            return;
        }

        data.forEach(employee => {
            const row = tableBody.insertRow();
            
            // Insert a cell for each piece of data
            row.insertCell().textContent = employee.id;
            row.insertCell().textContent = employee.full_name;
            row.insertCell().textContent = employee.country;
            row.insertCell().textContent = `$${parseFloat(employee.salary).toFixed(2)}`; // Format salary
            row.insertCell().textContent = employee.position;
            row.insertCell().textContent = employee.registration_date;
        });
    })
    .catch(error => {
        console.error('Network or Parsing Error:', error);
        const tableBody = document.querySelector('#employeeTable tbody');
        tableBody.innerHTML = `<tr><td colspan="6" style="color: red;">Error loading data. See console for details.</td></tr>`;
    });
}