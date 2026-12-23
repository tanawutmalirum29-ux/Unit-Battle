-- Initial schema for the SQLite-backed GameStore. New databases only.
-- Keep in sync with the PostgreSQL schema in schema.sql.

CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY NOT NULL DEFAULT (
    lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)), 2) ||
      '-' || substr('89ab', 1 + (random() & 3), 1) || substr(hex(randomblob(2)), 2) || '-' || hex(randomblob(6)))
  ),
  username TEXT UNIQUE NOT NULL,
  team_id TEXT,
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  pin_hash TEXT,
  session_token TEXT,
  session_expires_at TEXT,
  google_id TEXT UNIQUE,
  public_id TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'active',
  status_reason TEXT,
  status_changed_at TEXT,
  suspended_until TEXT,
  equipped_badges TEXT NOT NULL DEFAULT '[]',
  avatar_icon TEXT NOT NULL DEFAULT 'shield',
  equipped_frame TEXT,
  owned_frames TEXT NOT NULL DEFAULT '[]',
  is_guest INTEGER NOT NULL DEFAULT false,
  is_admin INTEGER NOT NULL DEFAULT false,
  last_seen_at TEXT,
  pvp_best_rating_lifetime INTEGER NOT NULL DEFAULT 0,
  CHECK (status IN ('active', 'suspended', 'banned'))
);

CREATE TABLE IF NOT EXISTS teams (
  id TEXT PRIMARY KEY NOT NULL DEFAULT (
    lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)), 2) ||
      '-' || substr('89ab', 1 + (random() & 3), 1) || substr(hex(randomblob(2)), 2) || '-' || hex(randomblob(6)))
  ),
  name TEXT UNIQUE NOT NULL,
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS normal_progress (
  player_id TEXT PRIMARY KEY NOT NULL REFERENCES players(id),
  max_stage INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS runs (
  id TEXT PRIMARY KEY NOT NULL DEFAULT (
    lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)), 2) ||
      '-' || substr('89ab', 1 + (random() & 3), 1) || substr(hex(randomblob(2)), 2) || '-' || hex(randomblob(6)))
  ),
  player_id TEXT NOT NULL REFERENCES players(id),
  mode TEXT NOT NULL CHECK (mode IN ('normal', 'inf', 'boss', 'realtime')),
  token TEXT NOT NULL,
  started_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  finished_at TEXT,
  max_stage INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','finished','flagged','expired')),
  flag_reason TEXT,
  boss_id TEXT,
  start_stage INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS run_stage_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id TEXT NOT NULL REFERENCES runs(id),
  stage INTEGER NOT NULL,
  server_time TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  client_elapsed_ms INTEGER,
  UNIQUE(run_id, stage)
);

CREATE TABLE IF NOT EXISTS leaderboard_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id TEXT NOT NULL REFERENCES runs(id),
  player_id TEXT NOT NULL REFERENCES players(id),
  team_id TEXT,
  mode TEXT NOT NULL,
  max_stage INTEGER NOT NULL,
  time_ms INTEGER NOT NULL,
  score INTEGER NOT NULL,
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_leaderboard_mode_stage ON leaderboard_entries (mode, max_stage DESC, time_ms ASC);
CREATE INDEX IF NOT EXISTS idx_runs_player ON runs (player_id);

CREATE TABLE IF NOT EXISTS player_economy (
  player_id TEXT PRIMARY KEY NOT NULL REFERENCES players(id),
  money INTEGER NOT NULL DEFAULT 400,
  bag TEXT NOT NULL DEFAULT '{}',
  deck TEXT NOT NULL DEFAULT '[]',
  last_normal_claim_at TEXT,
  updated_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  equip_bag TEXT NOT NULL DEFAULT '[]',
  equip_blacklist TEXT NOT NULL DEFAULT '[]',
  gacha_blacklist TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS reward_claims (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id TEXT NOT NULL REFERENCES players(id),
  run_id TEXT REFERENCES runs(id),
  mode TEXT NOT NULL,
  stage INTEGER NOT NULL,
  money_awarded INTEGER NOT NULL DEFAULT 0,
  items_awarded TEXT,
  claimed_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE (run_id, stage)
);

CREATE TABLE IF NOT EXISTS shop_cycles (
  cycle INTEGER PRIMARY KEY,
  cards TEXT NOT NULL,
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS shop_purchases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id TEXT NOT NULL REFERENCES players(id),
  cycle INTEGER NOT NULL,
  slot_index INTEGER NOT NULL,
  price_paid INTEGER NOT NULL,
  purchased_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  paid_with TEXT NOT NULL DEFAULT 'money',
  shard_key TEXT,
  shard_qty INTEGER NOT NULL DEFAULT 0,
  UNIQUE (player_id, cycle, slot_index),
  CHECK (paid_with IN ('money', 'shard'))
);

CREATE TABLE IF NOT EXISTS mailbox (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id TEXT NOT NULL REFERENCES players(id),
  subject TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  reward_money INTEGER NOT NULL DEFAULT 0 CHECK (reward_money >= 0),
  reward_bag_key TEXT,
  reward_bag_qty INTEGER NOT NULL DEFAULT 0 CHECK (reward_bag_qty >= 0),
  sent_by TEXT NOT NULL DEFAULT 'admin',
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  read_at TEXT,
  claimed_at TEXT,
  reward_card TEXT,
  reward_equip TEXT
);
CREATE INDEX IF NOT EXISTS idx_mailbox_player ON mailbox (player_id, created_at DESC);

CREATE TABLE IF NOT EXISTS inf_progress (
  player_id TEXT PRIMARY KEY NOT NULL REFERENCES players(id),
  max_stage INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS pvp_seasons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  season_number INTEGER NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'active', 'ended')),
  duration_days INTEGER NOT NULL DEFAULT 30,
  starts_at TEXT,
  ends_at TEXT,
  ended_at TEXT,
  rewards_distributed_at TEXT,
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS pvp_ratings (
  season_id INTEGER NOT NULL REFERENCES pvp_seasons(id),
  player_id TEXT NOT NULL REFERENCES players(id),
  rating INTEGER NOT NULL DEFAULT 1000,
  wins INTEGER NOT NULL DEFAULT 0,
  losses INTEGER NOT NULL DEFAULT 0,
  win_streak INTEGER NOT NULL DEFAULT 0,
  best_streak INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (season_id, player_id)
);
CREATE INDEX IF NOT EXISTS idx_pvp_ratings_season_rating ON pvp_ratings (season_id, rating DESC);

CREATE TABLE IF NOT EXISTS pvp_defense (
  player_id TEXT PRIMARY KEY NOT NULL REFERENCES players(id),
  card_ids TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS pvp_daily (
  player_id TEXT NOT NULL REFERENCES players(id),
  day TEXT NOT NULL DEFAULT CURRENT_DATE,
  attacks_used INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (player_id, day)
);

CREATE TABLE IF NOT EXISTS pvp_battles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  season_id INTEGER NOT NULL REFERENCES pvp_seasons(id),
  attacker_id TEXT NOT NULL REFERENCES players(id),
  defender_id TEXT NOT NULL REFERENCES players(id),
  win INTEGER NOT NULL,
  attacker_rating_before INTEGER NOT NULL,
  attacker_rating_after INTEGER NOT NULL,
  defender_rating_before INTEGER NOT NULL,
  defender_rating_after INTEGER NOT NULL,
  log TEXT NOT NULL,
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_pvp_battles_attacker ON pvp_battles (attacker_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pvp_battles_defender ON pvp_battles (defender_id, created_at DESC);

CREATE TABLE IF NOT EXISTS pvp_season_history (
  season_id INTEGER NOT NULL REFERENCES pvp_seasons(id),
  player_id TEXT NOT NULL REFERENCES players(id),
  final_rank INTEGER NOT NULL,
  final_rating INTEGER NOT NULL,
  tier_key TEXT NOT NULL,
  wins INTEGER NOT NULL DEFAULT 0,
  losses INTEGER NOT NULL DEFAULT 0,
  reward_mail_id INTEGER REFERENCES mailbox(id) ON DELETE SET NULL,
  acknowledged_at TEXT,
  PRIMARY KEY (season_id, player_id)
);

CREATE TABLE IF NOT EXISTS admin_reclaims (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id TEXT NOT NULL REFERENCES players(id),
  kind TEXT NOT NULL CHECK (kind IN ('money', 'bag', 'card', 'equip')),
  label TEXT NOT NULL,
  qty_requested NUMERIC NOT NULL DEFAULT 1,
  qty_taken NUMERIC NOT NULL DEFAULT 0,
  went_negative INTEGER NOT NULL DEFAULT false,
  converted_to_money INTEGER NOT NULL DEFAULT false,
  money_deducted INTEGER NOT NULL DEFAULT 0,
  note TEXT,
  mail_id INTEGER REFERENCES mailbox(id) ON DELETE SET NULL,
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_admin_reclaims_player ON admin_reclaims (player_id, created_at DESC);

CREATE TABLE IF NOT EXISTS friendships (
  player_id TEXT NOT NULL REFERENCES players(id),
  friend_id TEXT NOT NULL REFERENCES players(id),
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (player_id, friend_id),
  CHECK (player_id != friend_id)
);
CREATE INDEX IF NOT EXISTS idx_friendships_player ON friendships (player_id, created_at DESC);

CREATE TABLE IF NOT EXISTS friend_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sender_id TEXT NOT NULL REFERENCES players(id),
  receiver_id TEXT NOT NULL REFERENCES players(id),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  responded_at TEXT,
  CHECK (sender_id != receiver_id)
);
CREATE INDEX IF NOT EXISTS idx_friend_requests_receiver ON friend_requests (receiver_id, status);
CREATE INDEX IF NOT EXISTS idx_friend_requests_sender ON friend_requests (sender_id, status);
CREATE UNIQUE INDEX IF NOT EXISTS uniq_pending_friend_request ON friend_requests (sender_id, receiver_id) WHERE status = 'pending';

CREATE TABLE IF NOT EXISTS player_reports (
  id TEXT PRIMARY KEY NOT NULL DEFAULT (
    lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)), 2) ||
      '-' || substr('89ab', 1 + (random() & 3), 1) || substr(hex(randomblob(2)), 2) || '-' || hex(randomblob(6)))
  ),
  reporter_id TEXT NOT NULL REFERENCES players(id),
  target_id TEXT NOT NULL REFERENCES players(id),
  reason TEXT NOT NULL,
  details TEXT,
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  resolved_at TEXT,
  resolved_note TEXT,
  CHECK (reporter_id != target_id)
);
CREATE INDEX IF NOT EXISTS idx_player_reports_target ON player_reports (target_id, resolved_at);
CREATE INDEX IF NOT EXISTS idx_player_reports_reporter_target ON player_reports (reporter_id, target_id, created_at DESC);

CREATE TABLE IF NOT EXISTS player_helpers (
  player_id TEXT PRIMARY KEY NOT NULL REFERENCES players(id),
  card_id TEXT NOT NULL,
  updated_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS helper_loans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  borrower_id TEXT NOT NULL REFERENCES players(id),
  lender_id TEXT NOT NULL REFERENCES players(id),
  borrowed_card_id TEXT NOT NULL,
  card_name TEXT NOT NULL,
  granted_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  expires_at TEXT NOT NULL,
  removed_at TEXT,
  CHECK (borrower_id != lender_id)
);
CREATE INDEX IF NOT EXISTS idx_helper_loans_pair ON helper_loans (borrower_id, lender_id, granted_at DESC);
CREATE INDEX IF NOT EXISTS idx_helper_loans_borrower_active ON helper_loans (borrower_id) WHERE removed_at IS NULL;

CREATE TABLE IF NOT EXISTS guilds (
  id TEXT PRIMARY KEY NOT NULL DEFAULT (
    lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)), 2) ||
      '-' || substr('89ab', 1 + (random() & 3), 1) || substr(hex(randomblob(2)), 2) || '-' || hex(randomblob(6)))
  ),
  name TEXT UNIQUE NOT NULL,
  tag TEXT UNIQUE NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  emblem TEXT NOT NULL DEFAULT 'shield',
  leader_id TEXT NOT NULL REFERENCES players(id),
  join_mode TEXT NOT NULL DEFAULT 'apply' CHECK (join_mode IN ('open', 'apply', 'invite')),
  max_members INTEGER NOT NULL DEFAULT 20,
  treasury_money INTEGER NOT NULL DEFAULT 0 CHECK (treasury_money >= 0),
  total_contribution INTEGER NOT NULL DEFAULT 0,
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  exp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  extra_capacity_purchased INTEGER NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS idx_guilds_ranking ON guilds (total_contribution DESC);

CREATE TABLE IF NOT EXISTS guild_members (
  player_id TEXT PRIMARY KEY NOT NULL REFERENCES players(id),
  guild_id TEXT NOT NULL REFERENCES guilds(id),
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('leader', 'officer', 'member')),
  contribution_lifetime INTEGER NOT NULL DEFAULT 0 CHECK (contribution_lifetime >= 0),
  contribution_balance INTEGER NOT NULL DEFAULT 0 CHECK (contribution_balance >= 0),
  boss_damage_cycle INTEGER NOT NULL DEFAULT 0 CHECK (boss_damage_cycle >= 0),
  boss_damage_lifetime INTEGER NOT NULL DEFAULT 0 CHECK (boss_damage_lifetime >= 0),
  joined_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  rank_id TEXT REFERENCES guild_ranks(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_guild_members_guild ON guild_members (guild_id, contribution_lifetime DESC);

CREATE TABLE IF NOT EXISTS guild_ranks (
  id TEXT PRIMARY KEY NOT NULL DEFAULT (
    lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)), 2) ||
      '-' || substr('89ab', 1 + (random() & 3), 1) || substr(hex(randomblob(2)), 2) || '-' || hex(randomblob(6)))
  ),
  guild_id TEXT NOT NULL REFERENCES guilds(id),
  name TEXT NOT NULL,
  permissions TEXT NOT NULL DEFAULT '{}',
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  rank_points INTEGER NOT NULL DEFAULT 0,
  UNIQUE (guild_id, name)
);
CREATE INDEX IF NOT EXISTS idx_guild_ranks_guild ON guild_ranks (guild_id);

CREATE TABLE IF NOT EXISTS guild_join_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL REFERENCES guilds(id),
  player_id TEXT NOT NULL REFERENCES players(id),
  message TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'cancelled')),
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  responded_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_guild_join_requests_guild ON guild_join_requests (guild_id, status);
CREATE UNIQUE INDEX IF NOT EXISTS uniq_pending_guild_join_request ON guild_join_requests (guild_id, player_id) WHERE status = 'pending';

CREATE TABLE IF NOT EXISTS guild_invites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL REFERENCES guilds(id),
  inviter_id TEXT NOT NULL REFERENCES players(id),
  invitee_id TEXT NOT NULL REFERENCES players(id),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'cancelled')),
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  responded_at TEXT,
  CHECK (inviter_id != invitee_id)
);
CREATE INDEX IF NOT EXISTS idx_guild_invites_invitee ON guild_invites (invitee_id, status);
CREATE UNIQUE INDEX IF NOT EXISTS uniq_pending_guild_invite ON guild_invites (guild_id, invitee_id) WHERE status = 'pending';

CREATE TABLE IF NOT EXISTS guild_chat_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL REFERENCES guilds(id),
  player_id TEXT NOT NULL REFERENCES players(id),
  username TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_guild_chat_guild ON guild_chat_messages (guild_id, created_at DESC);

CREATE TABLE IF NOT EXISTS guild_donations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL REFERENCES guilds(id),
  player_id TEXT NOT NULL REFERENCES players(id),
  amount INTEGER NOT NULL CHECK (amount > 0),
  contribution_awarded INTEGER NOT NULL,
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  guild_exp_awarded INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_guild_donations_player_recent ON guild_donations (player_id, created_at DESC);

CREATE TABLE IF NOT EXISTS guild_shop_purchases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL REFERENCES guilds(id),
  player_id TEXT NOT NULL REFERENCES players(id),
  cycle INTEGER NOT NULL,
  item_key TEXT NOT NULL,
  cost INTEGER NOT NULL,
  purchased_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_guild_shop_purchases_player_cycle ON guild_shop_purchases (player_id, cycle, item_key);

CREATE TABLE IF NOT EXISTS guild_boss_state (
  guild_id TEXT PRIMARY KEY NOT NULL REFERENCES guilds(id),
  cycle INTEGER NOT NULL,
  max_hp INTEGER NOT NULL,
  current_hp INTEGER NOT NULL,
  defeated_at TEXT,
  rewards_sent INTEGER NOT NULL DEFAULT false,
  updated_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS guild_boss_attacks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL REFERENCES guilds(id),
  player_id TEXT NOT NULL REFERENCES players(id),
  cycle INTEGER NOT NULL,
  damage INTEGER NOT NULL,
  attacked_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_guild_boss_attacks_player_recent ON guild_boss_attacks (player_id, attacked_at DESC);

CREATE TABLE IF NOT EXISTS battle_sessions (
  id TEXT PRIMARY KEY NOT NULL DEFAULT (
    lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)), 2) ||
      '-' || substr('89ab', 1 + (random() & 3), 1) || substr(hex(randomblob(2)), 2) || '-' || hex(randomblob(6)))
  ),
  player_id TEXT NOT NULL REFERENCES players(id),
  mode TEXT NOT NULL CHECK (mode IN ('normal', 'boss', 'inf', 'guildboss')),
  ref_key TEXT NOT NULL,
  run_id TEXT REFERENCES runs(id),
  round INTEGER NOT NULL DEFAULT 0,
  state TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'won', 'lost', 'forfeited')),
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_battle_sessions_player ON battle_sessions (player_id, status);

CREATE TABLE IF NOT EXISTS daily_login_state (
  player_id TEXT PRIMARY KEY NOT NULL REFERENCES players(id),
  streak INTEGER NOT NULL DEFAULT 0,
  last_claim_day INTEGER,
  total_claims INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS daily_mission_progress (
  player_id TEXT NOT NULL REFERENCES players(id),
  day_index INTEGER NOT NULL,
  mission_key TEXT NOT NULL,
  progress INTEGER NOT NULL DEFAULT 0,
  claimed_at TEXT,
  PRIMARY KEY (player_id, day_index, mission_key)
);
CREATE INDEX IF NOT EXISTS idx_daily_mission_progress_player_day ON daily_mission_progress (player_id, day_index);

CREATE TABLE IF NOT EXISTS cycle_mission_progress (
  player_id TEXT NOT NULL REFERENCES players(id),
  scope TEXT NOT NULL CHECK (scope IN ('weekly', 'monthly')),
  cycle_index INTEGER NOT NULL,
  mission_key TEXT NOT NULL,
  progress INTEGER NOT NULL DEFAULT 0,
  claimed_at TEXT,
  PRIMARY KEY (player_id, scope, cycle_index, mission_key)
);
CREATE INDEX IF NOT EXISTS idx_cycle_mission_progress_player_scope_cycle ON cycle_mission_progress (player_id, scope, cycle_index);

CREATE TABLE IF NOT EXISTS player_playtime (
  player_id TEXT PRIMARY KEY NOT NULL REFERENCES players(id),
  total_online_seconds INTEGER NOT NULL DEFAULT 0,
  last_heartbeat_at TEXT,
  updated_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  token_digest TEXT PRIMARY KEY NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS admin_sessions_expires ON admin_sessions (expires_at);

CREATE TABLE IF NOT EXISTS login_limits (
  bucket TEXT PRIMARY KEY NOT NULL,
  attempts INTEGER NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS login_limits_expires ON login_limits (expires_at);
CREATE INDEX IF NOT EXISTS idx_players_session ON players (session_token);
