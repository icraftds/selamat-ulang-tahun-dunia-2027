CREATE INDEX "wishes_created_at_id_idx" ON "wishes" USING btree ("created_at" DESC NULLS LAST,"id" DESC NULLS LAST);
