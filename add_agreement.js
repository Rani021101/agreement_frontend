const token =
    localStorage.getItem("token");

if(!token){
    window.location.href =
        "login.html";
}

document.getElementById("agreementForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const owners = getOwners();
    const tenants = getTenants();

    // Validate owner details
    if (owners.some(o => !o.name || !o.contact)) {
        showMessage("Please enter all owner names and contact numbers.", "error");
        return;
    }

    // Validate tenant details
    if (tenants.some(t => !t.name || !t.contact)) {
        showMessage("Please enter all tenant names and contact numbers.", "error");
        return;
    }

    const data = {
        emp_id: localStorage.getItem("emp_id"),

        building_name: document.getElementById("building_name").value,
        token_no: document.getElementById("token_no").value || null,
        agent_name: document.getElementById("agent_name").value,

        total_pay: document.getElementById("total_pay").value
            ? Number(document.getElementById("total_pay").value) : null,

        received: document.getElementById("received").value
            ? Number(document.getElementById("received").value) : null,

        // Multiple contacts
        owners: owners,
        tenants: tenants,

        // Keep first contact in legacy fields for compatibility
        owner_name: owners[0]?.name || "",
        owner_contact: owners[0]?.contact || null,
        tenant_name: tenants[0]?.name || "",
        tenant_no: tenants[0]?.contact || null,

        status: document.getElementById("status").value,
        renewal_date: document.getElementById("renewal_date").value,
        remarks: document.getElementById("remarks").value
    };

    try {
        const response = await fetch(`${CONFIG.BASE_URL}/agreements`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        if (response.status === 401) {
            localStorage.clear();
            window.location.href = "login.html";
            return;
        }

        const result = await response.json();

        if (response.ok) {
            showMessage(result.message || "Agreement saved successfully!", "success");

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 1500);
        } else {
            showMessage(
                result.detail || "Something went wrong",
                "error"
            );
        }

    } catch (error) {
        console.error(error);
        showMessage("Unable to connect to server. Please try again.", "error");
    }
});






// document
// .getElementById("agreementForm")
// .addEventListener(
// "submit",
// async function(e){

//     e.preventDefault();

//     const data = {

//         emp_id:
//             localStorage.getItem("emp_id"),

//         building_name:
//             document.getElementById("building_name").value,

//         token_no:
//             document.getElementById("token_no").value  || null,

//         agent_name:
//             document.getElementById("agent_name").value,

//         total_pay:
//         document.getElementById("total_pay").value
//             ? Number(document.getElementById("total_pay").value)
//             : null,

//         received:
//             document.getElementById("received").value
//                 ? Number(document.getElementById("received").value)
//                 : null,

//         owner_name:
//             document.getElementById("owner_name").value,

//         owner_contact:
//             document.getElementById("owner_contact").value  || null,

//         tenant_name:
//             document.getElementById("tenant_name").value,

//         tenant_no:
//             document.getElementById("tenant_no").value  || null,

//         status:
//             document.getElementById("status").value,

//         renewal_date:
//             document.getElementById("renewal_date").value,

//         remarks:
//             document.getElementById("remarks").value
//     };

//     const response = await fetch(
//     `${CONFIG.BASE_URL}/agreements`,
//     {
//         method: "POST",
//         headers: {
//             "Authorization": `Bearer ${token}`,
//             "Content-Type": "application/json"
//         },
//         body: JSON.stringify(data)
//     }
// );
//             if (response.status === 401) {

//         localStorage.clear();

//         window.location.href =
//             "login.html";

//         return;
//     }

//     const result = await response.json();
//     console.log(result);
//     showMessage(
//     result.message,
//     "success"
// );

// if (response.ok) {

//     showMessage(
//         result.message,
//         "success"
//     );

//     setTimeout(() => {
//         window.location.href = "dashboard.html";
//     }, 1500);

// } else {

//     showMessage(
//         result.detail || "Something went wrong",
//         "error"
//     );
// }
// });






function showMessage(message,type){

    const box =
        document.getElementById("messageBox");

    box.innerText = message;

    box.className =
        `message-box ${type} show`;

    setTimeout(() => {
        box.classList.remove("show");
    },3000);
}


function addContact(type) {
    const isOwner = type === "owner";

    const container = document.getElementById(
        isOwner ? "ownersContainer" : "tenantsContainer"
    );

    const nameField = isOwner ? "owner_name[]" : "tenant_name[]";
    const contactField = isOwner ? "owner_contact[]" : "tenant_contact[]";

    const row = document.createElement("div");
    row.className = "contact-row";

    row.innerHTML = `
        <span class="contact-number"></span>
        <input type="text" name="${nameField}"
               placeholder="${isOwner ? "Owner" : "Tenant"} Name"
               required>
        <input type="tel" name="${contactField}"
               placeholder="${isOwner ? "Owner" : "Tenant"} Contact"
               required>
        <button type="button" class="remove-contact"
                onclick="removeContact(this)">×</button>
    `;

    container.appendChild(row);
    updateContactNumbers(container);
}


function removeContact(button) {
    const container = button.closest(
        "#ownersContainer, #tenantsContainer"
    );

    if (container.children.length <= 1) {
        showMessage("At least one contact is required.", "error");
        return;
    }

    button.closest(".contact-row").remove();
    updateContactNumbers(container);
}


function updateContactNumbers(container) {
    container.querySelectorAll(".contact-row").forEach((row, index) => {
        row.querySelector(".contact-number").textContent =
            `${index + 1}.`;
    });
}

function getOwners() {
    const names = document.querySelectorAll('[name="owner_name[]"]');
    const contacts = document.querySelectorAll('[name="owner_contact[]"]');

    return Array.from(names).map((input, index) => ({
        name: input.value.trim(),
        contact: contacts[index].value.trim()
    }));
}

function getTenants() {
    const names = document.querySelectorAll('[name="tenant_name[]"]');
    const contacts = document.querySelectorAll('[name="tenant_contact[]"]');

    return Array.from(names).map((input, index) => ({
        name: input.value.trim(),
        contact: contacts[index].value.trim()
    }));
}

document.addEventListener("DOMContentLoaded", () => {
    updateContactNumbers(document.getElementById("ownersContainer"));
    updateContactNumbers(document.getElementById("tenantsContainer"));
});
