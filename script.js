// ==========================
// Select DOM Elements
// ==========================
const form = document.getElementById("transaction-form");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const typeInput = document.getElementById("type");

const transactionList = document.getElementById("transaction-list");

const totalIncomeEl = document.getElementById("total-income");
const totalExpenseEl = document.getElementById("total-expense");
const balanceEl = document.getElementById("balance");

// Warning text (for over-budget state)
const warning = document.getElementById("warning");

// ==========================
// App State
// ==========================
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let currentBalance = 0;

// ==========================
// Chart Setup
// ==========================
const ctx = document.getElementById("expenseChart").getContext("2d");

let expenseChart = new Chart(ctx, {
  type: "pie",
  data: {
    labels: [],
    datasets: [
      {
        data: [],
        backgroundColor: [
          "#ff6384",
          "#36a2eb",
          "#ffce56",
          "#4bc0c0",
          "#9966ff"
        ]
      }
    ]
  },
  options: {
    responsive: true,
    plugins: {
      legend: {
        position: "bottom"
      }
    }
  }
});

// ==========================
// Form Submit Handler
// ==========================
form.addEventListener("submit", function (e) {
  e.preventDefault();

  const amount = +amountInput.value;
  const category = categoryInput.value;
  const type = typeInput.value;

  // Basic validation
  if (amount <= 0 || category === "" || type === "") {
    alert("Please fill all fields correctly");
    return;
  }

  // 🚫 Correct negative-balance logic (future balance check)
  if (type === "expense" && currentBalance - amount < 0) {
    alert("Expense exceeds your current balance. Please add income first.");
    return;
  }

  const transaction = {
    id: Date.now(),
    amount,
    category,
    type
  };

  transactions.push(transaction);
  saveAndUpdate();
  form.reset();
});

// ==========================
// Save to localStorage + Update UI
// ==========================
function saveAndUpdate() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
  updateUI();
}

// ==========================
// Update Entire UI
// ==========================
function updateUI() {
  renderTransactions();
  updateSummary();
  updateChart();
}

// ==========================
// Render Transactions
// ==========================
function renderTransactions() {
  transactionList.innerHTML = "";

  if (transactions.length === 0) {
    transactionList.innerHTML = "<li>No transactions yet</li>";
    return;
  }

  transactions.forEach((tx) => {
    const li = document.createElement("li");
    li.classList.add("transaction-item", tx.type);

    li.innerHTML = `
      <span>${tx.category} - ₹${tx.amount}</span>
      <button class="delete-btn" onclick="deleteTransaction(${tx.id})">✖</button>
    `;

    transactionList.appendChild(li);
  });
}

// ==========================
// Update Summary + Balance State
// ==========================
function updateSummary() {
  let income = 0;
  let expense = 0;

  transactions.forEach((tx) => {
    if (tx.type === "income") {
      income += tx.amount;
    } else {
      expense += tx.amount;
    }
  });

  currentBalance = income - expense;

  totalIncomeEl.textContent = `₹${income}`;
  totalExpenseEl.textContent = `₹${expense}`;
  balanceEl.textContent = `₹${currentBalance}`;

  const balanceCard = document.querySelector(".balance");

  if (currentBalance < 0) {
    balanceCard.classList.add("negative");
    if (warning) warning.style.display = "block";
  } else {
    balanceCard.classList.remove("negative");
    if (warning) warning.style.display = "none";
  }
}

// ==========================
// Delete Transaction
// ==========================
function deleteTransaction(id) {
  transactions = transactions.filter((tx) => tx.id !== id);
  saveAndUpdate();
}

// ==========================
// Update Chart
// ==========================
function updateChart() {
  const expenseData = {};

  transactions.forEach((tx) => {
    if (tx.type === "expense") {
      expenseData[tx.category] =
        (expenseData[tx.category] || 0) + tx.amount;
    }
  });

  expenseChart.data.labels = Object.keys(expenseData);
  expenseChart.data.datasets[0].data = Object.values(expenseData);
  expenseChart.update();
}

// ==========================
// Initial Load
// ==========================
updateUI();
