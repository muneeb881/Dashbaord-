/* DATABASE */
let customers = JSON.parse(localStorage.getItem("efuCustomers") || "[]");
let currentPage = 1;
const recordsPerPage = 5;

/* SAVE DATA */
function saveData() {
    localStorage.setItem("efuCustomers", JSON.stringify(customers));
}

/* NAVIGATION */
function navigateTo(page, event) {
    if (event) event.preventDefault();

    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.remove("active");
    });

    document.getElementById(page).classList.add("active");

    document.querySelectorAll("[data-page]").forEach(link => {
        link.classList.remove("active");

        if (link.dataset.page === page) {
            link.classList.add("active");
        }
    });

    const titles = {
        dashboard: "Dashboard",
        customers: "Customers",
        records: "Customer Records",
        reports: "Reports",
        settings: "Settings",
        profile: "My Profile"
    };

    document.getElementById("breadcrumbTitle").textContent = titles[page];

    closeSidebar();
    document.getElementById("profileDropdown").classList.remove("active");

    refreshAll();
}

document.querySelectorAll("[data-page]").forEach(link => {
    link.addEventListener("click", function(event) {
        navigateTo(this.dataset.page, event);
    });
});

/* SIDEBAR */
function toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("active");
    document.getElementById("overlay").classList.toggle("active");
}

function closeSidebar() {
    document.getElementById("sidebar").classList.remove("active");
    document.getElementById("overlay").classList.remove("active");
}

/* PROFILE DROPDOWN */
function toggleProfile(event) {
    event.stopPropagation();
    document.getElementById("profileDropdown").classList.toggle("active");
}

document.addEventListener("click", function() {
    document.getElementById("profileDropdown").classList.remove("active");
});

/* ADD CUSTOMER MODAL */
function openAddModal() {
    document.getElementById("customerForm").reset();
    document.getElementById("editId").value = "";

    document.getElementById("modalTitle").textContent = "Add New Customer";
    document.getElementById("saveButton").textContent = "Save Record";

    document.getElementById("customerModal").classList.add("active");
}

/* CLOSE MODAL */
function closeModal() {
    document.getElementById("customerModal").classList.remove("active");
}

/* SAVE / UPDATE CUSTOMER */
document.getElementById("customerForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const id = document.getElementById("editId").value;

    const customer = {
        firstName: document.getElementById("firstName").value.trim(),
        lastName: document.getElementById("lastName").value.trim(),
        cnic: document.getElementById("cnic").value.trim(),
        msisdn: document.getElementById("msisdn").value.trim(),
        age: document.getElementById("age").value,
        city: document.getElementById("city").value.trim(),
        agentId: document.getElementById("agentId").value.trim(),
        agentName: document.getElementById("agentName").value.trim()
    };

    if (!customer.firstName || !customer.lastName) {
        alert("First Name and Last Name are required.");
        return;
    }

    const duplicate = customers.some(c =>
        c.cnic === customer.cnic && String(c.id) !== id
    );

    if (duplicate) {
        alert("This CNIC already exists!");
        return;
    }

    if (id) {
        const index = customers.findIndex(c => String(c.id) === id);

        if (index === -1) {
            alert("Customer record not found.");
            return;
        }

        customers[index] = { ...customers[index], ...customer };

        alert("Customer record updated successfully!");

    } else {
        customer.id = Date.now();
        customers.push(customer);

        alert("Customer record added successfully!");
    }

    saveData();
    closeModal();

    currentPage = 1;
    refreshAll();
});

/* EDIT CUSTOMER */
function editCustomer(id) {
    const customer = customers.find(c => String(c.id) === String(id));

    if (!customer) {
        alert("Customer not found!");
        return;
    }

    document.getElementById("editId").value = customer.id;
    document.getElementById("firstName").value = customer.firstName;
    document.getElementById("lastName").value = customer.lastName;
    document.getElementById("cnic").value = customer.cnic;
    document.getElementById("msisdn").value = customer.msisdn;
    document.getElementById("age").value = customer.age;
    document.getElementById("city").value = customer.city;
    document.getElementById("agentId").value = customer.agentId;
    document.getElementById("agentName").value = customer.agentName;

    document.getElementById("modalTitle").textContent = "Edit Customer Record";
    document.getElementById("saveButton").textContent = "Update Record";

    document.getElementById("customerModal").classList.add("active");
}

/* VIEW CUSTOMER */
function viewCustomer(id) {
    const customer = customers.find(c => String(c.id) === String(id));

    if (!customer) return;

    const fields = {
        "First Name": customer.firstName,
        "Last Name": customer.lastName,
        "CNIC": customer.cnic,
        "MSISDN": customer.msisdn,
        "Age": customer.age,
        "City": customer.city,
        "Agent ID": customer.agentId,
        "Agent Name": customer.agentName
    };

    const container = document.getElementById("customerDetails");

    container.innerHTML = "";

    Object.entries(fields).forEach(([label, value]) => {
        const p = document.createElement("p");
        const strong = document.createElement("strong");

        strong.textContent = label + ":";

        p.append(strong, document.createTextNode(value || "-"));

        container.appendChild(p);
    });

    document.getElementById("viewModal").classList.add("active");
}

/* CLOSE VIEW MODAL */
function closeViewModal() {
    document.getElementById("viewModal").classList.remove("active");
}

/* DELETE CUSTOMER */
function deleteCustomer(id) {
    const customer = customers.find(c => String(c.id) === String(id));

    if (!customer) return;

    if (!confirm(
        "Are you sure you want to delete " +
        customer.firstName + " " + customer.lastName + "?"
    )) return;

    customers = customers.filter(c => String(c.id) !== String(id));

    saveData();
    refreshAll();

    alert("Customer deleted successfully!");
}

/* SEARCH AND CUSTOMER TABLE */
function renderCustomers() {
    const table = document.getElementById("customerTable");

    const search = document.getElementById("searchInput").value
        .toLowerCase().trim();

    const filtered = customers.filter(c =>
        Object.values(c).some(value =>
            String(value).toLowerCase().includes(search)
        )
    );

    const totalPages = Math.ceil(filtered.length / recordsPerPage);

    if (totalPages > 0 && currentPage > totalPages) {
        currentPage = totalPages;
    }

    const start = (currentPage - 1) * recordsPerPage;

    const pageRecords = filtered.slice(
        start,
        start + recordsPerPage
    );

    table.innerHTML = "";

    if (pageRecords.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="9" style="text-align:center;padding:30px">
                    No customer records found.
                </td>
            </tr>
        `;
    }

    pageRecords.forEach(c => {
        const row = document.createElement("tr");

        [
            c.firstName,
            c.lastName,
            c.cnic,
            c.msisdn,
            c.age,
            c.city,
            c.agentId,
            c.agentName
        ].forEach(value => {
            const td = document.createElement("td");
            td.textContent = value || "-";
            row.appendChild(td);
        });

        const action = document.createElement("td");

        const view = document.createElement("button");
        view.className = "action-btn view-btn";
        view.textContent = "View";
        view.onclick = () => viewCustomer(c.id);

        const edit = document.createElement("button");
        edit.className = "action-btn edit-btn";
        edit.textContent = "Edit";
        edit.onclick = () => editCustomer(c.id);

        const del = document.createElement("button");
        del.className = "action-btn delete-btn";
        del.textContent = "Delete";
        del.onclick = () => deleteCustomer(c.id);

        action.append(view, edit, del);

        row.appendChild(action);
        table.appendChild(row);
    });

    document.getElementById("paginationInfo").textContent =
        filtered.length === 0
            ? "0 records"
            : `${start + 1} - ${Math.min(start + recordsPerPage, filtered.length)} of ${filtered.length} records`;

    renderPagination(totalPages);
}

/* PAGINATION */
function renderPagination(totalPages) {
    const box = document.getElementById("paginationButtons");

    box.innerHTML = "";

    if (totalPages <= 1) return;

    const prev = document.createElement("button");
    prev.textContent = "Previous";
    prev.disabled = currentPage === 1;

    prev.onclick = () => {
        currentPage--;
        renderCustomers();
    };

    box.appendChild(prev);

    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement("button");

        btn.textContent = i;

        if (i === currentPage) {
            btn.classList.add("active");
        }

        btn.onclick = () => {
            currentPage = i;
            renderCustomers();
        };

        box.appendChild(btn);
    }

    const next = document.createElement("button");

    next.textContent = "Next";
    next.disabled = currentPage === totalPages;

    next.onclick = () => {
        currentPage++;
        renderCustomers();
    };

    box.appendChild(next);
}

/* CUSTOMER RECORDS */
function renderRecords() {
    const table = document.getElementById("recordsTable");

    table.innerHTML = "";

    if (customers.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="8" style="text-align:center;padding:30px">
                    No records available.
                </td>
            </tr>
        `;
        return;
    }

    customers.forEach(c => {
        const row = document.createElement("tr");

        [
            c.firstName,
            c.lastName,
            c.cnic,
            c.msisdn,
            c.age,
            c.city,
            c.agentId,
            c.agentName
        ].forEach(value => {
            const td = document.createElement("td");

            td.textContent = value || "-";

            row.appendChild(td);
        });

        table.appendChild(row);
    });
}

/* DASHBOARD */
function updateDashboard() {
    document.getElementById("dashTotal").textContent = customers.length;

    const cities = new Set(
        customers.map(c => c.city.toLowerCase()).filter(Boolean)
    );

    const agents = new Set(
        customers.map(c => c.agentId.toLowerCase()).filter(Boolean)
    );

    document.getElementById("dashCities").textContent = cities.size;
    document.getElementById("dashAgents").textContent = agents.size;

    const table = document.getElementById("recentTable");

    table.innerHTML = "";

    customers.slice(-5).reverse().forEach(c => {
        const row = document.createElement("tr");

        [
            c.firstName,
            c.lastName,
            c.cnic,
            c.city,
            c.agentName
        ].forEach(value => {
            const td = document.createElement("td");

            td.textContent = value || "-";

            row.appendChild(td);
        });

        table.appendChild(row);
    });

    if (customers.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="5" style="text-align:center;padding:25px">
                    No customer records available.
                </td>
            </tr>
        `;
    }
}

/* REPORTS */
function renderReports() {
    const cityReport = document.getElementById("cityReport");
    const agentReport = document.getElementById("agentReport");

    cityReport.innerHTML = "";
    agentReport.innerHTML = "";

    const cities = {};
    const agents = {};

    customers.forEach(c => {
        if (c.city.trim()) {
            const name = c.city.trim();
            cities[name] = (cities[name] || 0) + 1;
        }

        if (c.agentName.trim()) {
            const name = c.agentName.trim();
            agents[name] = (agents[name] || 0) + 1;
        }
    });

    function addRows(container, data) {
        const entries = Object.entries(data);

        if (entries.length === 0) {
            container.textContent = "No data available.";
            return;
        }

        entries.forEach(([name, count]) => {
            const row = document.createElement("div");

            row.className = "report-row";

            const label = document.createElement("span");
            label.textContent = name;

            const value = document.createElement("strong");
            value.textContent = count;

            row.append(label, value);

            container.appendChild(row);
        });
    }

    addRows(cityReport, cities);
    addRows(agentReport, agents);
}

/* EXPORT CSV */
function exportCSV() {
    if (customers.length === 0) {
        alert("No records available!");
        return;
    }

    const headers = [
        "First Name",
        "Last Name",
        "CNIC",
        "MSISDN",
        "Age",
        "City",
        "Agent ID",
        "Agent Name"
    ];

    const keys = [
        "firstName",
        "lastName",
        "cnic",
        "msisdn",
        "age",
        "city",
        "agentId",
        "agentName"
    ];

    const escapeCSV = value =>
        '"' + String(value ?? "").replace(/"/g, '""') + '"';

    const rows = [
        headers.map(escapeCSV).join(","),

        ...customers.map(c =>
            keys.map(key => escapeCSV(c[key])).join(",")
        )
    ];

    const blob = new Blob(
        ["\uFEFF" + rows.join("\n")],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "EFU_Customer_Records.csv";

    link.click();

    URL.revokeObjectURL(url);
}

/* SETTINGS */
function saveSettings() {
    localStorage.setItem(
        "efuAppName",
        document.getElementById("appName").value
    );

    localStorage.setItem(
        "efuAdminName",
        document.getElementById("adminName").value
    );

    alert("Settings saved successfully!");
}

/* PROFILE */
function saveProfile() {
    const name = document.getElementById("profileName").value.trim();

    if (!name) {
        alert("Please enter your name.");
        return;
    }

    localStorage.setItem("efuAdminName", name);

    updateProfileName(name);

    alert("Profile updated successfully!");
}

function updateProfileName(name) {
    document.getElementById("navName").textContent = name;
    document.getElementById("dropdownName").textContent = name;
}

/* LOGIN SYSTEM */
document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let username = document.getElementById("username").value.trim();
    let password = document.getElementById("password").value;

    let error = document.getElementById("loginError");

    if (username === "admin" && password === "12345") {

        sessionStorage.setItem("efuLoggedIn", "true");
        sessionStorage.setItem("efuUser", "Administrator");

        document.body.classList.remove("logged-out");

        updateProfileName("Administrator");

        error.textContent = "";

        document.getElementById("loginForm").reset();

    } else {
        error.textContent = "Invalid Username or Password!";
    }
});

/* CHECK LOGIN */
function checkLogin() {
    if (sessionStorage.getItem("efuLoggedIn") === "true") {

        document.body.classList.remove("logged-out");

        updateProfileName(
            sessionStorage.getItem("efuUser") || "Administrator"
        );

    } else {
        document.body.classList.add("logged-out");
    }
}

/* LOGOUT */
function logout(event) {
    if (event) event.preventDefault();

    if (confirm("Are you sure you want to logout?")) {

        sessionStorage.removeItem("efuLoggedIn");
        sessionStorage.removeItem("efuUser");

        document.body.classList.add("logged-out");

        document.getElementById("loginForm").reset();
        document.getElementById("loginError").textContent = "";

        alert("Successfully Logged Out!");
    }
}

/* INITIALIZE */
checkLogin();

/* REFRESH ALL DATA */
function refreshAll() {
    saveData();
    updateDashboard();
    renderCustomers();
    renderRecords();
    renderReports();
}

/* INITIAL LOAD */
const savedName = localStorage.getItem("efuAdminName");
const savedApp = localStorage.getItem("efuAppName");

if (savedName) {
    document.getElementById("adminName").value = savedName;
    document.getElementById("profileName").value = savedName;

    updateProfileName(savedName);
}

if (savedApp) {
    document.getElementById("appName").value = savedApp;
}

refreshAll();
