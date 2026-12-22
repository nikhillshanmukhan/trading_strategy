# Trading Strategies

A price-action playbook covering six liquidity, market-structure and candlestick-based setups.

## Strategy index

| # | Strategy | Primary confirmation | Example entry model |
|---|---|---|---|
| 1 | [Liquidity Sweep + IFVG](strategies/01-liquidity-sweep-ifvg.md) | Sweep followed by a close through an opposing FVG | Retest of the inverted gap |
| 2 | [FVG Entry](strategies/02-fvg-entry.md) | Directional displacement creates a three-candle gap | Retracement into the gap |
| 3 | [MSS Entry](strategies/03-mss-entry.md) | Displacement closes beyond a prior swing | Retest of broken structure |
| 4 | [4H Trend Breakout](strategies/04-4h-trend-breakout.md) | Completed 4H candle closes beyond trend structure | Breakout-level retest |
| 5 | [CISD Entry](strategies/05-cisd-entry.md) | Close beyond the opening price of opposing delivery | Retest of the CISD level |
| 6 | [Liquidity Sweep + Engulfing + OB Entry](strategies/06-liquidity-sweep-engulfing-ob.md) | Sweep followed by engulfing and displacement | Retracement into order block |

Each setup includes bullish and bearish conditions, confirmation, entry, invalidation, and fictional examples.

## Pictorial guides and win rates

Every strategy page contains original bullish and bearish candlestick diagrams with numbered steps. The charts are schematic, not historical price data.

[View the XAU/USD backtest and win-rate comparison](research/win-rate-comparison.md) — 11 June 2004–30 January 2026, using the supplied XAU_15m_data.csv (494,235 candles), with 15-minute entries and four-hour trend breakout. Includes a recent 2024–2026 subsample.

![Win-rate comparison](assets/win-rate-comparison.svg)

## Terminology

- **Liquidity sweep:** price trades beyond a previously identified high or low and closes back inside that level in this playbook. A price chart does not prove who placed orders or why price moved.
- **FVG (Fair Value Gap):** a three-candle wick-to-wick price imbalance.
- **IFVG (Inversion Fair Value Gap):** an FVG that is breached by a completed close and then studied for a possible reversal of its role.
- **MSS (Market Structure Shift):** a directional close through a previously confirmed opposing swing, accompanied by displacement.
- **CISD (Change in State of Delivery):** a close through the opening price of a preceding opposing candle or directional candle sequence.
- **OB (Order Block):** in this playbook, the final opposite-colored candle before a qualifying directional displacement.
- **Displacement:** a relatively strong directional candle or move; for repeatable testing, this example uses a candle body exceeding the median body of the preceding 10 completed candles.

## Research conventions

The six setups are educational hypotheses, not verified profitable systems. The user supplied strategy names; the precise trigger, retest, and invalidation definitions here are illustrative interpretations, not universal rules. No specific instrument or entry timeframe is assumed (except the four-hour trend setup).

For consistent chart replay:

- Mark levels before the signal occurs; a swing is considered confirmed only after two completed candles on either side have established its prominence.
- Use completed candles for signals. A retest is a subsequent touch of the level or zone; no fill is assumed before confirmation.
- Record the hypothetical entry, stop, target, timeframe and outcome. Account for spread, slippage, fees and missed fills.
- For examples, planned reward-to-risk is the distance from entry to target divided by the distance from entry to stop, before costs. A stop order does not guarantee a particular fill price.

## Background reading

- [ICT terminology: FVG, IFVG and market structure](https://www.tmgm.com/en-in/academy/trading-academy/ict-trading)
- [CISD: candle-opening reference levels](https://www.equiti.com/sc-en/news/trading-ideas/what-is-cisd-change-in-state-of-delivery-ict/)
- [Investor.gov: stop orders and execution risk](https://www.investor.gov/introduction-investing/investing-basics/glossary/stop-order)

> For educational chart study only. There are no live orders or promises of profitability. The linked historical comparison is an exploratory test of example rules, not a validated trading system. Markets are risky, and losses can exceed planned risk, especially with leverage.
