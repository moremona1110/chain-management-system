document.addEventListener('DOMContentLoaded', () => {
    // Authentication Check
    const userSession = localStorage.getItem('user');
    if (!userSession && !window.location.pathname.includes('login.html') && !window.location.pathname.includes('register.html')) {
        window.location.href = 'login.html';
        return;
    }

    const userData = userSession ? JSON.parse(userSession) : null;
    if (userData) {
        const displayUser = document.getElementById('display-username');
        if (displayUser) displayUser.textContent = userData.username;
    }

    // Logout Handler
    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('user');
            window.location.href = 'login.html';
        });
    }

    // API Endpoints
    const API_URL = 'http://localhost:8080/api';

    // State
    let chains = [];
    let groups = [];
    let currentFilter = '';

    // DOM Elements
    const body = document.body;
    const themeCheckbox = document.getElementById('checkbox');
    const navDashboard = document.getElementById('nav-dashboard');
    const navManage = document.getElementById('nav-manage-chains');
    const viewDashboard = document.getElementById('dashboard-view');
    const viewManage = document.getElementById('manage-chains-view');
    const pageTitle = document.getElementById('page-title');
    const btnShowAdd = document.getElementById('btn-show-add-form');
    const modal = document.getElementById('chain-modal');
    const modalTitle = document.getElementById('modal-title');
    const closeBtn = document.querySelector('.close-btn');
    const btnCancel = document.getElementById('btn-cancel');
    const chainForm = document.getElementById('chain-form');
    const errorMsg = document.getElementById('form-error');

    const inputChainId = document.getElementById('form-chain-id');
    const inputCompanyName = document.getElementById('company-name');
    const inputGstnNo = document.getElementById('gstn-no');
    const selectGroup = document.getElementById('group-select');

    const tableBody = document.getElementById('chains-table-body');
    const filterSelect = document.getElementById('filter-group-select');
    const statTotalChains = document.getElementById('total-chains-stat');

    // Theme Toggle
    themeCheckbox.addEventListener('change', () => {
        if (themeCheckbox.checked) {
            body.classList.replace('light-mode', 'dark-mode');
        } else {
            body.classList.replace('dark-mode', 'light-mode');
        }
    });

    // Navigation
    navDashboard.addEventListener('click', (e) => {
        e.preventDefault();
        navDashboard.classList.add('active');
        navManage.classList.remove('active');
        viewDashboard.classList.remove('hidden');
        viewManage.classList.add('hidden');
        pageTitle.textContent = 'Dashboard';
        updateDashboard();
    });

    navManage.addEventListener('click', (e) => {
        e.preventDefault();
        navManage.classList.add('active');
        navDashboard.classList.remove('active');
        viewManage.classList.remove('hidden');
        viewDashboard.classList.add('hidden');
        pageTitle.textContent = 'Manage Chains';
    });

    // Load Data
    async function fetchData() {
        try {
            const [groupsRes, chainsRes] = await Promise.all([
                fetch(`${API_URL}/groups`),
                fetch(`${API_URL}/chains`)
            ]);

            groups = await groupsRes.json();
            chains = await chainsRes.json();

            populateGroupSelects();
            renderTable();
            updateDashboard();
        } catch (error) {
            console.error('Error fetching data:', error);
            // Optionally show an alert or notification if the user runs index.html directly from file
        }
    }

    function populateGroupSelects() {
        const optionsHTML = groups.map(g => `<option value="${g.id}">${g.groupName}</option>`).join('');

        // Populate modal select
        selectGroup.innerHTML = `<option value="" disabled selected>-- Select Group --</option>` + optionsHTML;

        // Populate filter select
        filterSelect.innerHTML = `<option value="">All Groups</option>` + optionsHTML;
    }

    function renderTable() {
        tableBody.innerHTML = '';

        const filteredChains = currentFilter
            ? chains.filter(c => c.group.id == currentFilter)
            : chains;

        filteredChains.forEach(chain => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${chain.chainId}</td>
                <td>${chain.group.groupName}</td>
                <td>${chain.companyName}</td>
                <td>${chain.gstnNo}</td>
                <td>
                    <button class="btn btn-sm btn-edit" data-id="${chain.chainId}">Edit</button>
                    <button class="btn btn-sm btn-delete" data-id="${chain.chainId}">Delete</button>
                </td>
            `;
            tableBody.appendChild(row);
        });

        // Add event listeners to dynamic buttons
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => openModal(e.target.dataset.id));
        });

        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => deleteChain(e.target.dataset.id));
        });
    }

    function updateDashboard() {
        statTotalChains.textContent = chains.length;
    }

    // Modal Operations
    function openModal(chainId = null) {
        errorMsg.classList.add('hidden');
        if (chainId) {
            modalTitle.textContent = 'Update Company';
            const chain = chains.find(c => c.chainId == chainId);
            inputChainId.value = chain.chainId;
            inputCompanyName.value = chain.companyName;
            inputGstnNo.value = chain.gstnNo;
            selectGroup.value = chain.group.id;
        } else {
            modalTitle.textContent = 'Add Company';
            chainForm.reset();
            inputChainId.value = '';
        }
        modal.classList.remove('hidden');
    }

    function closeModal() {
        modal.classList.add('hidden');
        chainForm.reset();
    }

    btnShowAdd.addEventListener('click', () => openModal());
    closeBtn.addEventListener('click', closeModal);
    btnCancel.addEventListener('click', closeModal);

    // Form Submission
    chainForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorMsg.classList.add('hidden');

        const companyName = inputCompanyName.value.trim();
        const gstnNo = inputGstnNo.value.trim();
        const groupId = selectGroup.value;
        const chainId = inputChainId.value;

        if (!companyName || !gstnNo || !groupId) {
            showError("All fields are required.");
            return;
        }

        if (gstnNo.length !== 15) {
            showError("GSTN Number must be exactly 15 characters.");
            return;
        }

        const payload = {
            companyName,
            gstnNo,
            group: { id: parseInt(groupId) }
        };

        const method = chainId ? 'PUT' : 'POST';
        const url = chainId ? `${API_URL}/chains/${chainId}` : `${API_URL}/chains`;

        try {
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errorMessage = await response.text();
                showError(errorMessage || "Operation failed.");
                return;
            }

            // Success
            closeModal();
            fetchData(); // Reload data

            // Navigate to dashboard automatically as per requirement
            navDashboard.click();

        } catch (error) {
            showError("Network error. Could not save data. Make sure Spring Boot Server is running on port 8080.");
        }
    });

    async function deleteChain(chainId) {
        if (!confirm("Are you sure you want to delete this company?")) return;

        try {
            const response = await fetch(`${API_URL}/chains/${chainId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                fetchData(); // Reload data
                navDashboard.click(); // as per requirements auto navigate to dashboard
            } else {
                alert("Failed to delete.");
            }
        } catch (error) {
            alert("Network error.");
        }
    }

    function showError(msg) {
        errorMsg.textContent = msg;
        errorMsg.classList.remove('hidden');
    }

    // Filtering
    filterSelect.addEventListener('change', (e) => {
        currentFilter = e.target.value;
        renderTable();
    });

    // Initial load
    fetchData();
});
