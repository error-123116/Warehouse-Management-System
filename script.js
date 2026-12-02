
// ===================================
// 1. LOGIN SYSTEM
// ===================================

const loginPage = document.getElementById("loginPage");
const dashboard = document.getElementById("dashboard");

document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    if (username === "admin" && password === "admin123") {
        sessionStorage.setItem("loggedIn", "true");
        showDashboard();
    } else {
        document.getElementById("loginError").textContent =
            "Invalid Username or Password!";
    }
});

function showDashboard() {
    loginPage.classList.add("hidden");
    dashboard.classList.remove("hidden");
    displayProducts();
    displayTransactions();
    updateDashboard();
}

function logout() {
    sessionStorage.removeItem("loggedIn");
    dashboard.classList.add("hidden");
    loginPage.classList.remove("hidden");
    document.getElementById("loginForm").reset();
}

if (sessionStorage.getItem("loggedIn") === "true") {
    showDashboard();
}

// ===================================
// 2. DATA STORAGE
// ===================================

let products = JSON.parse(localStorage.getItem("products")) || [];
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

function saveData() {
    localStorage.setItem("products", JSON.stringify(products));
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

// ===================================
// 3. ADD PRODUCT
// ===================================

function addProduct() {
    const name = document.getElementById("productName").value.trim();
    const quantity = Number(document.getElementById("productQuantity").value);

    if (name === "" || !Number.isInteger(quantity) || quantity <= 0) {
        alert("Please enter valid product name and quantity!");
        return;
    }

    const existing = products.find(
        p => p.name.toLowerCase() === name.toLowerCase()
    );

    if (existing) {
        existing.quantity += quantity;
        addTransaction(existing.name, "Stock In", quantity);
    } else {
        const product = {
            id: Date.now(),
            name: name,
            quantity: quantity
        };

        products.push(product);
        addTransaction(name, "Added", quantity);
    }

    saveData();

    document.getElementById("productName").value = "";
    document.getElementById("productQuantity").value = "";

    displayProducts();
    updateDashboard();
    displayTransactions();
}

// ===================================
// 4. DISPLAY PRODUCTS
// ===================================

function displayProducts(list = products) {
    const table = document.getElementById("inventoryTable");

    if (list.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="3">No Products Available</td>
            </tr>`;
        return;
    }

    table.innerHTML = "";

    list.forEach(product => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(product.name)}</td>
            <td>${product.quantity}</td>
            <td>
                <button class="edit-btn"
                    onclick="editProduct(${product.id})">Edit</button>

                <button class="delete-btn"
                    onclick="deleteProduct(${product.id})">Delete</button>

                <button class="stock-in-btn"
                    onclick="stockIn(${product.id})">Stock In</button>

                <button class="stock-out-btn"
                    onclick="stockOut(${product.id})">Stock Out</button>
            </td>
        `;

        table.appendChild(row);
    });
}

// ===================================
// 5. EDIT PRODUCT
// ===================================

function editProduct(id) {
    const product = products.find(p => p.id === id);

    if (!product) return;

    const newName = prompt("Enter New Product Name:", product.name);

    if (newName === null) return;

    if (newName.trim() === "") {
        alert("Product name cannot be empty!");
        return;
    }

    const newQuantity = prompt("Enter New Quantity:", product.quantity);

    if (newQuantity === null) return;

    const quantity = Number(newQuantity);

    if (!Number.isInteger(quantity) || quantity < 0) {
        alert("Enter a valid quantity!");
        return;
    }

    const oldName = product.name;
    product.name = newName.trim();
    product.quantity = quantity;

    addTransaction(product.name, "Edited", quantity);

    saveData();
    displayProducts();
    updateDashboard();
    displayTransactions();
}

// ===================================
// 6. DELETE PRODUCT
// ===================================

function deleteProduct(id) {
    const product = products.find(p => p.id === id);

    if (!product) return;

    if (confirm("Are you sure you want to delete " + product.name + "?")) {
        products = products.filter(p => p.id !== id);

        addTransaction(product.name, "Deleted", product.quantity);

        saveData();
        displayProducts();
        updateDashboard();
        displayTransactions();
    }
}

// ===================================
// 7. STOCK IN
// ===================================

function stockIn(id) {
    const product = products.find(p => p.id === id);

    if (!product) return;

    const input = prompt("Enter Stock In Quantity:");

    if (input === null) return;

    const quantity = Number(input);

    if (!Number.isInteger(quantity) || quantity <= 0) {
        alert("Enter a valid quantity!");
        return;
    }

    product.quantity += quantity;

    addTransaction(product.name, "Stock In", quantity);

    saveData();
    displayProducts();
    updateDashboard();
    displayTransactions();
}

// ===================================
// 8. STOCK OUT
// ===================================

function stockOut(id) {
    const product = products.find(p => p.id === id);

    if (!product) return;

    const input = prompt("Enter Stock Out Quantity:");

    if (input === null) return;

    const quantity = Number(input);

    if (!Number.isInteger(quantity) || quantity <= 0) {
        alert("Enter a valid quantity!");
        return;
    }

    if (quantity > product.quantity) {
        alert("Not Enough Stock Available!");
        return;
    }

    product.quantity -= quantity;

    addTransaction(product.name, "Stock Out", quantity);

    saveData();
    displayProducts();
    updateDashboard();
    displayTransactions();
}

// ===================================
// 9. UPDATE DASHBOARD
// ===================================

function updateDashboard() {
    document.getElementById("totalProducts").textContent = products.length;

    const total = products.reduce(
        (sum, product) => sum + product.quantity, 0
    );

    document.getElementById("totalStock").textContent = total;
}

// ===================================
// 10. TRANSACTION HISTORY
// ===================================

function addTransaction(name, type, quantity) {
    transactions.unshift({
        date: new Date().toLocaleString(),
        name: name,
        type: type,
        quantity: quantity
    });

    saveData();
}

function displayTransactions() {
    const table = document.getElementById("historyTable");

    if (transactions.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="4">No Transactions Available</td>
            </tr>`;
        return;
    }

    table.innerHTML = "";

    transactions.forEach(item => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(item.date)}</td>
            <td>${escapeHTML(item.name)}</td>
            <td>${escapeHTML(item.type)}</td>
            <td>${item.quantity}</td>
        `;

        table.appendChild(row);
    });
}

// ===================================
// 11. SEARCH PRODUCT
// ===================================

function searchProduct() {
    const input = document.getElementById("searchInput")
        .value.toLowerCase().trim();

    const filtered = products.filter(product =>
        product.name.toLowerCase().includes(input)
    );

    displayProducts(filtered);
}

// ===================================
// 12. GENERATE BARCODE
// ===================================

function generateBarcode() {
    const productID = document.getElementById("barcodeInput")
        .value.trim();

    if (productID === "") {
        alert("Please Enter Product ID!");
        return;
    }

    try {
        JsBarcode("#barcode", productID, {
            format: "CODE128",
            lineColor: "#000000",
            width: 2,
            height: 60,
            displayValue: true
        });
    } catch (error) {
        alert("Unable to generate barcode!");
    }
}

// ===================================
// 13. DOWNLOAD BARCODE
// ===================================

function downloadBarcode() {
    const svg = document.getElementById("barcode");

    if (!svg.hasChildNodes()) {
        alert("First Generate Barcode!");
        return;
    }

    const svgData = new XMLSerializer().serializeToString(svg);

    const blob = new Blob([svgData], {
        type: "image/svg+xml;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "product-barcode.svg";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}

// ===================================
// 14. PRINT BARCODE
// ===================================

function printBarcode() {
    const svg = document.getElementById("barcode");

    if (!svg.hasChildNodes()) {
        alert("First Generate Barcode!");
        return;
    }

    window.print();
}

// ===================================
// 15. INITIALIZE APPLICATION
// ===================================

document.addEventListener("DOMContentLoaded", function() {
    if (sessionStorage.getItem("loggedIn") === "true") {
        showDashboard();
    }
});
