# 4. 4H Trend Breakout

## Pictorial explanation

![Bullish and bearish annotated schematic: 4h trend breakout](../assets/04-4h-trend-breakout.svg)

## Concept

This playbook interprets the four-hour trend breakout as a **continuation** setup: a completed 4-hour candle breaks the most recent confirmed trend-side swing. The rule uses horizontal structure, not diagonal trendlines.

## Bullish setup

1. On the H4 chart, identify higher swing highs and higher swing lows.
2. Mark the most recent confirmed swing high.
3. Wait for a completed H4 displacement candle to close above that high.
4. Study a subsequent return to the broken level from above as a hypothetical long entry.
5. The planned stop is below the most recent confirmed higher low.
6. For this example model, a target at twice the entry-to-stop distance is used if no earlier structural obstacle invalidates the plan.

## Bearish setup

1. Identify lower swing highs and lower swing lows on H4.
2. Mark the most recent confirmed swing low.
3. Wait for a completed H4 displacement candle to close below that low.
4. Study a subsequent return to the broken level from below as a hypothetical short entry.
5. The planned stop is above the latest confirmed lower high.
6. The example target is twice the entry-to-stop distance below entry under the same model.

## Fictional chart example

| H4 structure | Price |
|---|---:|
| Latest confirmed swing high | 200 |
| Latest confirmed higher low | 190 |
| Breakout candle close | 204 |
| Hypothetical retest entry | 200 |
| Planned stop | 189 |
| Illustrative target (2R) | 222 |

## Invalidation

An unfinished H4 candle or an intrabar wick is not a confirmed breakout. Cancel a pending entry if a completed H4 candle closes back within the prior range or the trend-defining swing fails. A breakout may continue without a retest; in this model such an entry is missed, not chased.

Fix session and H4 candle alignment when comparing results because different feeds can create different bars.

[View historical XAU/USD win-rate comparison](../research/win-rate-comparison.md)

[Back to strategy index](../README.md)
