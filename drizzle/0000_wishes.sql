CREATE TABLE "wishes" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "sender" text NOT NULL,
  "recipient" text NOT NULL,
  "message" text NOT NULL,
  "goals" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
