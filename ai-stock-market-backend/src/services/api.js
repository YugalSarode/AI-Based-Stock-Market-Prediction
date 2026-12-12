const SPRING_BOOT_URL = "http://localhost:8080";

// --- Stock Data API ---
export async function getStockData(symbol) {
  const cleanSymbol = symbol.replace(".BSE", "").replace(".NSE", "").toUpperCase().trim();
  const response = await fetch(`${SPRING_BOOT_URL}/api/stocks/${cleanSymbol}`);
  if (!response.ok) throw new Error("Failed to fetch stock data");
  return await response.json();
}

// --- ML Prediction API ---
export async function getPrediction(symbol) {
  const cleanSymbol = symbol.replace(".BSE", "").replace(".NSE", "").toUpperCase().trim();
  const response = await fetch(`${SPRING_BOOT_URL}/api/prediction/${cleanSymbol}`);
  if (!response.ok) throw new Error("Failed to fetch prediction");
  return await response.json();
}

export async function getTopPicks() {
  const response = await fetch(`${SPRING_BOOT_URL}/api/prediction/top-picks`);
  if (!response.ok) throw new Error("Failed to fetch top picks");
  return await response.json();
}

// --- Watchlist API ---
export async function getWatchlist(userId = "default_user") {
  const response = await fetch(`${SPRING_BOOT_URL}/api/watchlist/${userId}`);
  if (!response.ok) throw new Error("Failed to fetch watchlist");
  return await response.json();
}

export async function addToWatchlist(symbol, companyName, userId = "default_user") {
  const response = await fetch(`${SPRING_BOOT_URL}/api/watchlist/add`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, symbol, companyName }),
  });
  return await response.json();
}

export async function removeFromWatchlist(symbol, userId = "default_user") {
  const response = await fetch(`${SPRING_BOOT_URL}/api/watchlist/remove/${userId}/${symbol}`, {
    method: "DELETE",
  });
  return await response.json();
}

// --- Portfolio API ---
export async function getPortfolio(userId = "default_user") {
  const response = await fetch(`${SPRING_BOOT_URL}/api/portfolio/${userId}`);
  if (!response.ok) throw new Error("Failed to fetch portfolio");
  return await response.json();
}

export async function addHolding(holdingData) {
  const response = await fetch(`${SPRING_BOOT_URL}/api/portfolio/add`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(holdingData),
  });
  return await response.json();
}

export async function removeHolding(id) {
  const response = await fetch(`${SPRING_BOOT_URL}/api/portfolio/remove/${id}`, {
    method: "DELETE",
  });
  return await response.json();
}
// --- News Sentiment API ---
export async function getNewsSentiment(symbol) {
  const cleanSymbol = symbol.replace(".BSE", "").replace(".NSE", "").toUpperCase().trim();
  const response = await fetch(`${SPRING_BOOT_URL}/api/news/sentiment/${cleanSymbol}`);
  if (!response.ok) throw new Error("Failed to fetch news sentiment");
  return await response.json();
}
// --- Alert System API ---
export async function getAlerts(userId = "default_user") {
  const response = await fetch(`${SPRING_BOOT_URL}/api/alerts/${userId}`);
  if (!response.ok) throw new Error("Failed to fetch alerts");
  return await response.json();
}

export async function createAlert(alertData) {
  const response = await fetch(`${SPRING_BOOT_URL}/api/alerts/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(alertData),
  });
  return await response.json();
}

export async function deleteAlert(id) {
  const response = await fetch(`${SPRING_BOOT_URL}/api/alerts/delete/${id}`, {
    method: "DELETE",
  });
  return await response.json();
}
export const getHoldings = async () => {
  try {
    const response = await fetch("http://localhost:8080/api/portfolio");
    if (!response.ok) return [];
    return await response.json();
  } catch (error) {
    console.error("Error fetching holdings:", error);
    return [];
  }
};