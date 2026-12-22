# 6. Liquidity Sweep + Engulfing + OB Entry

## Pictorial explanation

![Bullish and bearish annotated schematic: liquidity sweep engulfing ob](../assets/06-liquidity-sweep-engulfing-ob.svg)

## Concept

This reversal setup requires three components in sequence: a liquidity sweep, an engulfing confirmation, and a retracement into an identified order block (OB).

For this example, the OB uses the full high-to-low range of the last opposing candle before displacement. An engulfing candle is based on the real body (open to close), not necessarily the entire wick range.

## Bullish setup

1. Identify a previous swing low and wait for price to trade below it and close back above.
2. Look for a bearish candle at or following the sweep.
3. Confirm with a strong bullish candle whose body fully covers the preceding bearish body: open at or below the prior close and close at or above the prior open, with bullish displacement.
4. Mark the engulfed bearish candle's full price range as the candidate bullish order block.
5. Study the first subsequent retracement to the block midpoint as a hypothetical long entry.
6. A planned stop sits below both the block and sweep extremes; a pre-identified high is the example target.

## Bearish setup

1. Identify a previous swing high and wait for price to trade above it and close back underneath.
2. Look for a bullish candle at or following the sweep.
3. Confirm with a strong bearish candle whose body fully covers the preceding bullish body: open at or above the prior close and close at or below the prior open, with bearish displacement.
4. Mark the engulfed bullish candle's full high-to-low range as the candidate bearish order block.
5. Study the later retest of its midpoint from below as a hypothetical short entry.
6. A planned stop is above both the block and sweep extremes; a previous low is the example target.

## Fictional chart example

Prior swing low: 100.

| Candle | Open | High | Low | Close |
|---|---:|---:|---:|---:|
| Bearish sweep | 104 | 105 | 98 | 101 |
| Bullish engulfing | 101 | 108 | 100 | 107 |

The sweep traded below 100 and closed above it. The second candle's body covers the bearish body of 101–104 and, assuming it meets the displacement filter, confirms the model. The OB spans 98–105, midpoint 101.5. A later return is the hypothetical entry; 97.5 is the planned stop and 109.5 is the example target (2R before costs).

## Invalidation

There is no valid model entry without both the sweep and a completed engulfing displacement. Cancel the pending setup if price closes through the far edge of the block or breaches the sweep extreme before the retest. The order block is a chart-defined hypothesis, not proof of institutional activity.

[View historical XAU/USD win-rate comparison](../research/win-rate-comparison.md)

[Back to strategy index](../README.md)
