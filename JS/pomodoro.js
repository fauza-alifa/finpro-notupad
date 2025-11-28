class PomodoroTimer {
  constructor() {
    this.focusTime = 25 * 60;
    this.breakTime = 5 * 60;
    this.currentTime = this.focusTime;
    this.isRunning = false;
    this.isFocusSession = true;
    this.timerId = null;
    this.sessionsCompleted = 0;

    this.initializeElements();
    this.loadFromStorage();
    this.updateDisplay();
    this.setupEventListeners();
  }

  initializeElements() {
    this.timerElement = document.getElementById("timer");
    this.sessionInfoElement = document.getElementById("sessionInfo");
    this.progressFillElement = document.getElementById("progressFill");
    this.startBtn = document.getElementById("startBtn");
    this.pauseBtn = document.getElementById("pauseBtn");
    this.resetBtn = document.getElementById("resetBtn");
    this.focusTimeInput = document.getElementById("focusTime");
    this.breakTimeInput = document.getElementById("breakTime");
    this.sessionsTodayElement = document.getElementById("sessionsToday");
    this.currentStatusElement = document.getElementById("currentStatus");
    this.notificationSound = document.getElementById("notificationSound");
  }

  setupEventListeners() {
    this.startBtn.addEventListener("click", () => this.start());
    this.pauseBtn.addEventListener("click", () => this.pause());
    this.resetBtn.addEventListener("click", () => this.reset());

    this.focusTimeInput.addEventListener("change", (e) => {
      this.focusTime = parseInt(e.target.value) * 60;
      if (!this.isRunning && this.isFocusSession) {
        this.currentTime = this.focusTime;
        this.updateDisplay();
      }
    });

    this.breakTimeInput.addEventListener("change", (e) => {
      this.breakTime = parseInt(e.target.value) * 60;
      if (!this.isRunning && !this.isFocusSession) {
        this.currentTime = this.breakTime;
        this.updateDisplay();
      }
    });

    [this.focusTimeInput, this.breakTimeInput].forEach((input) => {
      input.addEventListener("input", (e) => {
        const value = parseInt(e.target.value);
        if (value < 1) e.target.value = 1;
        if (value > (e.target.id === "focusTime" ? 60 : 30)) {
          e.target.value = e.target.id === "focusTime" ? 60 : 30;
        }
      });
    });
  }

  start() {
    if (!this.isRunning) {
      this.isRunning = true;
      this.timerId = setInterval(() => this.tick(), 1000);
      this.updateButtons();
      this.currentStatusElement.textContent = this.isFocusSession
        ? "Sedang Fokus"
        : "Sedang Istirahat";

      if (Notification.permission === "default") {
        Notification.requestPermission();
      }
    }
  }

  pause() {
    if (this.isRunning) {
      this.isRunning = false;
      clearInterval(this.timerId);
      this.updateButtons();
      this.currentStatusElement.textContent = "Dijeda";
    }
  }

  reset() {
    this.pause();
    this.isFocusSession = true;
    this.currentTime = this.focusTime;
    this.updateDisplay();
    this.currentStatusElement.textContent = "Belum mulai";
  }

  tick() {
    this.currentTime--;

    if (this.currentTime <= 0) {
      this.sessionComplete();
    }

    this.updateDisplay();
    this.saveToStorage();
  }

  sessionComplete() {
    this.pause();
    this.playNotification();
    this.showNotification();

    if (this.isFocusSession) {
      this.sessionsCompleted++;
      this.sessionsTodayElement.textContent = this.sessionsCompleted;
      this.isFocusSession = false;
      this.currentTime = this.breakTime;
      this.sessionInfoElement.textContent = "Sesi Istirahat";
      this.currentStatusElement.textContent = "Istirahat selesai";
    } else {
      this.isFocusSession = true;
      this.currentTime = this.focusTime;
      this.sessionInfoElement.textContent = "Sesi Fokus";
      this.currentStatusElement.textContent = "Fokus selesai";
    }

    this.updateDisplay();
    this.saveToStorage();
  }

  updateDisplay() {
    const minutes = Math.floor(this.currentTime / 60);
    const seconds = this.currentTime % 60;
    this.timerElement.textContent = `${minutes
      .toString()
      .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;

    const totalTime = this.isFocusSession ? this.focusTime : this.breakTime;
    const progress = ((totalTime - this.currentTime) / totalTime) * 100;
    this.progressFillElement.style.width = `${progress}%`;

    this.progressFillElement.style.background = this.isFocusSession
      ? "linear-gradient(90deg, #48bb78, #38a169)"
      : "linear-gradient(90deg, #ed8936, #dd771c)";

    if (this.isRunning) {
      this.timerElement.classList.add("timer-pulse");
    } else {
      this.timerElement.classList.remove("timer-pulse");
    }
  }

  updateButtons() {
    this.startBtn.disabled = this.isRunning;
    this.pauseBtn.disabled = !this.isRunning;
  }

  playNotification() {
    if (this.notificationSound) {
      this.notificationSound.currentTime = 0;
      this.notificationSound
        .play()
        .catch((e) => console.log("Audio play failed:", e));
    }
  }

  showNotification() {
    if (Notification.permission === "granted") {
      const title = this.isFocusSession ? "Waktu Istirahat!" : "Waktu Fokus!";
      const body = this.isFocusSession
        ? "Selamat! Sesi fokus selesai. Saatnya istirahat sebentar."
        : "Istirahat selesai! Saatnya fokus kembali.";

      new Notification(title, {
        body: body,
        icon: "/favicon.ico",
      });
    }
  }

  saveToStorage() {
    const data = {
      sessionsCompleted: this.sessionsCompleted,
      lastReset: new Date().toDateString(),
    };
    localStorage.setItem("pomodoroData", JSON.stringify(data));
  }

  loadFromStorage() {
    const data = JSON.parse(localStorage.getItem("pomodoroData"));
    if (data) {
      if (data.lastReset === new Date().toDateString()) {
        this.sessionsCompleted = data.sessionsCompleted || 0;
      } else {
        this.sessionsCompleted = 0;
      }
      this.sessionsTodayElement.textContent = this.sessionsCompleted;
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new PomodoroTimer();
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => console.log("SW registered"))
      .catch((error) => console.log("SW registration failed"));
  });
}
