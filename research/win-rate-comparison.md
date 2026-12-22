# XAU/USD win-rate comparison — Dukascopy BID quotes

This is an exploratory rerun of the same six mechanical strategy models using a documented archive of Dukascopy historical quotes. It is **not** a claim about universal or future win rates.

![Dukascopy archive sample win-rate comparison](../assets/win-rate-comparison.svg)

## Data provenance and results

- Market: XAU/USD (gold vs US dollar).
- Original price provider: Dukascopy. The files were obtained from [Market-Data-Lab's public Dukascopy M1 BID/ASK archive](https://github.com/kevingtlin/Market-Data-Lab/blob/9d19afba6e1a1c2f9c4fbe85cb2fcf2778584dc7/XAUUSD_DUKASCOPY_M1_BID_ASK_README.md), pinned to commit `9d19afba6e1a1c2f9c4fbe85cb2fcf2778584dc7`. The archive documents downloads via dukascopy-node; this is an archived BID-side copy, **not a fresh direct export independently verified against Dukascopy**. The [official export widget](https://www.dukascopy.com/api/data/get/historical-data-export) reported that it was temporarily unavailable when checked.
- Test period: **26 March 2026 02:30 UTC to 25 September 2026 20:30 UTC** (last M15 bar start), the same range as the previous provider sample.
- Input: 230,258 archived one-minute BID rows in the test interval. UTC aggregation yielded 11,981 M15 bars and 810 H4 buckets.
- Timeframes: 15 minutes for setups 1, 2, 3, 5 and 6; four hours for setup 4.
- Primary model: unchanged fixed 2R price target, $0.10/oz stop buffer and $0.50/oz assumed round-trip trading friction. Actual BID/ASK spreads were not simulated; this preserves comparability with the previous data source.
- A win is a closed trade with positive P&L after assumed costs, including profitable time exits. R is net P&L divided by planned initial price risk.

| Strategy | TF | Closed | Wins | Losses | Win rate | Avg net R | Time exits |
|---|---|---:|---:|---:|---:|---:|---:|
| Liquidity Sweep + IFVG | 15m | 214 | 66 | 148 | 30.8% | -0.168 | 7 |
| FVG Entry | 15m | 409 | 153 | 256 | 37.4% | -0.021 | 38 |
| MSS Entry | 15m | 154 | 46 | 108 | 29.9% | -0.143 | 18 |
| 4H Trend Breakout | 4H | 16 | 9 | 7 | 56.3% | 0.263 | 10 |
| CISD Entry | 15m | 835 | 273 | 562 | 32.7% | -0.129 | 29 |
| Liquidity Sweep + Engulfing + OB | 15m | 107 | 41 | 66 | 38.3% | 0.022 | 2 |

The four-hour breakout recorded the highest observed win rate but had only 16 closed trades (9 wins); ten were time exits and just three reached the 2R target. Among M15 setups, sweep + engulfing + OB had the highest observed win percentage and a slightly positive mean net R at the assumed cost. Both rankings are sample-dependent and do not establish persistent profitability.

## Comparison with the previous data source

Same strategy code, period, fee assumption, and targets; candle feed and resulting signals differ.

| Strategy | Previous GetData sample | Dukascopy archive | Change (percentage points) |
|---|---:|---:|---:|
| Liquidity Sweep + IFVG | 30.6% | 30.8% | +0.3 |
| FVG Entry | 37.3% | 37.4% | +0.1 |
| MSS Entry | 36.0% | 29.9% | -6.1 |
| 4H Trend Breakout | 53.8% | 56.3% | +2.4 |
| CISD Entry | 30.6% | 32.7% | +2.1 |
| Liquidity Sweep + Engulfing + OB | 35.2% | 38.3% | +3.2 |

## Cost sensitivity

Mean net R for the same simulated trades:

| Strategy | $0.50/oz round trip | $1.00/oz round trip |
|---|---:|---:|
| Liquidity Sweep + IFVG | -0.168 | -0.238 |
| FVG Entry | -0.021 | -0.063 |
| MSS Entry | -0.143 | -0.175 |
| 4H Trend Breakout | 0.263 | 0.256 |
| CISD Entry | -0.129 | -0.206 |
| Liquidity Sweep + Engulfing + OB | 0.022 | -0.085 |

These cost assumptions are not measured broker spreads or trading fees.

## Data preparation and checks

Each selected M1 file was read from its pinned archive revision, with ascending timestamps and positive, internally consistent OHLC prices checked. Some archive months contain calendar-minute rows (including flat carried-forward prices), others contain session-only rows.

M15 open = first available open, high = maximum high, low = minimum low, close = last available close within each UTC 15-minute interval. We discard wholly flat M15 buckets (high equals low) as a transparent proxy for non-trading periods; it can also remove genuinely flat active intervals. No missing minutes are invented or interpolated.

| UTC month | M1 rows in period | M15 buckets before filtering | Wholly flat removed | Retained M15 | Partial retained buckets |
|---|---:|---:|---:|---:|---:|
| 2026-03 | 8490 | 566 | 208 | 358 | 0 |
| 2026-04 | 43200 | 2880 | 948 | 1932 | 0 |
| 2026-05 | 44640 | 2976 | 1054 | 1922 | 0 |
| 2026-06 | 36479 | 2432 | 424 | 2008 | 1 |
| 2026-07 | 37739 | 2516 | 424 | 2092 | 1 |
| 2026-08 | 33776 | 2252 | 312 | 1940 | 4 |
| 2026-09 | 25934 | 1729 | 0 | 1729 | 1 |
| **Total** | **230258** | **15351** | **3370** | **11981** | **7** |

The M15 bars are aggregated into UTC H4 buckets by the unchanged backtest engine. 160 H4 buckets have fewer than 16 M15 bars due to the filtered session boundaries or missing observations.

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
- Positions still open after 48 M15 bars or 12 H4 bars are closed at that bar's close. Three open positions at the sample end are excluded from win rates (one each for IFVG, FVG and CISD). MSS also had one pending entry at the end that never filled.
- For consistent comparison the backtest replaces discretionary opposing-liquidity targets with a fixed 2R target. Short positions are hypothetical, with no financing or borrow model.
- The H4 series includes partial buckets described above. Archive feed coverage and prices were not independently verified against a direct Dukascopy export. The coarser H4 candles increase execution-path uncertainty.
- This is a single provider archive and the same date interval as the previous sample, not an independent validation set. The rules were not validated on an untouched period, and results can differ sharply for a different broker, period, timeframe or interpretation. No leverage, position sizing, equity curve or capacity is modeled.

## Reproduce

With Node.js 18+ and no additional packages, fetch the seven M1 BID files from the archive's pinned commit (source data are not redistributed here) and run:

```bash
mkdir -p data/dukascopy
for m in 03 04 05 06 07 08 09; do
  curl -fL "https://raw.githubusercontent.com/kevingtlin/Market-Data-Lab/9d19afba6e1a1c2f9c4fbe85cb2fcf2778584dc7/xauusd/bid/m1/xauusd_bid_m1_2026_${m}.csv" -o "data/dukascopy/xauusd_bid_m1_2026_${m}.csv" || exit 1
done

node research/prepare-dukascopy.js data/dukascopy data/XAUUSD_15m.csv
node research/compare-win-rates.js data/XAUUSD_15m.csv
node research/compare-win-rates.js data/XAUUSD_15m.csv 1.00
```

Aggregated M15 CSV SHA-256: `73633066367b013d4938d88030147df09969a7411aac125731903114949e2356`.

The strategy engine and its assumptions remain unchanged. Results are educational and no investment action is recommended.

[Return to index](../README.md)
