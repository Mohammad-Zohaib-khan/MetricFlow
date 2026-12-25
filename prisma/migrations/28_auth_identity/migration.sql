ALTER TABLE "user"
ADD COLUMN "email" VARCHAR(255),
ADD COLUMN "email_verified_at" TIMESTAMPTZ(6),
ADD COLUMN "google_sub" VARCHAR(255);

CREATE UNIQUE INDEX "user_email_key" ON "user"("email");
CREATE UNIQUE INDEX "user_google_sub_key" ON "user"("google_sub");

CREATE TABLE "auth_token" (
  "auth_token_id" UUID NOT NULL,
  "user_id" UUID,
  "email" VARCHAR(255),
  "token_hash" VARCHAR(128) NOT NULL,
  "type" VARCHAR(32) NOT NULL,
  "expires_at" TIMESTAMPTZ(6) NOT NULL,
  "used_at" TIMESTAMPTZ(6),
  "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "auth_token_pkey" PRIMARY KEY ("auth_token_id")
);

CREATE UNIQUE INDEX "auth_token_token_hash_key" ON "auth_token"("token_hash");
CREATE INDEX "auth_token_user_id_idx" ON "auth_token"("user_id");
CREATE INDEX "auth_token_email_idx" ON "auth_token"("email");
CREATE INDEX "auth_token_type_idx" ON "auth_token"("type");
