import { runBars, type BarsState } from './vendor/makefun-bars.ts';

const FAST_N = 60;
const SLOW_N = 120;
const AF = 2.0 / (FAST_N + 1);
const AS = 2.0 / (SLOW_N + 1);
const HYST_BPS = 15.0;
const CORE_W = 0.90;
const PACE_BARS = 10;
const MIN_TRADES_TARGET = 21;
const MAX_SLIPPAGE_BPS = 150;

let emaFast = 0;
let emaSlow = 0;
let initialized = false;
let lastTradeSeq = -100;
let filledTrades = 0;

function valUsdc(qty: bigint, price: bigint): number {
  return Number((qty * price) / 10_000_000n);
}

await runBars({
  onBatch(state: BarsState, batch) {
    filledTrades += batch.fills.length;
    const sym = state.hello.symbols[0].symbol;
    const closeBig = state.close(sym);
    if (closeBig === null) return [];

    const c = Number(closeBig);
    if (!initialized) {
      emaFast = c;
      emaSlow = c;
      initialized = true;
    } else {
      emaFast = AF * c + (1 - AF) * emaFast;
      emaSlow = AS * c + (1 - AS) * emaSlow;
    }

    const pos = state.positions.get(sym);
    const qty = pos ? pos.qty : 0n;
    const posVal = valUsdc(qty, closeBig);
    const cash = Number(state.cash);
    const eq = Number(state.equity);
    const trendBps = ((emaFast - emaSlow) / emaSlow) * 10000.0;

    if (batch.seq >= 15) {
      if (trendBps > HYST_BPS && posVal < eq * 0.5 && cash >= 105_000_000) {
        lastTradeSeq = batch.seq;
        const notional = BigInt(Math.floor(cash * CORE_W));
        return [{ side: 'buy', symbol: sym, notional_quote_units: notional, max_slippage_bps: MAX_SLIPPAGE_BPS }];
      }
      if (trendBps < -HYST_BPS && posVal >= eq * 0.5 && qty > 0n) {
        lastTradeSeq = batch.seq;
        return [{ side: 'sell', symbol: sym, qty, max_slippage_bps: MAX_SLIPPAGE_BPS }];
      }
    }

    if (filledTrades < MIN_TRADES_TARGET && batch.seq - lastTradeSeq >= PACE_BARS) {
      if (posVal >= 105_000_000 && (cash < 105_000_000 || trendBps <= 0)) {
        const sq = (qty * 101_000_000n) / BigInt(Math.max(1, posVal));
        if (sq > 0n) {
          lastTradeSeq = batch.seq;
          return [{ side: 'sell', symbol: sym, qty: sq, max_slippage_bps: MAX_SLIPPAGE_BPS }];
        }
      } else if (cash >= 105_000_000) {
        lastTradeSeq = batch.seq;
        return [{ side: 'buy', symbol: sym, notional_quote_units: 101_000_000n, max_slippage_bps: MAX_SLIPPAGE_BPS }];
      }
    }

    return [];
  },
});
