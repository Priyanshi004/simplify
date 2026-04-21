/**
 * metalService.js
 * 
 * Uses the free Swissquote forex feed routed through allorigins.win CORS proxy.
 * allorigins.win adds Access-Control-Allow-Origin: * so browsers can reach it.
 * Exchange rate from open.er-api.com (natively CORS-friendly, no key needed).
 */

const PROXY = 'https://api.codetabs.com/v1/proxy?quest=';
const SQ_BASE = 'https://forex-data-feed.swissquote.com/public-quotes/bboquotes/instrument';

// Symbols supported by Swissquote feed
const SQ_SYMBOLS = ['XAU', 'XAG', 'XPT', 'XPD'];

// Copper: no free CORS source — use realistic static USD/troy oz
// LME ~$9,200/tonne ÷ 32,150.75 troy oz/tonne ≈ $0.286/toz  (MCX ~₹840/kg)
const COPPER_USD_TOZ = 0.286;

// Troy oz → grams
const TROY_TO_GRAM = 31.1035;

let cachedUSDtoINR = 84.0;
let lastExchangeFetch = 0;

/* ── Exchange rate ─────────────────────────────────────────────────────────── */
export async function fetchUSDtoINR() {
    const now = Date.now();
    if (now - lastExchangeFetch < 10 * 60 * 1000) return cachedUSDtoINR;
    try {
        const res = await fetch('https://open.er-api.com/v6/latest/USD');
        if (!res.ok) throw new Error(`ER status ${res.status}`);
        const data = await res.json();
        if (data?.rates?.INR) {
            cachedUSDtoINR = data.rates.INR;
            lastExchangeFetch = now;
        }
    } catch { /* use cached */ }
    return cachedUSDtoINR;
}

/* ── Swissquote via CORS proxy ─────────────────────────────────────────────── */
async function fetchSwissquote(pair) {
    const target = encodeURIComponent(`${SQ_BASE}/${pair}`);
    const res = await fetch(`${PROXY}${target}`);
    if (!res.ok) throw new Error(`Proxy ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) throw new Error(`Empty data for ${pair}`);
    const { bid, ask } = data[0].spreadProfilePrices[0];
    return (bid + ask) / 2;
}

/* ── Spot price ────────────────────────────────────────────────────────────── */
export async function fetchMetalPrice(symbol) {
    const usdToInr = await fetchUSDtoINR();

    let pricePerTroyOzUSD;
    if (SQ_SYMBOLS.includes(symbol)) {
        pricePerTroyOzUSD = await fetchSwissquote(`${symbol}/USD`);
    } else if (symbol === 'XCU') {
        pricePerTroyOzUSD = COPPER_USD_TOZ;
    } else {
        throw new Error(`Unknown symbol: ${symbol}`);
    }

    const pricePerGramINR = (pricePerTroyOzUSD / TROY_TO_GRAM) * usdToInr;

    return {
        symbol,
        pricePerGramINR: Math.round(pricePerGramINR * 100) / 100,
        pricePerTroyOzUSD,
        usdToInr,
        timestamp: new Date().toISOString(),
        changePct: '0.00',
    };
}

/* ── History (simulated, anchored to live price) ───────────────────────────── */
export async function fetchMetalHistory(symbol, currentPriceINR) {
    if (!currentPriceINR) throw new Error('No price to generate history');
    return generateSimulatedHistory(currentPriceINR);
}

function generateSimulatedHistory(currentPriceINR) {
    const today = new Date();
    let price = currentPriceINR;
    const daily = [price];
    for (let i = 1; i < 7; i++) {
        price = price * (1 + (Math.random() - 0.48) * 0.025);
        daily.unshift(Math.round(price * 100) / 100);
    }
    return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(today);
        d.setDate(today.getDate() - (6 - i));
        return {
            date: d.toISOString().split('T')[0],
            label: d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
            price: daily[i],
        };
    });
}

/* ── Stats ─────────────────────────────────────────────────────────────────── */
export function deriveStats(currentPrice, history) {
    if (!history || history.length < 2) {
        return { prevClose: null, open: null, high: null, low: null, change: null, changePct: null };
    }
    const prices = history.map(h => h.price);
    const prevClose = history[history.length - 2]?.price ?? null;
    const open = history[0]?.price ?? currentPrice;
    const high = Math.max(...prices, currentPrice);
    const low = Math.min(...prices, currentPrice);
    const change = prevClose ? currentPrice - prevClose : 0;
    const changePct = prevClose ? ((change / prevClose) * 100).toFixed(2) : '0.00';
    return {
        prevClose: prevClose ? Math.round(prevClose * 100) / 100 : null,
        open: Math.round(open * 100) / 100,
        high: Math.round(high * 100) / 100,
        low: Math.round(low * 100) / 100,
        change: Math.round(change * 100) / 100,
        changePct,
    };
}