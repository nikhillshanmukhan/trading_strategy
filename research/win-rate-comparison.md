# XAU/USD win-rate comparison — user-supplied dataset

Exploratory historical backtest of six mechanical interpretations of the strategy playbook, using the provided `XAU_15m_data.csv`. This replaces the previous provider-archive comparison as the main result. No future performance is implied.

![Win rates using the supplied XAU/USD data](../assets/win-rate-comparison.svg)

## Dataset and model

- Input: `XAU_15m_data.csv`, supplied by the repository owner. The file itself is not published in the repository.
- Coverage: **11 June 2004 07:15 to 30 January 2026 23:45**, as recorded in the source file. The CSV has no timezone or broker metadata; timestamps are treated as UTC-like file-clock values solely for deterministic four-hour aggregation. The venue/quote side is not independently known.
- 494,235 M15 OHLCV observations, 32,960 aggregated H4 buckets; all 494,235 rows retained, including 5,191 flat-price candles. No duplicate or out-of-order timestamps, missing numeric values, invalid OHLC relationships, nonpositive prices, or misaligned 15-minute timestamps were found. Time gaps are retained, not interpolated.
- Five strategies use the original M15 observations; the four-hour breakout uses UTC-like aligned 4-hour OHLC aggregation. 8,223 H4 buckets contain fewer than 16 observed M15 bars.
- Fixed 2R price target, $0.10/oz stop buffer, minimum planned risk distance $0.10/oz, and $0.50/oz assumed round-trip friction.
- Wins are trades with net P&L greater than $0.00000001/oz, losses less than minus that value; remaining outcomes are classified as breakeven. Win rate = wins / all closed trades, including breakevens in the denominator. R is net P&L divided by initial planned risk.
- All six models execute independently. Total closed trades across models: 68,829; overlapping markets/times mean this is not a combined portfolio count of independent opportunities.

## Full history (2004–2026)

| Strategy | TF | Closed | Wins | Losses | Breakeven | Win rate | Mean net R |
|---|---|---:|---:|---:|---:|---:|---:|
| Liquidity Sweep + IFVG | 15m | 8307 | 2813 | 5490 | 4 | 33.86% | -0.391 |
| FVG Entry | 15m | 16922 | 5964 | 10946 | 12 | 35.24% | -0.263 |
| MSS Entry | 15m | 6465 | 2284 | 4175 | 6 | 35.33% | -0.208 |
| 4H Trend Breakout | 4H | 550 | 236 | 313 | 1 | 42.91% | -0.072 |
| CISD Entry | 15m | 32884 | 10843 | 22023 | 18 | 32.97% | -0.473 |
| Liquidity Sweep + Engulfing + OB | 15m | 3701 | 1179 | 2520 | 2 | 31.86% | -0.564 |

**All six models have negative mean net R over the full sample under this cost assumption.** H4 had the highest observed win rate but also had 305 time exits and 53 target hits among 550 closed trades; win rate alone does not demonstrate profitability.

## Recent sample (2024–January 2026)

Same model, separately restarted at 1 January 2024 (first available bar: 2 January, 01:00); 46,517 M15 bars. This is a descriptive subsample of the full sample, not an independent or out-of-sample test.

| Strategy | Closed | Wins | Losses | Breakeven | Win rate | Mean net R |
|---|---:|---:|---:|---:|---:|---:|
| Liquidity Sweep + IFVG | 857 | 289 | 568 | 0 | 33.72% | -0.317 |
| FVG Entry | 1645 | 582 | 1063 | 0 | 35.38% | -0.116 |
| MSS Entry | 692 | 254 | 437 | 1 | 36.71% | -0.055 |
| 4H Trend Breakout | 42 | 21 | 21 | 0 | 50.00% | 0.177 |
| CISD Entry | 3281 | 1119 | 2162 | 0 | 34.11% | -0.199 |
| Liquidity Sweep + Engulfing + OB | 369 | 110 | 259 | 0 | 29.81% | -0.374 |

H4 records a positive mean net R in the recent subsample but has only 42 closed trades. The contrast with the full history highlights sensitivity to the market period.

## Cost sensitivity — full history

| Strategy | Win rate at $0.50/oz | Mean net R at $0.50/oz | Win rate at $1.00/oz | Mean net R at $1.00/oz |
|---|---:|---:|---:|---:|
| Liquidity Sweep + IFVG | 33.86% | -0.391 | 32.48% | -0.759 |
| FVG Entry | 35.24% | -0.263 | 34.03% | -0.516 |
| MSS Entry | 35.33% | -0.208 | 34.04% | -0.390 |
| 4H Trend Breakout | 42.91% | -0.072 | 41.45% | -0.113 |
| CISD Entry | 32.97% | -0.473 | 30.09% | -0.913 |
| Liquidity Sweep + Engulfing + OB | 31.86% | -0.564 | 28.18% | -1.065 |

These are fixed cost assumptions, not historical broker spreads or fees. Their relative impact changes substantially across 21 years of gold prices, ticks, volatility and market conditions.

## Numerical correction

The larger dataset exposed nearly zero planned stop distances in the former backtester, creating enormous, meaningless average-R outliers when dividing costs by risk. The revised engine rejects signals whose planned entry-to-stop distance is less than $0.10/oz (with a tiny numerical tolerance), and treats P&L within ±$0.00000001/oz as breakeven. This is a disclosed model change, not tuned to maximize win rate. Consequently the results are not strictly comparable with the earlier archive report. All other strategy selection and execution rules remain the same.

## Mechanical definitions

The code uses the examples in the playbook as a starting point, with the following fixed conventions. It is not a complete implementation of discretionary ICT concepts.

- Swings: two completed bars to the left and right; the pivot becomes known only at the second subsequent bar. Trend uses the latest two confirmed highs and lows.
- Displacement: real candle body larger than the median of the preceding ten real bodies.
- Liquidity sweep: price trades beyond the most recent confirmed swing and closes back inside.
- IFVG: previous displacement gap (up to 20 bars old) is closed through in the opposing direction after a matching sweep within eight bars, with a strong reversal candle. Retest at the midpoint.
- FVG: three-bar gap with displacement in the middle candle, entry at midpoint, stop beyond most recent confirmed opposing swing. This model does not apply a separate higher-timeframe bias.
- MSS: strong close across an opposing swing against the established structural trend, retest of that broken swing.
- 4H breakout: strong close across the trend-side confirmed swing in the direction of established trend; retest on subsequent H4 bars.
- CISD: first open of the most recent contiguous opposite-colored candle run, closed through within eight bars, followed by level retest. Stop references the extreme of the run through confirmation.
- Sweep + engulfing + OB: matching sweep within three bars, then engulfing of the previous opposite-colored real body with displacement; entry at midpoint of the engulfed candle's full range.

## Execution and limitations

- Signals are evaluated at bar close; a retest order can first fill on the next bar. Orders expire after 8 M15 bars or 4 H4 bars. A pre-fill open beyond the planned stop cancels the pending order; a close beyond the setup's invalidation level cancels it if no entry occurred.
- A position or pending entry prevents another entry within the same model. Models run independently and may overlap each other.
- Entries are modeled at the intended limit price, even if a bar opens at a better level. Stops can fill at worse opening prices. If stop and target are both touched in a bar, stop is assumed first. The target is not credited on the entry bar because OHLC cannot establish the sequence.
- Positions still open after 48 M15 bars or 12 H4 bars are closed at that bar's close. Two open positions at the full-sample end are excluded from win rates (one each for FVG and CISD).
- For consistent comparison the backtest replaces discretionary opposing-liquidity targets with a fixed 2R target. Short positions are hypothetical, with no financing or borrow model.
- The H4 series includes 8,223 partial buckets. The input's broker, timezone, quote side, and completeness are not independently verified. The coarser H4 candles increase execution-path uncertainty.
- This is an exploratory historical test of the provided data, not an independent validation set. The rules were not validated on an untouched period, and results can differ sharply for a different broker, period, timeframe or interpretation. No leverage, position sizing, equity curve or capacity is modeled.

## Reproduce

Place your original CSV outside tracked Git files (data is deliberately not included). With Node.js 18+ and no dependencies:

```bash
node research/prepare-user-dataset.js XAU_15m_data.csv XAU_15m_standard.csv
node research/compare-win-rates.js XAU_15m_standard.csv
node research/compare-win-rates.js XAU_15m_standard.csv 1.00
node research/prepare-user-dataset.js XAU_15m_data.csv XAU_15m_recent.csv 2024-01-01
node research/compare-win-rates.js XAU_15m_recent.csv
```

Original CSV SHA-256: `a48336b48c030bc407a5b53123fa46b328b74215bd7865f16890b3147a3d70b6`.

Converted full CSV SHA-256: `fa4371e415d149cb3a47855d8a26aa0ac9f9bd796e3c9b80c63a5d7d9571760c`.

Converted recent CSV SHA-256: `88d11cbf7ace4eb5c0b61f417d1521db1fcaa6e9409990ddf9a777a91a457e3b`.

The source dates are converted to ISO format by preserving the file clock and adding a UTC-like marker for parsing, not by determining its actual timezone.

[Return to strategy index](../README.md)
