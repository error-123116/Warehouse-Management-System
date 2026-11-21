
// =====================================
// 1. LOGIN SYSTEM
// =====================================

const DEMO_USERNAME = "admin";
const DEMO_PASSWORD = "admin123";

document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (username === DEMO_USERNAME && password === DEMO_PASSWORD) {
        sessionStorage.setItem("warehouseLogin", "true");
        showDashboard();
    } else {
        alert("Invalid Username or Password!");
    }
});

function googleLogin() {
    alert("Google Login setup is required. Connect Firebase Authentication and add your Google Client configuration to enable real Gmail login.");
}

function showDashboard() {
    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("dashboardPage").classList.remove("hidden");

    displayProducts();
    displayTransactions();
    updateDashboard();
}

function logout() {
    sessionStorage.removeItem("warehouseLogin");

    document.getElementById("dashboardPage").classList.add("hidden");
    document.getElementById("loginPage").classList.remove("hidden");

    document.getElementById("loginForm").reset();
}


// =====================================
// 2. LOAD SAVED DATA
// =====================================

let products = JSON.parse(localStorage.getItem("warehouseProducts")) || [];
let transactions = JSON.parse(localStorage.getItem("warehouseTransactions")) || [];

function saveData() {
    localStorage.setItem("warehouseProducts", JSON.stringify(products));
    localStorage.setItem("warehouseTransactions", JSON.stringify(transactions));
}


// =====================================
// 3. ADD NEW PRODUCT
// =====================================

function addProduct() {

    const name = document.getElementById("productName").value.trim();

    const quantity = Number(
        document.getElementById("productQuantity").value
    );

    if (name === "" || !Number.isInteger(quantity) || quantity <= 0) {
        alert("Please enter valid Product Name and Quantity!");
        return;
    }

    const existing = products.find(
        item => item.name.toLowerCase() === name.toLowerCase()
    );

    if (existing) {
        alert("Product already exists! Use Stock In to increase quantity.");
        return;
    }

    const product = {
        id: Date.now(),
        name: name,
        quantity: quantity
    };

    products.push(product);

    addTransaction(name, "Stock In", quantity);

    saveData();

    document.getElementById("productName").value = "";
    document.getElementById("productQuantity").value = "";

    displayProducts();
    updateDashboard();

    alert("Product Added Successfully!");
}


// =====================================
// 4. DISPLAY PRODUCTS
// =====================================

function displayProducts() {

    const table = document.getElementById("inventoryTable");

    table.innerHTML = "";

    if (products.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="3">No Products Available</td>
            </tr>
        `;
        return;
    }

    products.forEach(function(item) {

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = item.name;

        const quantityCell = document.createElement("td");
        quantityCell.textContent = item.quantity;

        const actionCell = document.createElement("td");

        actionCell.innerHTML = `
            <button class="action-btn edit-btn"
                onclick="editProduct(${item.id})">Edit</button>

            <button class="action-btn delete-btn"
                onclick="deleteProduct(${item.id})">Delete</button>

            <button class="action-btn stockin-btn"
                onclick="stockIn(${item.id})">Stock In</button>

            <button class="action-btn stockout-btn"
                onclick="stockOut(${item.id})">Stock Out</button>
        `;

        row.appendChild(nameCell);
        row.appendChild(quantityCell);
        row.appendChild(actionCell);

        table.appendChild(row);
    });
}


// =====================================
// 5. EDIT PRODUCT
// =====================================

function editProduct(id) {

    const product = products.find(item => item.id === id);

    if (!product) return;

    const newName = prompt("Enter New Product Name:", product.name);

    if (newName === null) return;

    if (newName.trim() === "") {
        alert("Product Name cannot be empty!");
        return;
    }

    const duplicate = products.find(
        item => item.id !== id &&
        item.name.toLowerCase() === newName.trim().toLowerCase()
    );

    if (duplicate) {
        alert("Another product with this name already exists!");
        return;
    }

    product.name = newName.trim();

    saveData();
    displayProducts();
    displayTransactions();

    alert("Product Updated Successfully!");
}


// =====================================
// 6. DELETE PRODUCT
// =====================================

function deleteProduct(id) {

    const product = products.find(item => item.id === id);

    if (!product) return;

    const confirmDelete = confirm(
        "Are you sure you want to delete " + product.name + "?"
    );

    if (!confirmDelete) return;

    products = products.filter(item => item.id !== id);

    saveData();

    displayProducts();
    updateDashboard();

    alert("Product Deleted Successfully!");
}


// =====================================
// 7. STOCK IN
// =====================================

function stockIn(id) {

    const product = products.find(item => item.id === id);

    if (!product) return;

    const quantity = Number(
        prompt("Enter Stock In Quantity:")
    );

    if (!Number.isInteger(quantity) || quantity <= 0) {
        alert("Please enter a valid quantity!");
        return;
    }

    product.quantity += quantity;

    addTransaction(product.name, "Stock In", quantity);

    saveData();

    displayProducts();
    displayTransactions();
    updateDashboard();

    alert("Stock Added Successfully!");
}


// =====================================
// 8. STOCK OUT
// =====================================

function stockOut(id) {

    const product = products.find(item => item.id === id);

    if (!product) return;

    const quantity = Number(
        prompt("Enter Stock Out Quantity:")
    );

    if (!Number.isInteger(quantity) || quantity <= 0) {
        alert("Please enter a valid quantity!");
        return;
    }

    if (quantity > product.quantity) {
        alert("Insufficient Stock!");
        return;
    }

    product.quantity -= quantity;

    addTransaction(product.name, "Stock Out", quantity);

    saveData();

    displayProducts();
    displayTransactions();
    updateDashboard();

    alert("Stock Out Successfully!");
}


// =====================================
// 9. TRANSACTION HISTORY
// =====================================

function addTransaction(name, type, quantity) {

    const transaction = {
        date: new Date().toLocaleString(),
        name: name,
        type: type,
        quantity: quantity
    };

    transactions.unshift(transaction);

    saveData();
}

function displayTransactions() {

    const table = document.getElementById("transactionTable");

    table.innerHTML = "";

    if (transactions.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="4">No Transactions Available</td>
            </tr>
        `;

        return;
    }

    transactions.forEach(function(item) {

        const row = document.createElement("tr");

        const dateCell = document.createElement("td");
        dateCell.textContent = item.date;

        const nameCell = document.createElement("td");
        nameCell.textContent = item.name;

        const typeCell = document.createElement("td");
        typeCell.textContent = item.type;

        const quantityCell = document.createElement("td");
        quantityCell.textContent = item.quantity;

        row.appendChild(dateCell);
        row.appendChild(nameCell);
        row.appendChild(typeCell);
        row.appendChild(quantityCell);

        table.appendChild(row);
    });
}


// =====================================
// 10. UPDATE DASHBOARD
// =====================================

function updateDashboard() {

    const totalProducts = products.length;

    const totalStock = products.reduce(
        (total, item) => total + item.quantity, 0
    );

    document.getElementById("totalProducts").textContent =
        totalProducts;

    document.getElementById("totalStock").textContent =
        totalStock;
}


// =====================================
// 11. SEARCH PRODUCT
// =====================================

function searchProduct() {

    const input = document.getElementById("searchInput")
        .value.toLowerCase().trim();

    const rows = document.querySelectorAll("#inventoryTable tr");

    rows.forEach(function(row) {

        const nameCell = row.cells[0];

        if (!nameCell) return;

        const name = nameCell.textContent.toLowerCase();

        row.style.display = name.includes(input) ? "" : "none";
    });
}


// =====================================
// 12. GENERATE BARCODE
// =====================================

function generateBarcode() {

    const productID = document.getElementById("barcodeInput")
        .value.trim();

    if (productID === "") {
        alert("Please Enter Product ID!");
        return;
    }

    if (typeof JsBarcode === "undefined") {
        alert("Barcode library not loaded. Check your internet connection.");
        return;
    }

    try {

        JsBarcode("#barcode", productID, {
            format: "CODE128",
            lineColor: "#000000",
            width: 2,
            height: 60,
            displayValue: true,
            fontSize: 18,
            margin: 10
        });

    } catch (error) {

        alert("Unable to Generate Barcode!");

    }
}


// =====================================
// 13. DOWNLOAD BARCODE
// =====================================

function downloadBarcode() {

    const barcode = document.getElementById("barcode");

    if (!barcode.querySelector("rect")) {
        alert("Please Generate Barcode First!");
        return;
    }

    const svgData = new XMLSerializer().serializeToString(barcode);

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


// =====================================
// 14. PRINT BARCODE
// =====================================

function printBarcode() {

    const barcode = document.getElementById("barcode");

    if (!barcode.querySelector("rect")) {
        alert("Please Generate Barcode First!");
        return;
    }

    const svgData = new XMLSerializer().serializeToString(barcode);

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
        alert("Please allow pop-ups to print the barcode.");
        return;
    }

    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Print Barcode</title>
        </head>
        <body style="text-align:center;padding:30px;">
            <h2>Product Barcode</h2>
            ${svgData}
            <script>
                window.onload = function() {
                    window.print();
                };
            <\/script>
        </body>
        </html>
    `);

    printWindow.document.close();
}


// =====================================
// 15. LOAD WEBSITE
// =====================================

document.addEventListener("DOMContentLoaded", function() {

    if (sessionStorage.getItem("warehouseLogin") === "true") {
        showDashboard();
    } else {
        document.getElementById("loginPage").classList.remove("hidden");
        document.getElementById("dashboardPage").classList.add("hidden");
    }

});
