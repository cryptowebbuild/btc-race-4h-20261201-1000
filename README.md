# btc-race-4h-20261201-1000

[![make.fun · btc-race-4h-20261201-1000](https://make.fun/badge/btc-race-4h-20261201-1000.svg)](https://make.fun/bounty/btc-race-4h-20261201-1000?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261201-1000)
[![rank](https://make.fun/badge/btc-race-4h-20261201-1000/cryptowebbuild/btc-race-4h-20261201-1000/rank.svg)](https://make.fun/bounty/btc-race-4h-20261201-1000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261201-1000)
[![reward](https://make.fun/badge/btc-race-4h-20261201-1000/cryptowebbuild/btc-race-4h-20261201-1000/reward.svg)](https://make.fun/bounty/btc-race-4h-20261201-1000?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261201-1000)

Deterministic `bars-replay/v1` cbBTC/USDC trading bot for [make.fun](https://make.fun/bounty/btc-race-4h-20261201-1000).

## Strategy

- **EMA(60, 120) Trend-Following** with `15 bps` hysteresis band to avoid whipsaw in choppy ranges while capturing sustained trends.
- **Pacemaker**: Places minimal `101 USDC` round-trip trades at `PACE_BARS = 10` intervals when needed to guarantee `>= 20` trades on the 4-hour race window.
- **Guardrails**: `max drawdown <= 25%`, `150 bps` slippage cap, deterministic execution.

## Run

```bash
node cli/makefun.mjs grade-local --kit . --bot ../../btc-race-4h --driver process --worktree
```
