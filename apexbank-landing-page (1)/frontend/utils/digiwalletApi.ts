// DigiWallet backend API – set VITE_DIGIWALLET_API_URL in .env (e.g. http://localhost:8000)
const API_BASE =
  (import.meta as unknown as { env?: { VITE_DIGIWALLET_API_URL?: string } })
    .env?.VITE_DIGIWALLET_API_URL || "http://localhost:8000";

export interface BucketBalances {
  tax_balance: number;
  emergency_balance: number;
  investment_balance: number;
  spend_balance: number;
}

export interface IncomeResponse {
  updated_buckets: BucketBalances;
  split_breakdown: {
    tax: number;
    emergency: number;
    investment: number;
    spend: number;
  };
  monthly_income: number;
  ai_bucket_advice: string;
}

export interface TransactionResponse {
  risk_score: number;
  ai_explanation: string;
  ai_recommendation: "PROCEED" | "CAUTION" | "BLOCK";
  should_block: boolean;
  transaction: {
    amount: number;
    category: string;
    merchant: string;
    timestamp: string;
  };
}

export interface Subscription {
  merchant: string;
  amount: number;
  reason: string;
}

export interface SubscriptionResponse {
  subscriptions: Subscription[];
  source: string;
}

export interface HealthScoreResponse {
  health_score: number;
  breakdown: {
    high_risk_transactions: number;
    subscription_count: number;
    savings_ratio: number;
  };
  ai_advice: string;
}

export interface UserProfile {
  user_id: string;
  monthly_income: number;
  tax_balance: number;
  emergency_balance: number;
  investment_balance: number;
  spend_balance: number;
  total_income_added: number;
}

async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(
      typeof (err as { detail?: string }).detail === "string"
        ? (err as { detail: string }).detail
        : `HTTP ${res.status}`
    );
  }
  return res.json() as Promise<T>;
}

export async function getDigiWalletUser(
  userId: string
): Promise<UserProfile> {
  return apiFetch<UserProfile>(`/user/${userId}`);
}

export async function addDigiWalletIncome(
  userId: string,
  amount: number
): Promise<IncomeResponse> {
  return apiFetch<IncomeResponse>(`/add-income/${userId}`, {
    method: "POST",
    body: JSON.stringify({ amount }),
  });
}

export async function addDigiWalletTransaction(
  userId: string,
  amount: number,
  category: string = "general",
  merchant: string = "Unknown"
): Promise<TransactionResponse> {
  return apiFetch<TransactionResponse>(`/add-transaction/${userId}`, {
    method: "POST",
    body: JSON.stringify({ amount, category, merchant }),
  });
}

export async function getDigiWalletSubscriptions(
  userId: string
): Promise<SubscriptionResponse> {
  return apiFetch<SubscriptionResponse>(`/subscriptions/${userId}`);
}

export async function getDigiWalletHealthScore(
  userId: string
): Promise<HealthScoreResponse> {
  return apiFetch<HealthScoreResponse>(`/health-score/${userId}`);
}
