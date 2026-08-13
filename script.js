function escapeHTML(str) {
    return String(str)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function submitData() {
    let name = document.getElementById("name").value;
    let age = document.getElementById("age").value;
    let contact = document.getElementById("contact").value;
    let info = document.getElementById("information").value;
    let reward = document.getElementById("reward").value;
    let image = document.getElementById("image").files[0];

    if (!name || !age || !contact || !info || !reward || !image) {
        alert("Please fill all fields!");
        return;
    }

    if (!/^[0-9]{10}$/.test(contact)) {
        alert("Contact number must be exactly 10 digits!");
        return;
    }

    if (Number(reward) < 0) {
        alert("Reward cannot be negative!");
        return;
    }

    let reader = new FileReader();

    reader.onload = function () {

        let items = [];
        try {
            items = JSON.parse(localStorage.getItem("posts")) || [];
        } catch (e) {
            items = [];
        }

        let newItem = {
            name: name,
            age: age,
            contact: contact,
            info: info,
            reward: reward,
            image: reader.result,
            postedBy: localStorage.getItem("currentUser") || "unknown"
        };

        items.push(newItem);

        try {
            localStorage.setItem("posts", JSON.stringify(items));
        } catch (e) {
            alert("Storage is full. Could not save data.");
            return;
        }

        alert("Data submitted successfully!");

        window.location.href = "view.html";
    };

    reader.readAsDataURL(image);
}

let editIndex = null;

function loadData() {

    let items = [];
    try {
        items = JSON.parse(localStorage.getItem("posts")) || [];
    } catch (e) {
        items = [];
    }

    let output = "";
    let currentUser = localStorage.getItem("currentUser") || "";

    items.forEach((item, index) => {

        let canEdit = (currentUser === item.postedBy || currentUser === "admin");

        if (editIndex === index) {
            output += `
            <div>
                <img src="${item.image}" width="180" height="180"><br><br>

                <label>Name:</label><br>
                <input type="text" id="edit-name-${index}" value="${escapeHTML(item.name)}"><br><br>

                <label>Age:</label><br>
                <input type="number" id="edit-age-${index}" value="${escapeHTML(item.age)}"><br><br>

                <label>Contact Number:</label><br>
                <input type="text" id="edit-contact-${index}" value="${escapeHTML(item.contact)}"><br><br>

                <label>Information:</label><br>
                <textarea id="edit-info-${index}">${escapeHTML(item.info)}</textarea><br><br>

                <label>Reward:</label><br>
                <input type="text" id="edit-reward-${index}" value="${escapeHTML(item.reward)}"><br><br>

                <label>Change Photo (optional):</label><br>
                <input type="file" id="edit-image-${index}" accept="image/*"><br><br>

                <button onclick="saveEdit(${index})">Save Changes</button>
                <button onclick="cancelEdit()">Cancel</button>
                <hr>
            </div>
            `;
        } else {
            output += `
            <div>
                <img src="${item.image}" width="180" height="180"><br><br>

                <h3>${escapeHTML(item.name)}</h3>
                <p>Age: ${escapeHTML(item.age)}</p>
                <p>Contact: ${escapeHTML(item.contact)}</p>
                <p>Info: ${escapeHTML(item.info)}</p>
                <p>Reward: ${escapeHTML(item.reward)}</p>
                ${canEdit ? `<button onclick="editData(${index})">Edit</button>
                <button onclick="deleteData(${index})">Delete</button>` : ""}
                <hr>
            </div>
            `;
        }
    });

    document.getElementById("output").innerHTML = output;
}

function editData(index) {
    editIndex = index;
    loadData();
}

function cancelEdit() {
    editIndex = null;
    loadData();
}

function saveEdit(index) {
    let items = [];
    try {
        items = JSON.parse(localStorage.getItem("posts")) || [];
    } catch (e) {
        items = [];
    }

    let name = document.getElementById(`edit-name-${index}`).value;
    let age = document.getElementById(`edit-age-${index}`).value;
    let contact = document.getElementById(`edit-contact-${index}`).value;
    let info = document.getElementById(`edit-info-${index}`).value;
    let reward = document.getElementById(`edit-reward-${index}`).value;
    let imageFile = document.getElementById(`edit-image-${index}`).files[0];

    if (!name || !age || !contact || !info || !reward) {
        alert("Please fill all fields!");
        return;
    }

    if (!/^[0-9]{10}$/.test(contact)) {
        alert("Contact number must be exactly 10 digits!");
        return;
    }

    if (Number(reward) < 0) {
        alert("Reward cannot be negative!");
        return;
    }

    function finishSave(imageData) {
        items[index].name = name;
        items[index].age = age;
        items[index].contact = contact;
        items[index].info = info;
        items[index].reward = reward;
        if (imageData) {
            items[index].image = imageData;
        }

        try {
            localStorage.setItem("posts", JSON.stringify(items));
        } catch (e) {
            alert("Storage is full. Could not save changes.");
            return;
        }

        alert("Report updated successfully!");
        editIndex = null;
        loadData();
    }

    if (imageFile) {
        let reader = new FileReader();
        reader.onload = function () {
            finishSave(reader.result);
        };
        reader.readAsDataURL(imageFile);
    } else {
        finishSave(null);
    }
}

function deleteData(index) {
    let items = [];
    try {
        items = JSON.parse(localStorage.getItem("posts")) || [];
    } catch (e) {
        items = [];
    }

    if (!confirm("Are you sure you want to delete this entry?")) {
        return;
    }

    items.splice(index, 1);
    localStorage.setItem("posts", JSON.stringify(items));

    loadData();
}

function viewData() {
    window.location.href = "view.html";
}