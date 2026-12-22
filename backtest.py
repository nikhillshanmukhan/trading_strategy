"""Educational long/cash backtest. No live trading or external dependencies."""
import argparse
import csv
import math
import random
from datetime import date, timedelta
from statistics import mean


def load_csv(path):
    with open(path, newline="", encoding="utf-8-sig") as handle:
        rows = [(date.fromisoformat(r["date"]), float(r["open"]), float(r["close"]))
                for r in csv.DictReader(handle)]
    if len(rows) < 2:
        raise ValueError("At least two rows required")
    if any(not math.isfinite(p) or p <= 0 for row in rows for p in row[1:]):
        raise ValueError("Prices must be positive and finite")
    if any(a[0] >= b[0] for a, b in zip(rows, rows[1:])):
        raise ValueError("Dates must be strictly increasing")
    return rows


def synthetic_rows(n=300):
    rng = random.Random(42)
    close = 100.0
    rows = []
    for i in range(n):
        opening = close * math.exp(rng.gauss(0, 0.005))
        drift = 0.001 if i % 120 < 80 else -0.001
        close = opening * math.exp(rng.gauss(drift, 0.012))
        rows.append((date(2024, 1, 1) + timedelta(days=i), opening, close))
    return rows


def rsi(closes, i, period=14):
    if i < period:
        return None
    changes = [closes[j] - closes[j-1] for j in range(i-period+1, i+1)]
    gain = sum(max(d, 0) for d in changes)
    loss = sum(max(-d, 0) for d in changes)
    if loss == 0:
        return 100.0 if gain > 0 else 50.0
    return 100 - 100 / (1 + gain / loss)


def signals(closes, strategy):
    """Target positions computed only from data at or before each close."""
    if strategy not in {"sma", "breakout", "rsi"}:
        raise ValueError("Unknown strategy")
    held = 0
    result = []
    for i, close in enumerate(closes):
        if strategy == "sma" and i >= 49:
            held = int(mean(closes[i-19:i+1]) > mean(closes[i-49:i+1]))
        elif strategy == "breakout" and i >= 20:
            if close > max(closes[i-20:i]):
                held = 1
            elif close < min(closes[i-10:i]):
                held = 0
        elif strategy == "rsi":
            value = rsi(closes, i)
            if value is not None:
                if value < 30:
                    held = 1
                elif value >= 50:
                    held = 0
        result.append(held)
    return result


def simulate(opens, targets, cost_bps=10):
    """A target at close i is executed at open i+1, then held to the next open."""
    if len(opens) != len(targets) or len(opens) < 2:
        raise ValueError("Equal lengths, at least two observations required")
    if not math.isfinite(cost_bps) or not 0 <= cost_bps < 10000:
        raise ValueError("Cost must be between 0 and 10000 basis points (exclusive)")
    if any(not math.isfinite(p) or p <= 0 for p in opens):
        raise ValueError("Opening prices must be positive and finite")
    if any(t not in (0, 1) for t in targets):
        raise ValueError("Targets must be long (1) or cash (0)")
    cost = cost_bps / 10000
    equity = peak = 1.0
    drawdown = 0.0
    position = changes = 0

    def mark():
        nonlocal peak, drawdown
        peak = max(peak, equity)
        drawdown = max(drawdown, 1 - equity / peak)

    for i in range(1, len(opens) - 1):
        target = targets[i - 1]
        if target != position:
            equity *= 1 - cost
            changes += 1
            position = target
            mark()
        if position:
            equity *= opens[i + 1] / opens[i]
            mark()
    # Liquidate any existing position at the last open.
    if position:
        equity *= 1 - cost
        changes += 1
        mark()
    return {"return": equity - 1, "max_drawdown": drawdown, "changes": changes}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--strategy", choices=("sma", "breakout", "rsi"), default="sma")
    parser.add_argument("--csv", help="CSV with date,open,close columns")
    parser.add_argument("--cost-bps", type=float, default=10)
    args = parser.parse_args()
    rows = load_csv(args.csv) if args.csv else synthetic_rows()
    opens = [row[1] for row in rows]
    closes = [row[2] for row in rows]
    strategy = simulate(opens, signals(closes, args.strategy), args.cost_bps)
    benchmark = simulate(opens, [1] * len(opens), args.cost_bps)
    print("Data:", args.csv or "synthetic (not market data)")
    print(f"{'Strategy':<15} {'Return':>10} {'Max DD':>10} {'Changes':>9}")
    for name, metrics in [(args.strategy, strategy), ("buy-and-hold", benchmark)]:
        print(f"{name:<15} {metrics['return']:>10.2%} "
              f"{metrics['max_drawdown']:>10.2%} {metrics['changes']:>9}")


if __name__ == "__main__":
    main()
