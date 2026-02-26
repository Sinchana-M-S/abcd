def calculate_base_risk(
    monthly_income: float,
    spend_balance: float,
    amount: float,
    category: str,
    hour: int
) -> int:
    """
    Calculate base risk score from rules.
    
    Rules:
    - Spending > 70% income → +40
    - Category 'shopping' → +20
    - Late night (23–03) → +20
    - Spend_balance insufficient → +30
    """
    score = 0

    # Spending > 70% of income
    if monthly_income > 0 and amount > (monthly_income * 0.7):
        score += 40

    # Shopping category
    if category.lower() in ("shopping", "luxury", "entertainment"):
        score += 20

    # Late night (23:00 - 03:00)
    if hour >= 23 or hour <= 3:
        score += 20

    # Insufficient spend balance
    if amount > spend_balance:
        score += 30

    return min(score, 100)
