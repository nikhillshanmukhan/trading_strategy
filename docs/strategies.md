# Strategy playbook

Every rule below is a hypothetical research example, not a recommendation to place a real trade. Parameters are illustrative, not optimized. All daily rules assume a signal observed at the close and execution no earlier than the following open.

## 1. Moving-average trend following
A simple moving average (SMA) is the arithmetic average of the most recent N closes. A fast average responds faster to price than a slow average.

- **Example:** hold a long position when the 20-bar SMA exceeds the 50-bar SMA; otherwise hold cash.
- **Rationale:** persistent trends may outweigh lag and transaction costs.
- **Failure mode:** repeated crosses in a range; lag following reversals.
- **Research:** compare to buy-and-hold, inspect turnover, and test nearby parameter values.
- **Code:** `python backtest.py --strategy sma`.

## 2. Channel breakout
A breakout is a move outside a previously observed range.

- **Example:** enter long when today's close exceeds the highest close of the previous 20 bars; exit below the lowest close of the previous 10 bars.
- **Rationale:** price expansion beyond established levels may continue.
- **Failure mode:** false breakouts, gap risk, and late entries.
- **Research:** vary lookbacks and test across trend/range regimes. The current close must not be included in the reference channel.
- **Code:** `python backtest.py --strategy breakout`.

## 3. RSI mean reversion
RSI expresses recent average gains relative to recent average losses: RSI = 100 - 100 / (1 + gain/loss). The example uses simple rolling averages over 14 changes, not Wilder's recursive smoothing.

- **Example:** enter long when RSI is below 30, exit at 50 or higher.
- **Rationale:** temporarily stretched prices might rebound.
- **Failure mode:** a falling instrument can remain oversold; low RSI alone does not establish value.
- **Research:** compare results across volatility regimes and include costs.
- **Code:** `python backtest.py --strategy rsi`.

## 4. Bollinger Band mean reversion
A rolling mean with upper and lower bands offset by a multiple of rolling standard deviation creates a relative price envelope.

- **Example:** hypothesize a long entry after a close below mean minus 2 standard deviations over 20 bars; exit on a close at or above the mean.
- **Rationale:** extreme deviations may reverse in stable ranges.
- **Failure mode:** prices can ride a band during a trend, and standard deviation changes as volatility changes.
- **Research:** specify sample/population deviation, investigate volatility filters, and compare signal frequency to RSI.

## 5. Cross-sectional momentum
Ranks assets by recent return instead of comparing each asset only to its own history.

- **Example:** compute each eligible asset's trailing 6-month return, form an equally weighted top-ranked group, rebalance monthly.
- **Exit:** remove assets that no longer qualify at rebalance.
- **Failure mode:** abrupt reversals, concentrated exposures, liquidity and survivorship bias.
- **Research:** use point-in-time universes and include delisted instruments, dividends and rebalancing costs.

## 6. VWAP-based intraday research
Volume-weighted average price (VWAP) is cumulative sum(price × volume) / cumulative volume within a session. It is also an execution benchmark, not automatically a predictive indicator.

- **Example:** research whether price recovering above session VWAP after trading below it predicts continuation; define an exit on crossing below or at session end.
- **Failure mode:** low-liquidity conditions, noisy prices and higher intraday costs.
- **Research:** use timestamped intraday bars, session resets, realistic spreads, and out-of-sample checks. Avoid using the final session VWAP before it is known.

## 7. Pairs / relative-value trading
Studies the spread between two related assets, possibly with a hedge ratio estimated using historical data.

- **Example:** estimate a hedge ratio on a training window, standardize the spread using past observations, and research whether large deviations revert toward zero.
- **Exit:** spread returns to its estimated mean or a predeclared holding-period limit is met.
- **Failure mode:** structural breaks, unstable hedge ratios, short-borrow costs and availability.
- **Research:** consider cointegration, transaction costs on both legs, and realistic financing. Correlation alone is not evidence of a stable spread.

## Worked hypothetical example
Suppose an SMA signal is calculated using a Monday close. A simulated entry takes place at Tuesday's open of 100. If the exit is at a later open of 106, the gross price return is 6%. With a 0.10% charge on both entry and exit, the simplified net return is (1 - 0.001) × 1.06 × (1 - 0.001) - 1 = approximately 5.79%. An unfavorable move may instead produce a loss.

See [risk and research](risk-and-research.md) for a process for evaluating these hypotheses.
