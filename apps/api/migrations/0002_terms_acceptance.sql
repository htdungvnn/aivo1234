-- Versioned Terms acceptance evidence recorded after successful authentication.
CREATE TABLE IF NOT EXISTS "termsAcceptance" (
  "userId" TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  "termsVersion" TEXT NOT NULL,
  "acceptedAt" DATE NOT NULL,
  "evidence" TEXT NOT NULL,
  PRIMARY KEY ("userId", "termsVersion")
);
