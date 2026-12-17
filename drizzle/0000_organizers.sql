CREATE TABLE IF NOT EXISTS organizers (
  owner TEXT PRIMARY KEY NOT NULL,
  club TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS elections (
  id TEXT PRIMARY KEY NOT NULL,
  owner TEXT NOT NULL REFERENCES organizers(owner),
  revision INTEGER NOT NULL DEFAULT 0,
  contents TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS elections_by_owner ON elections(owner);
