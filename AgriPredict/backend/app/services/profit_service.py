"""Profit and Cultivation Economics Service for AgriPredict AI.

Computes production volume, revenue, expenses, net profit, ROI %, break-even price,
and what-if sensitivity simulations.
"""

from typing import Dict, Any, Optional


def compute_profit(
    acres: float,
    price_per_quintal: float,
    yield_per_acre: float,
    cost_per_acre: float
) -> Dict[str, Any]:
    """Calculates crop economics with strict validation."""
    if acres <= 0:
        raise ValueError("Acres must be greater than 0.")
    if yield_per_acre <= 0:
        raise ValueError("Yield per acre must be greater than 0.")
    if price_per_quintal < 0:
        raise ValueError("Price per quintal cannot be negative.")
    if cost_per_acre < 0:
        raise ValueError("Cost per acre cannot be negative.")

    production_quintals = round(acres * yield_per_acre, 2)
    revenue = round(production_quintals * price_per_quintal, 2)
    total_expense = round(acres * cost_per_acre, 2)
    net_profit = round(revenue - total_expense, 2)
    roi_pct = round((net_profit / total_expense) * 100.0, 2) if total_expense > 0 else None
    break_even_price = round(total_expense / production_quintals, 2) if production_quintals > 0 else None

    return {
        "acres": acres,
        "price_per_quintal": price_per_quintal,
        "yield_per_acre": yield_per_acre,
        "cost_per_acre": cost_per_acre,
        "production_quintals": production_quintals,
        "revenue": revenue,
        "total_expense": total_expense,
        "net_profit": net_profit,
        "net_profit_per_acre": round(net_profit / acres, 2),
        "roi_pct": roi_pct,
        "break_even_price": break_even_price,
        "currency": "INR",
        "units": {
            "price": "₹/quintal",
            "production": "quintals (100 kg)",
            "expense": "₹",
            "revenue": "₹",
            "profit": "₹"
        }
    }


def compute_what_if_scenario(
    acres: float,
    base_price: float,
    base_yield: float,
    base_cost: float,
    price_change_pct: float = 0.0,
    yield_change_pct: float = 0.0,
    cost_change_pct: float = 0.0,
    weather_scenario: Optional[str] = "Normal"
) -> Dict[str, Any]:
    """Calculates sensitivity analysis against baseline assumptions."""
    baseline = compute_profit(acres, base_price, base_yield, base_cost)

    # Weather scenario multipliers
    weather_yield_mult = 1.0
    weather_cost_mult = 1.0
    if weather_scenario == "Drought":
        weather_yield_mult = 0.80
        weather_cost_mult = 1.10
    elif weather_scenario == "Excess Rainfall":
        weather_yield_mult = 0.88
        weather_cost_mult = 1.15
    elif weather_scenario == "Ideal Conditions":
        weather_yield_mult = 1.12
        weather_cost_mult = 0.95

    adj_price = max(0.0, round(base_price * (1.0 + price_change_pct / 100.0), 2))
    adj_yield = max(0.1, round(base_yield * (1.0 + yield_change_pct / 100.0) * weather_yield_mult, 2))
    adj_cost = max(0.0, round(base_cost * (1.0 + cost_change_pct / 100.0) * weather_cost_mult, 2))

    adjusted = compute_profit(acres, adj_price, adj_yield, adj_cost)

    profit_diff = round(adjusted["net_profit"] - baseline["net_profit"], 2)
    roi_diff = round((adjusted["roi_pct"] or 0) - (baseline["roi_pct"] or 0), 2)

    return {
        "baseline": baseline,
        "adjusted": adjusted,
        "deltas": {
            "profit_difference": profit_diff,
            "roi_difference_pct": roi_diff,
            "price_change_pct": price_change_pct,
            "yield_change_pct": yield_change_pct,
            "cost_change_pct": cost_change_pct,
            "weather_scenario": weather_scenario
        },
        "assumptions": (
            f"Scenario modeled with {price_change_pct:+.1f}% price shift, "
            f"{yield_change_pct:+.1f}% yield shift, {cost_change_pct:+.1f}% cost shift, "
            f"and '{weather_scenario}' conditions."
        )
    }
