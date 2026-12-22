# Trading Strategies

A practical, educational reference for understanding rule-based trading, evaluating hypotheses, and building simple Python backtests. No brokerage connection, live orders, or paid data is required.

> **Risk warning:** This project is for education and research, not personalized investment advice. Trading can result in substantial losses. Historical and simulated results do not predict future results.

## Contents

- [Strategy playbook](docs/strategies.md) — seven approaches, example entry/exit rules, and failure modes
- [Risk management and research workflow](docs/risk-and-research.md)
- [Python backtester](backtest.py) — moving-average trend, channel breakout, rolling RSI
- [Unit tests](test_backtest.py)

## Strategy comparison

| Approach | Hypothesis | Typical research horizon | Common weakness |
|---|---|---|---|
| Moving-average trend | Trends may persist | Days to months | Whipsaw in sideways markets |
| Breakout | Breaking a recent range may lead to continuation | Days to weeks | False breakouts |
| RSI mean reversion | Extreme recent moves may partially reverse | Days | Persistent trends |
| Bollinger Bands | Relative deviations may revert | Days | Volatility expansion |
| Momentum | Recent relative strength may persist | Weeks to months | Sudden reversals |
| VWAP | Intraday price relative to volume-weighted price gives execution context | Intraday | Volume and regime sensitivity |
| Pairs trading | Relative mispricing may narrow | Days to weeks | Structural relationship breaks |

These are hypotheses, not proven profitable rules. The same label can describe many different implementations.

## Quick start

Python 3.10+; standard library only.

```bash
git clone https://github.com/nikhillshanmukhan/trading_strategy.git
cd trading_strategy
python backtest.py --strategy sma
python backtest.py --strategy breakout
python backtest.py --strategy rsi
python -m unittest -v
```

By default, the script uses deterministic **synthetic** prices, not historical market data. To run with your own daily CSV:

```csv
date,open,close
2024-01-02,100,102
2024-01-03,103,101
2024-01-04,101,104
```

Provide enough rows for the longest lookback (at least 50 for the example SMA rule). Dates must be in ascending ISO format.

```bash
python backtest.py --strategy sma --csv prices.csv --cost-bps 10
```

The reported metrics are total return, maximum drawdown, number of position changes, and a buy-and-hold comparison over the same interval. Cost is charged on each entry or exit; 10 basis points = 0.10% per side.

## What the simulator does (and does not do)

Signals use only closes available by the end of a bar. Positions change at the following bar's open. The model uses fractional, fully invested long-only positions or cash, with no leverage. It applies a simple proportional execution cost and liquidates at the last available open.

The model is deliberately limited: it omits dividends unless reflected in the input series, bid/ask dynamics, liquidity constraints, taxes, financing, corporate-action handling and market impact beyond the fixed cost. It is not a trading bot. The examples are not parameter recommendations.

## Learn more

- [Investor.gov: Day trading risks](https://www.investor.gov/introduction-investing/investing-basics/glossary/day-trading)
- [Investor.gov: Stop orders and execution risk](https://www.investor.gov/introduction-investing/investing-basics/glossary/stop-order)

Contributions that add reproducible examples, tests, or clearly documented assumptions are welcome.
