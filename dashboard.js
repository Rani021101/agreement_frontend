const token =
    localStorage.getItem("token");

if(!token){
    window.location.href =
        "login.html";
}
async function loadDashboardStats() {

    const response =
        await fetch(
            `${CONFIG.BASE_URL}/dashboard_stats`,
    
        {
            headers:{
                "Authorization":
                    `Bearer ${token}`
            }
        }
    );
    if(response.status === 401){

    localStorage.clear();

    window.location.href =
        "login.html";

    return;
}

    const data =
        await response.json();

    document.getElementById("totalAgreements")
        .innerText = data.total;

    document.getElementById("pendingCount")
        .innerText = data.pending;

    document.getElementById("registeredCount")
        .innerText = data.registered;
    
    document.getElementById("notRegisteredCount")
        .innerText = data.not_registered;

    document.getElementById("cancelledCount")
        .innerText = data.cancelled;

    document.getElementById("renewalCount")
        .innerText = data.renewals;
    
    document.getElementById("totalRevenue").innerText =
        `₹${data.total_revenue.toLocaleString()}`;

    document.getElementById("receivedAmount").innerText =
        `₹${data.received_amount.toLocaleString()}`;

    document.getElementById("pendingAmount").innerText =
        `₹${data.pending_amount.toLocaleString()}`;

    document.getElementById(
        "monthlyRevenue"
    ).innerText =
        `₹${Number(data.monthly_total).toLocaleString()}`;

    document.getElementById(
        "monthlyReceived"
    ).innerText =
        `₹${Number(data.monthly_received).toLocaleString()}`;

    document.getElementById(
        "monthlyPending"
    ).innerText =
        `₹${Number(data.monthly_pending).toLocaleString()}`;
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

        if (response.status === 401) {
            localStorage.clear();
            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Failed to load renewals");
        }

        const data = await response.json();

        const container =
            document.getElementById("renewalList");

        container.innerHTML = "";

        if (data.length === 0) {
            container.innerHTML =
                "<p>No upcoming renewals</p>";
            return;
        }

        data.forEach(item => {

            container.innerHTML += `
                <div class="renewal-card"
                     onclick="openAgreementDetails(${item.sr_no})">

                    <div class="renewal-info">

                        <strong>
                            ${item.building_name}
                        </strong>

                        <p>
                            📅 ${item.renewal_date}
                        </p>

                    </div>

                    <div class="renewal-status">

                        <select
                             class="status-select ${data.renewal_status?.toLowerCase().replaceAll(' ', '-') || 'pending'}"
                            onclick="event.stopPropagation()"
                            onchange="updateRenewalStatus(
                                ${item.sr_no},
                                this.value,
                                this
                            )"
                        >

                            <option value="Pending"
                                ${item.renewal_status === "Pending" ? "selected" : ""}>
                                🟡 Pending
                            </option>

                            <option value="Renewed"
                                ${item.renewal_status === "Renewed" ? "selected" : ""}>
                                🟢 Renewed
                            </option>

                            <option value="Not Renewed"
                                ${item.renewal_status === "Not Renewed" ? "selected" : ""}>
                                🔴 Not Renewed
                            </option>

                        </select>

                    </div>

                    <div class="arrow">
                        ›
                    </div>

                </div>
            `;
        });

    } catch (error) {

        console.error("Renewal loading error:", error);

        document.getElementById("renewalList").innerHTML =
            "<p>Unable to load renewals</p>";
    }
}


function openAgreementDetails(sr_no){

    window.location.href =
        `agreement_details.html?id=${sr_no}`;
}

async function loadActivities(){

    const response =
    await fetch(
        `${CONFIG.BASE_URL}/recent_activities`,
       
        {
            headers:{
                "Authorization":
                    `Bearer ${token}`
            }
        }
    );
    if(response.status === 401){

        localStorage.clear();

        window.location.href =
            "login.html";

        return;
    }
    const activities =
        await response.json();

    const container =
        document.getElementById(
            "activityList"
        );

    container.innerHTML = "";

    activities.forEach(item => {

        let icon = "📋";

        if(item.type === "ADD"){
            icon = "🟢";
        }

        if(item.type === "EDIT"){
            icon = "🟡";
        }

        if(item.type === "DELETE"){
            icon = "🔴";
        }

    container.innerHTML += `
<div class="activity-card">

    <div class="activity-top">

        <div class="activity-icon">
            ${icon}
        </div>

        <div class="activity-content">

            <div class="activity-description">
                ${item.description}
            </div>

            <div class="activity-user">
                👤 ${item.name} (${item.emp_id})
            </div>

            <div class="activity-time">
                🕒 ${new Date(item.created_on).toLocaleString()}
            </div>

        </div>

    </div>

</div>
`;
    });
}



window.onload = () => {

    loadDashboardStats();

    loadRenewals();

    loadActivities();
};


function logout() {

    const confirmed =
        confirm(
            "Do you want to logout?"
        );

    if (!confirmed) {
        return;
    }

    localStorage.clear();

    window.location.href =
        "login.html";
}

function openAgreements(status){

    window.location.href =
        `agreements.html?status=${status}`;
}

function openRenewals(){

    window.location.href =
        "agreements.html?status=renewal";
}

function openPendingPayments(){

    window.location.href =
        "agreements.html?payment_status=pending";
}

function openMonthlyPendingPayments(){

    window.location.href =
        "agreements.html?payment_status=monthly_pending";
}

async function updateRenewalStatus(srNo, status) {

    try {

        const response = await fetch(
            `${CONFIG.BASE_URL}/update_renewal_status/${srNo}`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify({
                    renewal_status: status
                })
            }
        );

        if (response.status === 401) {
            localStorage.clear();
            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Failed to update status");
        }

        // Refresh upcoming renewals
        await loadRenewals();

    } catch (error) {

        console.error(error);

        alert("Error updating renewal status");

    }
}