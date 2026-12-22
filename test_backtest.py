import unittest
from backtest import rsi, signals, simulate, synthetic_rows


class BacktestTests(unittest.TestCase):
    def test_next_open_and_liquidation(self):
        result = simulate([100, 200, 220], [1, 0, 0], 0)
        self.assertAlmostEqual(result["return"], 0.10)
        self.assertEqual(result["changes"], 2)

    def test_round_trip_cost(self):
        result = simulate([100, 100, 100], [1, 0, 0], 10)
        self.assertAlmostEqual(result["return"], 0.999**2 - 1)

    def test_drawdown(self):
        result = simulate([100, 100, 120, 90], [1, 1, 1, 1], 0)
        self.assertAlmostEqual(result["max_drawdown"], 0.25)

    def test_flat_rsi(self):
        self.assertEqual(rsi([100] * 15, 14), 50)

    def test_breakout_prior_channel(self):
        self.assertEqual(signals([100] * 20 + [101], "breakout")[-1], 1)

    def test_no_future_dependency(self):
        closes = [r[2] for r in synthetic_rows()]
        for strategy in ("sma", "breakout", "rsi"):
            self.assertEqual(signals(closes[:100], strategy),
                             signals(closes, strategy)[:100])

    def test_no_strategy_trades_when_cash(self):
        self.assertEqual(simulate([100, 90, 80], [0, 0, 0], 10),
                         {"return": 0.0, "max_drawdown": 0.0, "changes": 0})


if __name__ == "__main__":
    unittest.main()
