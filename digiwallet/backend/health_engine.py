def calculate_health_score(
    high_risk_count: int,
    subscription_count: int,
    savings_ratio: float
) -> int:
    """
    Calculate financial health score (0-100).
    
    Formula:
    100 - (high_risk_transactions * 5) - (subscription_count * 3) + (savings_ratio * 20)
    Clamped between 0 and 100.
    """
    score = 100 - (high_risk_count * 5) - (subscription_count * 3) + (savings_ratio * 20)
    return max(0, min(100, int(score)))
