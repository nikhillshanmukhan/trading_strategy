# Risk management and research workflow

## Risk concepts

- **Exposure:** market value at risk, including correlated positions.
- **Position sizing:** in a hypothetical long trade with an entry of 100, planned stop of 95 and research loss budget of 500, the basic planned size is floor(500 / 5) = 100 units. This ignores costs, liquidity, lot sizes and gaps; it is not a recommendation or maximum-loss guarantee.
- **Drawdown:** decline from the previous portfolio peak; maximum drawdown is the largest such decline.
- **Leverage:** magnifies both gains and losses and can expose a trader to losses exceeding initial capital.
- **Stop orders:** trigger an order when conditions are met; execution may be worse than the trigger price. A stop-limit order may not execute at all.
- **Costs:** commissions, taxes, spread, market impact, borrow costs and financing can overwhelm small gross returns.

## Research checklist

1. Define universe, bar interval, entry, exit, size and execution assumptions before measuring results.
2. Validate time ordering, missing observations, corporate actions, and point-in-time universe membership.
3. Separate chronological training, validation and untouched test data. Do not tune on the final test.
4. Lag signals appropriately. Do not trade using data unavailable at that time.
5. Model realistic friction and evaluate unfavorable scenarios: higher costs, delayed fills, gaps and volatility shifts.
6. Compare against a suitable benchmark, including cash assumptions and risk differences.
7. Measure return, drawdown, volatility, turnover and performance by regime. A high win rate alone says little about profitability.
8. Check sensitivity to small variations in parameters. Repeated experimentation can yield false discoveries.
9. Document failures and limitations, and distinguish simulated from paper and live results.

## Example performance measures

| Metric | Meaning |
|---|---|
| Total return | Final equity / starting equity - 1 |
| Maximum drawdown | Largest proportional decline from a prior equity peak |
| Win rate | Profitable closed trades / closed trades |
| Expectancy | Average gain × win probability - average loss × loss probability, with losses represented as positive magnitudes |
| Turnover | Notional traded relative to portfolio value, for a defined interval |

Example: winning in 40% of trades with an average gain of 200 and losing in 60% with average loss of 100 yields gross expectancy of 20 per trade before fees. Estimates may be unstable and losses can cluster.

The included simulator reports total return, maximum drawdown and position changes. Its synthetic example is for checking mechanics, not assessing profitability.

## Further reading on risk
- [Investor.gov: Thinking of Day Trading? Know the Risks](https://www.investor.gov/additional-resources/spotlight/formerdirectorlorischock-directors-take/thinking-day-trading-know-risks)
- [Investor.gov: Stop, stop-limit, and trailing stop orders](https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-15)
