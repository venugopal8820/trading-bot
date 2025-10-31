let ws;
let token = "";
let isTrading = false;
let balance = 0;
let lastDigits = [];

const connectBtn = document.getElementById("connectBtn");
const startTradingBtn = document.getElementById("startTrading");
const stopTradingBtn = document.getElementById("stopTrading");
const balanceEl = document.getElementById("balance");
const tickDisplay = document.getElementById("tickDisplay");
const statusEl = document.getElementById("status");
const historyEl = document.getElementById("history");

// ===== CONNECT TO DERIV =====
connectBtn.onclick = () => {
  token = document.getElementById("token").value.trim();
  if (!token) return alert("Please enter your Deriv token!");

  ws = new WebSocket("wss://ws.derivws.com/websockets/v3?app_id=1089");

  ws.onopen = () => {
    statusEl.innerHTML = "✅ Connected to Deriv WebSocket...";
    ws.send(JSON.stringify({ authorize: token }));
  };

  ws.onmessage = (msg) => {
    const data = JSON.parse(msg.data);

    if (data.authorize) {
      document.getElementById("account-section").classList.remove("hidden");
      statusEl.innerHTML = `👤 Authorized as: ${data.authorize.loginid}`;
      getBalance();
    }

    if (data.balance) {
      balance = data.balance.balance;
      balanceEl.innerText = balance.toFixed(2);
    }

    if (data.tick) {
      handleNewTick(data.tick.quote);
    }
  };

  ws.onerror = () => {
    statusEl.innerHTML = "❌ Connection error. Check your token or internet.";
  };
};

// ===== FUNCTIONS =====
function getBalance() {
  ws.send(JSON.stringify({ balance: 1, subscribe: 1 }));
}

function subscribeTicks() {
  ws.send(JSON.stringify({ ticks: "R_100" }));
}

function showTick(price) {
  const str = price.toFixed(2);
  const lastDigit = str.slice(-1);
  tickDisplay.innerHTML = str.slice(0, -1) + "<b>" + lastDigit + "</b>";
}

// ===== TICK HANDLER =====
function handleNewTick(price) {
  showTick(price);
  const lastDigit = parseInt(price.toFixed(2).slice(-1), 10);
  lastDigits.push(lastDigit);
  if (lastDigits.length > 4) lastDigits.shift();

  if (!isTrading || lastDigits.length < 4) return;

  const pattern = lastDigits.map(n => (n % 2 === 0 ? "E" : "O"));
  const [a, b, c, d] = pattern;
  statusEl.innerHTML = `🧩 Pattern: [${pattern.join(",")}]`;

  // Target pattern: Even, Even, Odd, Even
  if (a === "E" && b === "E" && c === "O" && d === "E") {
    simulateOddTrade(price);
  }
}

// ===== SIMULATION (no live trade) =====
function simulateOddTrade(price) {
  statusEl.innerHTML = "🎯 Pattern detected! Simulating ODD trade...";
  const profit = Math.random() > 0.5 ? 2 : -2; // random demo result
  const result = profit >= 0 ? "WIN" : "LOSS";
  balance += profit;
  balanceEl.innerText = balance.toFixed(2);
  addHistory(result, profit);
}

// ===== BOT CONTROL =====
startTradingBtn.onclick = () => {
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    return alert("Please connect first!");
  }
  isTrading = true;
  subscribeTicks();
  statusEl.innerHTML = "🤖 Simulation started — watching for Even,Even,Odd,Even pattern...";
};

stopTradingBtn.onclick = () => {
  isTrading = false;
  statusEl.innerHTML = "🛑 Simulation stopped.";
};

function addHistory(result, profit) {
  const li = document.createElement("li");
  li.textContent = `${new Date().toLocaleTimeString()} - ${result} (${profit.toFixed(2)} USD simulated)`;
  li.classList.add(result === "WIN" ? "win" : "loss");
  historyEl.prepend(li);
}
window.open(derivURL, "_blank");
const derivURL = "https://app.deriv.com/dtrader?action=redirect&redirect_to=accumulator&account=demo&trade_type=rise_fall&chart_type=candle&interval=1m&symbol=1HZ15V";