ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS payment_method TEXT NOT NULL DEFAULT 'cod'
  CHECK (payment_method IN ('cod', 'qr'));
