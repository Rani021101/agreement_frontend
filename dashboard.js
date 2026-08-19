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

    const response =
    await fetch(
        `${CONFIG.BASE_URL}/upcoming_renewals`,
      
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

    const container =
        document.getElementById(
            "renewalList"
        );

    container.innerHTML = "";

    if(data.length === 0){

        container.innerHTML =
            "<p>No upcoming renewals</p>";

        return;
    }

    data.forEach(item => {

        container.innerHTML += `
    <div
        class="renewal-card clickable-card"
        onclick="openAgreementDetails(${item.sr_no})">

        <div>

            <strong>
                ${item.building_name}
            </strong>

            <p>📅 ${item.renewal_date}</p>

            <small>
                Status: ${item.status}
            </small>

        </div>

        <div class="arrow">›</div>

    </div>
`;
    });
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