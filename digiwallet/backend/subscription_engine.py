from collections import Counter


def detect_subscriptions_fallback(transactions: list) -> list:
    """
    Fallback subscription detection using frequency analysis.
    Groups by (merchant, amount) and returns those with count >= 2.
    """
    counter = Counter()
    for txn in transactions:
        merchant = txn.get("merchant", "Unknown")
        amount = txn.get("amount", 0)
        key = (merchant, amount)
        counter[key] += 1

    subscriptions = []
    for (merchant, amount), count in counter.items():
        if count >= 2:
            subscriptions.append({
                "merchant": merchant,
                "amount": amount,
                "frequency": count,
                "reason": f"Found {count} identical charges of ${amount} from {merchant}"
            })

    return subscriptions
