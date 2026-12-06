
const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}

const params = new URLSearchParams(window.location.search);
const id = params.get("id");

if (!id) {
    showMessage("Agreement ID is missing.", "error");
}


// =====================================
// LOAD AGREEMENT
// =====================================

async function loadAgreement() {

    try {
        const response = await fetch(
            `${CONFIG.BASE_URL}/agreements/${id}`,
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
            showMessage("Unable to load agreement.", "error");
            return;
        }

        const data = await response.json();

        // Property information
        document.getElementById("building_name").value =
            data.building_name || "";

        document.getElementById("token_no").value =
            data.token_no || "";

        document.getElementById("agent_name").value =
            data.agent_name || "";

        // Payment information
        document.getElementById("total_pay").value =
            data.total_pay ?? "";

        document.getElementById("received").value =
            data.received ?? "";

        // Status information
        document.getElementById("status").value =
            data.status || "Pending";

        document.getElementById("renewal_date").value =
            data.renewal_date || "";

        document.getElementById("remarks").value =
            data.remarks || "";


        // Load multiple owners
        const ownersContainer =
            document.getElementById("ownersContainer");

        ownersContainer.innerHTML = "";

        let owners = data.owners || [];

        // Fallback for old agreements
        if (owners.length === 0 && data.owner_name) {
            owners = [{
                name: data.owner_name,
                contact: data.owner_contact || ""
            }];
        }

        if (owners.length === 0) {
            addContact("owner");
        } else {
            owners.forEach(owner => {
                addContact(
                    "owner",
                    owner.name ?? owner.owner_name ?? "",
                    owner.contact ?? owner.owner_contact ?? ""
                );
            });
        }


        // Load multiple tenants
        const tenantsContainer =
            document.getElementById("tenantsContainer");

        tenantsContainer.innerHTML = "";

        let tenants = data.tenants || [];

        // Fallback for old agreements
        if (tenants.length === 0 && data.tenant_name) {
            tenants = [{
                name: data.tenant_name,
                contact: data.tenant_no || ""
            }];
        }

        if (tenants.length === 0) {
            addContact("tenant");
        } else {
            tenants.forEach(tenant => {
                addContact(
                    "tenant",
                    tenant.name ?? tenant.tenant_name ?? "",
                    tenant.contact ?? tenant.tenant_contact ?? ""
                );
            });
        }

    } catch (error) {
        console.error(error);
        showMessage("Unable to connect to server.", "error");
    }
}


// =====================================
// ADD CONTACT ROW
// =====================================

function addContact(type, name = "", contact = "") {

    const isOwner = type === "owner";

    const container = document.getElementById(
        isOwner ? "ownersContainer" : "tenantsContainer"
    );

    const nameField = isOwner
        ? "owner_name[]"
        : "tenant_name[]";

    const contactField = isOwner
        ? "owner_contact[]"
        : "tenant_contact[]";

    const row = document.createElement("div");
    row.className = "contact-row";

    const number = document.createElement("span");
    number.className = "contact-number";

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.name = nameField;
    nameInput.placeholder = isOwner ? "Owner Name" : "Tenant Name";
    nameInput.value = name;
    nameInput.required = true;

    const contactInput = document.createElement("input");
    contactInput.type = "tel";
    contactInput.name = contactField;
    contactInput.placeholder = isOwner
        ? "Owner Contact"
        : "Tenant Contact";
    contactInput.value = contact;
    contactInput.required = true;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove-contact";
    removeButton.textContent = "×";
    removeButton.addEventListener("click", function () {
        removeContact(this);
    });

    row.appendChild(number);
    row.appendChild(nameInput);
    row.appendChild(contactInput);
    row.appendChild(removeButton);

    container.appendChild(row);

    updateContactNumbers(container);
}


// =====================================
// REMOVE CONTACT
// =====================================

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


// =====================================
// UPDATE CONTACT NUMBERS
// =====================================

function updateContactNumbers(container) {

    container.querySelectorAll(".contact-row").forEach(
        (row, index) => {
            row.querySelector(".contact-number").textContent =
                `${index + 1}.`;
        }
    );
}


// =====================================
// GET OWNERS
// =====================================

function getOwners() {

    const names = document.querySelectorAll(
        '[name="owner_name[]"]'
    );

    const contacts = document.querySelectorAll(
        '[name="owner_contact[]"]'
    );

    return Array.from(names).map((input, index) => ({
        name: input.value.trim(),
        contact: contacts[index].value.trim()
    }));
}


// =====================================
// GET TENANTS
// =====================================

function getTenants() {

    const names = document.querySelectorAll(
        '[name="tenant_name[]"]'
    );

    const contacts = document.querySelectorAll(
        '[name="tenant_contact[]"]'
    );

    return Array.from(names).map((input, index) => ({
        name: input.value.trim(),
        contact: contacts[index].value.trim()
    }));
}


// =====================================
// UPDATE AGREEMENT
// =====================================

document.getElementById("agreementForm").addEventListener(
    "submit",
    async function (e) {

        e.preventDefault();

        const owners = getOwners();
        const tenants = getTenants();

        // Validate owners
        if (owners.length === 0 ||
            owners.some(o => !o.name || !o.contact)) {

            showMessage(
                "Please enter all owner names and contact numbers.",
                "error"
            );
            return;
        }

        // Validate tenants
        if (tenants.length === 0 ||
            tenants.some(t => !t.name || !t.contact)) {

            showMessage(
                "Please enter all tenant names and contact numbers.",
                "error"
            );
            return;
        }

        const payload = {

            building_name:
                document.getElementById("building_name").value.trim(),

            token_no:
                document.getElementById("token_no").value.trim() || null,

            agent_name:
                document.getElementById("agent_name").value.trim(),

            total_pay:
                document.getElementById("total_pay").value
                    ? Number(document.getElementById("total_pay").value)
                    : null,

            received:
                document.getElementById("received").value
                    ? Number(document.getElementById("received").value)
                    : null,

            // Multiple contacts
            owners: owners,
            tenants: tenants,

            // Legacy fields
            owner_name: owners[0].name,
            owner_contact: owners[0].contact,
            tenant_name: tenants[0].name,
            tenant_no: tenants[0].contact,

            status:
                document.getElementById("status").value,

            renewal_date:
                document.getElementById("renewal_date").value,

            remarks:
                document.getElementById("remarks").value.trim()
        };

        try {

            const response = await fetch(
                `${CONFIG.BASE_URL}/agreements/${id}`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },

                    body: JSON.stringify(payload)
                }
            );

            if (response.status === 401) {
                localStorage.clear();
                window.location.href = "login.html";
                return;
            }

            const result = await response.json();

            console.log("Update status:", response.status);
            console.log("Update result:", result);

            if (response.ok) {

                showMessage(
                    result.message || "Agreement updated successfully.",
                    "success"
                );

                setTimeout(() => {
                    window.location.href = "agreements.html";
                }, 1500);

            } else {

                showMessage(
                    typeof result.detail === "string"
                        ? result.detail
                        : "Unable to update agreement.",
                    "error"
                );
            }

        } catch (error) {

            console.error(error);

            showMessage(
                "Unable to connect to server. Please try again.",
                "error"
            );
        }
    }
);


// =====================================
// MESSAGE POPUP
// =====================================

let messageTimeout;

function showMessage(message, type) {

    const box = document.getElementById("messageBox");

    clearTimeout(messageTimeout);

    box.innerText = message;
    box.className = `message-box ${type} show`;

    messageTimeout = setTimeout(() => {
        box.classList.remove("show");
    }, 3000);
}


// =====================================
// INITIAL LOAD
// =====================================

if (id) {
    loadAgreement();
}
