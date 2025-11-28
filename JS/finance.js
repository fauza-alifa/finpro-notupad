class FinanceData {
  constructor() {
    this.transactions = [];
    this.initialBalance = 0;
    this.loadFromStorage();
  }

  loadTransactionsFromExpenses() {
    const expensesData = JSON.parse(localStorage.getItem("expenses")) || [];

    this.transactions = expensesData.map((expense) => ({
      id: expense.id || Date.now().toString() + Math.random(),
      type:
        expense.type && expense.type.toLowerCase() === "pemasukan"
          ? "income"
          : "expense",
      amount: parseFloat(expense.amount) || 0,
      detail: expense.title || "No Description",
      category: expense.category || "uncategorized",
      date: expense.date || new Date().toISOString(),
      createdAt: expense.date || new Date().toISOString(),
    }));
  }

  initializeSampleData() {
    const expensesData = JSON.parse(localStorage.getItem("expenses"));

    if (!expensesData || expensesData.length === 0) {
      const sampleExpenses = [
        {
          title: "Photoism Cortis",
          amount: "100000.00",
          date: new Date().toISOString(),
          category: "hiburan",
          type: "pengeluaran",
        },
        {
          title: "Makan Siang",
          amount: "50000.00",
          date: new Date(Date.now() - 86400000).toISOString(),
          category: "makanan",
          type: "pengeluaran",
        },
      ];

      localStorage.setItem("expenses", JSON.stringify(sampleExpenses));
      this.loadTransactionsFromExpenses();
    } else {
      this.loadTransactionsFromExpenses();
    }

    if (!localStorage.getItem("initialBalance")) {
      this.initialBalance = 2000000;
      this.saveToStorage();
    }
  }

  getAllTransactions() {
    this.loadTransactionsFromExpenses();
    return this.transactions.sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );
  }

  getTransactionsByType(type) {
    this.loadTransactionsFromExpenses();
    return this.transactions.filter((transaction) => transaction.type === type);
  }

  addTransaction(transactionData) {
    const expenseData = {
      title: transactionData.detail,
      amount: parseFloat(transactionData.amount).toFixed(2),
      date: new Date().toISOString(),
      category: transactionData.category || "lainnya",
      type: transactionData.type === "income" ? "pemasukan" : "pengeluaran",
    };

    const expenses = JSON.parse(localStorage.getItem("expenses")) || [];
    expenses.push(expenseData);
    localStorage.setItem("expenses", JSON.stringify(expenses));

    this.loadTransactionsFromExpenses();
    return expenseData;
  }

  deleteTransaction(id) {
    const expenses = JSON.parse(localStorage.getItem("expenses")) || [];
    console.warn("Delete transaction not fully implemented due to ID mismatch");
    return true;
  }

  setInitialBalance(balance) {
    this.initialBalance = parseFloat(balance) || 0;
    this.saveToStorage();
    return this.initialBalance;
  }

  calculateTotalExpenses() {
    this.loadTransactionsFromExpenses();
    return this.transactions
      .filter((transaction) => transaction.type === "expense")
      .reduce((total, transaction) => total + transaction.amount, 0);
  }

  calculateTotalIncome() {
    this.loadTransactionsFromExpenses();
    return this.transactions
      .filter((transaction) => transaction.type === "income")
      .reduce((total, transaction) => total + transaction.amount, 0);
  }

  calculateCurrentBalance() {
    const totalIncome = this.calculateTotalIncome();
    const totalExpenses = this.calculateTotalExpenses();
    return this.initialBalance + totalIncome - totalExpenses;
  }

  getWeeklyExpenses() {
    this.loadTransactionsFromExpenses();
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    return this.transactions
      .filter(
        (transaction) =>
          transaction.type === "expense" &&
          new Date(transaction.date) >= oneWeekAgo
      )
      .reduce((total, transaction) => total + transaction.amount, 0);
  }

  saveToStorage() {
    const data = {
      initialBalance: this.initialBalance,
    };
    localStorage.setItem("financeData", JSON.stringify(data));
  }

  loadFromStorage() {
    const data = JSON.parse(localStorage.getItem("financeData"));
    if (data) {
      this.initialBalance = data.initialBalance || 0;
    }

    this.loadTransactionsFromExpenses();

    const expensesData = JSON.parse(localStorage.getItem("expenses"));
    if (!expensesData || expensesData.length === 0) {
      this.initializeSampleData();
    }
  }
}

class FinanceUI {
  constructor() {
    this.financeData = new FinanceData();
    this.currentEditingId = null;
    this.initializeUI();
    this.setupEventListeners();
  }

  initializeUI() {
    this.updateBalanceDisplay();
    this.updateInitialBalanceDisplay();
  }

  setupEventListeners() {
    window.addEventListener("storage", () => {
      this.updateBalanceDisplay();
      this.updateInitialBalanceDisplay();
    });

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        this.updateBalanceDisplay();
        this.updateInitialBalanceDisplay();
      }
    });
  }

  updateBalanceDisplay() {
    const currentBalance = this.financeData.calculateCurrentBalance();
    const balanceElement = document.querySelector(
      ".total-saldo h2:nth-child(2)"
    );

    if (balanceElement) {
      balanceElement.textContent = `Rp${this.formatCurrency(currentBalance)}`;
    }
  }

  updateInitialBalanceDisplay() {
    const initialBalance = this.financeData.initialBalance;
    const initialBalanceElement = document.querySelector(
      ".total-saldo h2:nth-child(4)"
    );

    if (initialBalanceElement) {
      initialBalanceElement.textContent = `Rp${this.formatCurrency(
        initialBalance
      )}`;

      initialBalanceElement.style.cursor = "pointer";
      initialBalanceElement.title = "Klik untuk mengubah saldo awal";

      initialBalanceElement.replaceWith(initialBalanceElement.cloneNode(true));

      const newElement = document.querySelector(".total-saldo h2:nth-child(4)");
      newElement.addEventListener("click", () => {
        this.editInitialBalance();
      });
    }
  }

  editInitialBalance() {
    const newBalance = prompt(
      "Masukkan saldo awal baru:",
      this.financeData.initialBalance
    );

    if (newBalance !== null) {
      const cleanBalance = newBalance.replace(/[^\d.]/g, "");
      const balance = parseFloat(cleanBalance);

      if (!isNaN(balance) && balance >= 0) {
        this.financeData.setInitialBalance(balance);
        this.updateBalanceDisplay();
        this.updateInitialBalanceDisplay();
        this.showNotification("Saldo awal berhasil diupdate!", "success");

        setTimeout(() => {
          this.updateBalanceDisplay();
          this.updateInitialBalanceDisplay();
        }, 100);
      } else {
        alert("Masukkan jumlah yang valid!");
      }
    }
  }

  formatCurrency(amount) {
    return new Intl.NumberFormat("id-ID").format(amount);
  }

  showNotification(message, type = "info") {
    console.log(`${type.toUpperCase()}: ${message}`);
    alert(message);
  }

  refreshBalance() {
    this.updateBalanceDisplay();
    this.updateInitialBalanceDisplay();
  }
}

function openExpense() {
  const modal = document.getElementById("modalExpense");
  if (modal) modal.style.display = "flex";
}

function closeExpense() {
  const modal = document.getElementById("modalExpense");
  if (modal) modal.style.display = "none";
}

let financeUI;
document.addEventListener("DOMContentLoaded", () => {
  financeUI = new FinanceUI();

  setInterval(() => {
    financeUI.updateBalanceDisplay();
    financeUI.updateInitialBalanceDisplay();
  }, 2000);
});

if (typeof module !== "undefined" && module.exports) {
  module.exports = { FinanceData, FinanceUI };
}
