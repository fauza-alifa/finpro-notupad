let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let myChart = null;

function addExpense() {
  const rawTitle = document.getElementById("expenseTitle").value.trim();
  const amountInput = document.getElementById("expenseAmount").value;
  const category = document.getElementById("expenseCategory").value;
  const transactionType = document.getElementById("transaksi").value;

  const amount = parseFloat(amountInput);

  let processedTitle = rawTitle;
  if (rawTitle.length > 0) {
    processedTitle =
      rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1).toLowerCase();
  }

  if (
    processedTitle &&
    !isNaN(amount) &&
    amount > 0 &&
    category &&
    transactionType
  ) {
    const expense = {
      title: processedTitle,
      amount: amount.toFixed(2),
      date: new Date().toISOString(),
      category: category,
      type: transactionType,
    };

    expenses.push(expense);
    localStorage.setItem("expenses", JSON.stringify(expenses));

    document.getElementById("expenseTitle").value = "";
    document.getElementById("expenseAmount").value = "";
    document.getElementById("expenseCategory").value = "";
    document.getElementById("transaksi").value = "";

    const modal = document.getElementById("modalExpense");
    if (modal) modal.style.display = "none";

    alert(`Transaksi ${transactionType} berhasil ditambahkan!`);

    renderExpenses();
    drawPieChart();
  } else {
    alert(
      "Mohon isi Judul, Jumlah (angka positif), Kategori, dan Jenis Transaksi yang valid."
    );
  }
}

function calculateCategoryTotals() {
  const totals = {};

  expenses.forEach((expense) => {
    if (expense.type && expense.type.toLowerCase() === "pengeluaran") {
      const cat = expense.category || "Lainnya";
      const amount = parseFloat(expense.amount);

      if (totals[cat]) {
        totals[cat] += amount;
      } else {
        totals[cat] = amount;
      }
    }
  });

  const labels = Object.keys(totals);
  const data = Object.values(totals);

  return { labels, data };
}

function renderExpenses() {
  const container = document.getElementById("expenseList");

  while (container.firstChild) {
    container.removeChild(container.firstChild);
  }

  const top5Expenses = expenses.slice(-5).reverse();

  top5Expenses.forEach((expense) => {
    const expenseDate = new Date(expense.date).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const amountNumber = parseFloat(expense.amount);
    const formattedAmount = amountNumber.toLocaleString("id-ID", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    const type = expense.type ? expense.type.toLowerCase() : "";

    const typeClass = type === "pemasukan" ? "income" : "expense";

    const itemDiv = document.createElement("div");
    itemDiv.className = `expense-item ${typeClass}`;

    const prefix = type === "pemasukan" ? "+" : "-";

    itemDiv.innerHTML = `
            <div class="item-left">
              <h6>${expense.title} (${expense.category})</h6>
              <p>${expenseDate}</p>
            </div>
            <div class="item-right">
              <span class="${typeClass}">Rp ${prefix}${formattedAmount}</span>
            </div>
        `;

    container.appendChild(itemDiv);
  });
}

function drawPieChart() {
  const data = calculateCategoryTotals();
  const ctx = document.getElementById("expenseChart");

  const backgroundColors = [
    "#FF6384",
    "#36A2EB",
    "#FFCE56",
    "#4BC0C0",
    "#9966FF",
    "#FF9F40",
    "#E7E9ED",
    "#A0C4FF",
    "#FDFFB6",
    "#B388EB",
  ];

  if (myChart) {
    myChart.data.labels = data.labels;
    myChart.data.datasets[0].data = data.data;
    myChart.data.datasets[0].backgroundColor = data.labels.map(
      (_, i) => backgroundColors[i % backgroundColors.length]
    );
    myChart.update();
    return;
  }

  myChart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: data.labels,
      datasets: [
        {
          data: data.data,
          backgroundColor: data.labels.map(
            (_, i) => backgroundColors[i % backgroundColors.length]
          ),
          hoverOffset: 4,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "top",
        },
        title: {
          display: true,
          text: "Distribusi PENGELUARAN Berdasarkan Kategori",
        },
      },
    },
  });
}

renderExpenses();
drawPieChart();

function updateFinanceBalance() {
  if (window.financeUI) {
    window.financeUI.refreshBalance();
  }
}

const originalAddExpense = window.addExpense;
window.addExpense = function () {
  const result = originalAddExpense.apply(this, arguments);
  setTimeout(updateFinanceBalance, 100);
  return result;
};

setTimeout(updateFinanceBalance, 1000);
