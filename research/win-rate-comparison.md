# XAU/USD win-rate comparison

This is an exploratory historical backtest of mechanical **interpretations** of the six named setups, not a claim about their universal or future win rates.

![Historical sample win-rate comparison](../assets/win-rate-comparison.svg)

## Sample and results

- Market: XAU/USD (spot gold vs US dollar), as labeled by the historical data provider.
- Period available in the public sample: **26 March–25 September 2026 (UTC)**.
- Input: 11,989 15-minute OHLCV bars; 812 UTC-aligned four-hour buckets were aggregated from them.
- Timeframes: 15 minutes for setups 1, 2, 3, 5 and 6; four hours for setup 4.
- Primary model: fixed 2R price target, $0.10/oz stop buffer and $0.50/oz assumed round-trip trading friction.
- A win means net positive P&L on a closed trade, including profitable time exits. There were no exactly flat net exits. R is net P&L divided by planned initial price risk.

| Strategy | TF | Closed | Wins | Losses | Win rate | Avg net R | Time exits |
|---|---|---:|---:|---:|---:|---:|---:|
| Liquidity Sweep + IFVG | 15m | 216 | 66 | 150 | 30.6% | -0.178 | 8 |
| FVG Entry | 15m | 410 | 153 | 257 | 37.3% | -0.005 | 36 |
| MSS Entry | 15m | 150 | 54 | 96 | 36.0% | 0.011 | 21 |
| 4H Trend Breakout | 4H | 13 | 7 | 6 | 53.8% | 0.127 | 10 |
| CISD Entry | 15m | 843 | 258 | 585 | 30.6% | -0.168 | 26 |
| Liquidity Sweep + Engulfing + OB | 15m | 165 | 58 | 107 | 35.2% | -0.080 | 4 |

The four-hour setup recorded the highest percentage **on this single sample**, but only seven wins among 13 trades; ten of those trades exited at the time limit, and only one hit the 2R target. It is not enough evidence to rank it reliably above the other approaches. FVG had the highest observed win rate among the 15-minute models but had slightly negative mean net R. Win rate and profitability are different outcomes.

## Cost sensitivity

Mean net R under the same price paths and entries:

| Strategy | $0.50/oz round trip | $1.00/oz round trip |
|---|---:|---:|
| Liquidity Sweep + IFVG | -0.178 | -0.246 |
| FVG Entry | -0.005 | -0.048 |
| MSS Entry | 0.011 | -0.021 |
| 4H Trend Breakout | 0.127 | 0.120 |
| CISD Entry | -0.168 | -0.245 |
| Liquidity Sweep + Engulfing + OB | -0.080 | -0.187 |

These are assumed fees/spread/slippage proxies, not measured broker costs. Actual costs change with time, order type and liquidity.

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
- Positions still open after 48 M15 bars or 12 H4 bars are closed at that bar's close. The four unresolved positions at the sample end are excluded from win rates (one each for IFVG, FVG, MSS and CISD).
- For consistent comparison the backtest replaces discretionary opposing-liquidity targets with a fixed 2R target. Short positions are hypothetical, with no financing or borrow model.
- The H4 series includes 160 partial buckets (fewer than 16 recorded M15 bars), which may reflect session boundaries or missing observations. Session/feed coverage and prices were not independently verified. The coarser H4 candles also increase execution-path uncertainty.
- This is one public provider sample, not an independent validation set. The rules were not validated on an untouched period, and results can differ sharply for a different broker, period, timeframe or interpretation. No leverage, position sizing, equity curve or capacity is modeled.

## Reproduce

Data: [getdata-finance XAUUSD 15m public sample](https://github.com/getdata-finance/xauusd-15m-ohlcv-metals-historical-data) (pinned commit `ae63d12c79bbbdd2856157bca8f45a2c27ce9557`). We do not redistribute the source data in this repository.

Download the pinned [CSV sample](https://raw.githubusercontent.com/getdata-finance/xauusd-15m-ohlcv-metals-historical-data/ae63d12c79bbbdd2856157bca8f45a2c27ce9557/XAUUSD_15m.csv) as `XAUUSD_15m.csv`. With Node.js 18+ and no additional packages:

```bash
node research/compare-win-rates.js XAUUSD_15m.csv
node research/compare-win-rates.js XAUUSD_15m.csv 1.00
```

The script outputs valid signals, closed trades, wins, losses, flat outcomes, net win percentage, average R, target/stop/time exits and unresolved trades. The examples are educational and no investment action is recommended.

[Return to index](../README.md)
