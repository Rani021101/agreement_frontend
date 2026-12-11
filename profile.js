
const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}

const nameElement = document.getElementById("name");
if (nameElement) {
    nameElement.innerText = localStorage.getItem("name") || "N/A";
}

const empElement = document.getElementById("empId");
if (empElement) {
    empElement.innerText = localStorage.getItem("emp_id") || "N/A";
}

// Escape values before inserting API or localStorage data into HTML.
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function formatDate(value) {
    if (!value) return "Date unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return escapeHTML(value);
    }

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

async function handleResponse(response) {
    if (response.status === 401) {
        localStorage.clear();
        window.location.href = "login.html";
        return false;
    }

    if (!response.ok) {
        throw new Error("Unable to load data. Please try again.");
    }

    return true;
}

loadProfile();

async function loadProfile() {
    await loadStats();
    await loadRenewals();
    await loadActivities();
}

async function loadStats() {
    try {
        const response = await fetch(
            `${CONFIG.BASE_URL}/dashboard_stats`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (!await handleResponse(response)) return;

        const data = await response.json();

        document.getElementById("total").innerText = data.total ?? 0;
        document.getElementById("renewals").innerText = data.renewals ?? 0;

    } catch (error) {
        console.error("Stats error:", error);
    }
}

async function loadRenewals() {
    try {
        const response = await fetch(
            `${CONFIG.BASE_URL}/upcoming_renewals`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (!await handleResponse(response)) return;

        const data = await response.json();
        const container = document.getElementById("renewalList");

        if (!container) return;

        container.innerHTML = "";

        if (!data.length) {
            container.innerHTML = `
                <div class="popup-empty">
                    <span>✓</span>
                    <p>No upcoming renewals</p>
                </div>
            `;
            return;
        }

        data.slice(0, 5).forEach(item => {
            container.innerHTML += `
                <div class="renewal-card">
                    <div class="renewal-card-icon">📅</div>
                    <div class="renewal-card-content">
                        <strong>${escapeHTML(item.building_name)}</strong>
                        <p>${formatDate(item.renewal_date)}</p>
                    </div>
                </div>
            `;
        });

        if (data.length > 5) {
            container.innerHTML += `
                <button
                    class="report-btn"
                    onclick="location.href='dashboard.html#renewalSection'">
                    View All (${data.length})
                </button>
            `;
        }

    } catch (error) {
        console.error("Renewals error:", error);
    }
}

async function loadActivities() {
    try {
        const response = await fetch(
            `${CONFIG.BASE_URL}/recent_activities`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (!await handleResponse(response)) return;

        const activities = await response.json();
        const container = document.getElementById("activityList");

        if (!container) return;

        container.innerHTML = "";

        if (!activities.length) {
            container.innerHTML = `
                <div class="popup-empty">
                    <span>📋</span>
                    <p>No recent activities</p>
                </div>
            `;
            return;
        }

        activities.slice(0, 5).forEach(item => {
            const activity = getActivityStyle(item.type);

            container.innerHTML += `
                <div class="activity-card">
                    <div class="activity-icon ${activity.className}">
                        ${activity.icon}
                    </div>

                    <div class="activity-content">
                        <div class="activity-description">
                            ${escapeHTML(item.description)}
                        </div>

                        <small>
                            ${formatDateTime(item.created_on)}
                        </small>
                    </div>
                </div>
            `;
        });

    } catch (error) {
        console.error("Activities error:", error);
    }
}

function getActivityStyle(type) {
    const styles = {
        ADD: { icon: "＋", className: "activity-add" },
        EDIT: { icon: "✎", className: "activity-edit" },
        DELETE: { icon: "−", className: "activity-delete" }
    };

    return styles[type] || {
        icon: "📋",
        className: "activity-default"
    };
}

function formatDateTime(value) {
    if (!value) return "Date unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return escapeHTML(value);
    }

    return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function exportAgreements() {
    closeModal();

    window.open(
        `${CONFIG.BASE_URL}/export_agreements`,
        "_blank"
    );
}

function logout() {
    const confirmed = confirm("Do you want to logout?");

    if (!confirmed) return;

    localStorage.clear();
    window.location.href = "login.html";
}

function openModal(title, content) {
    document.getElementById("modalTitle").innerText = title;
    document.getElementById("modalBody").innerHTML = content;
    document.getElementById("modal").style.display = "block";
}

function closeModal() {
    document.getElementById("modal").style.display = "none";
}

function openUserModal() {
    const name = escapeHTML(localStorage.getItem("name") || "N/A");
    const empId = escapeHTML(localStorage.getItem("emp_id") || "N/A");

    openModal("👤 User Information", `
        <div class="popup-profile">
            <div class="popup-avatar">👤</div>
            <h3>${name}</h3>
            <span class="popup-status">
                <span class="status-dot"></span> Active Account
            </span>
        </div>

        <div class="popup-info-list">
            <div class="popup-info-item">
                <span>Employee Name</span>
                <strong>${name}</strong>
            </div>

            <div class="popup-info-item">
                <span>Employee ID</span>
                <strong>${empId}</strong>
            </div>

            <div class="popup-info-item">
                <span>Account Status</span>
                <strong class="active-text">Active</strong>
            </div>
        </div>
    `);
}

async function openStatsModal() {
    try {
        const response = await fetch(
            `${CONFIG.BASE_URL}/dashboard_stats`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (!await handleResponse(response)) return;

        const data = await response.json();

        const stats = [
            { label: "Total Agreements", value: data.total, icon: "📄", className: "stat-blue" },
            { label: "Pending", value: data.pending, icon: "⏳", className: "stat-orange" },
            { label: "Registered", value: data.registered, icon: "✓", className: "stat-green" },
            { label: "Cancelled", value: data.cancelled, icon: "✕", className: "stat-red" },
            { label: "Renewals", value: data.renewals, icon: "🔔", className: "stat-purple" }
        ];

        const html = `
            <div class="popup-stats-grid">
                ${stats.map(item => `
                    <div class="popup-stat-card ${item.className}">
                        <div class="popup-stat-icon">${item.icon}</div>
                        <strong>${escapeHTML(item.value ?? 0)}</strong>
                        <span>${item.label}</span>
                    </div>
                `).join("")}
            </div>
        `;

        openModal("📊 Agreement Statistics", html);

    } catch (error) {
        console.error("Statistics error:", error);
        openModal("📊 Agreement Statistics", `
            <div class="popup-empty">
                <p>Unable to load statistics. Please try again.</p>
            </div>
        `);
    }
}

async function openRenewalModal() {
    try {
        const response = await fetch(
            `${CONFIG.BASE_URL}/upcoming_renewals`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (!await handleResponse(response)) return;

        const data = await response.json();

        let html = "";

        if (!data.length) {
            html = `
                <div class="popup-empty">
                    <span>✓</span>
                    <p>No upcoming renewals</p>
                </div>
            `;
        } else {
            html = `
                <div class="popup-section-note">
                    ${data.length} upcoming renewal(s)
                </div>

                <div class="popup-renewal-list">
                    ${data.map(item => `
                        <div
                            class="renewal-card clickable-card"
                            onclick="openAgreementDetails(${Number(item.sr_no)})">

                            <div class="renewal-card-icon">📅</div>

                            <div class="renewal-card-content">
                                <strong>${escapeHTML(item.building_name)}</strong>
                                <p>${formatDate(item.renewal_date)}</p>
                                <small>
                                    Status: ${escapeHTML(item.status || "N/A")}
                                </small>
                            </div>

                            <div class="arrow">›</div>
                        </div>
                    `).join("")}
                </div>
            `;
        }

        openModal("🔔 Upcoming Renewals", html);

    } catch (error) {
        console.error("Renewals error:", error);
        openModal("🔔 Upcoming Renewals", `
            <div class="popup-empty">
                <p>Unable to load renewals. Please try again.</p>
            </div>
        `);
    }
}

async function openActivityModal() {
    try {
        const empId = localStorage.getItem("emp_id");

        const response = await fetch(
            `${CONFIG.BASE_URL}/my_activities/${encodeURIComponent(empId)}`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (!await handleResponse(response)) return;

        const data = await response.json();

        let html = "";

        if (!data.length) {
            html = `
                <div class="popup-empty">
                    <span>📋</span>
                    <p>No recent activities</p>
                </div>
            `;
        } else {
            html = `
                <div class="popup-timeline">
                    ${data.map(item => {
                        const activity = getActivityStyle(item.type);

                        return `
                            <div class="popup-timeline-item">
                                <div class="activity-icon ${activity.className}">
                                    ${activity.icon}
                                </div>

                                <div class="activity-content">
                                    <div class="activity-description">
                                        ${escapeHTML(item.description)}
                                    </div>

                                    <small>
                                        ${formatDateTime(item.created_on)}
                                    </small>
                                </div>
                            </div>
                        `;
                    }).join("")}
                </div>
            `;
        }

        openModal("📋 Recent Activities", html);

    } catch (error) {
        console.error("Activity error:", error);
        openModal("📋 Recent Activities", `
            <div class="popup-empty">
                <p>Unable to load activities. Please try again.</p>
            </div>
        `);
    }
}

function openReportModal() {
    openModal("📥 Export Reports", `
        <div class="popup-report-intro">
            <div class="popup-report-icon">📊</div>
            <h3>Export your reports</h3>
            <p>Choose the report you want to download.</p>
        </div>

        <div class="popup-report-list">
            <button
                class="export-btn popup-export-btn"
                onclick="exportAgreements()">
                <span>📄</span>
                <span>
                    <strong>Export Agreements</strong>
                    <small>Download agreement records</small>
                </span>
                <span class="arrow">›</span>
            </button>

            <button
                class="export-btn popup-export-btn"
                onclick="exportRenewals()">
                <span>🔔</span>
                <span>
                    <strong>Export Renewals</strong>
                    <small>Download upcoming renewal records</small>
                </span>
                <span class="arrow">›</span>
            </button>
        </div>
    `);
}

function openAgreementDetails(sr_no) {
    closeModal();

    window.location.href =
        `agreement_details.html?id=${encodeURIComponent(sr_no)}`;
}
