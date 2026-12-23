-- No PINs, game session tokens, card numbers, balances or game progress.
CREATE TABLE IF NOT EXISTS deletion_requests (
  public_id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  submitted_at INTEGER NOT NULL
);
