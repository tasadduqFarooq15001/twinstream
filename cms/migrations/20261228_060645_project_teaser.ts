import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects" ADD COLUMN "teaser_id" integer;
  ALTER TABLE "_projects_v" ADD COLUMN "version_teaser_id" integer;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_teaser_id_media_id_fk" FOREIGN KEY ("teaser_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_teaser_id_media_id_fk" FOREIGN KEY ("version_teaser_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "projects_teaser_idx" ON "projects" USING btree ("teaser_id");
  CREATE INDEX "_projects_v_version_version_teaser_idx" ON "_projects_v" USING btree ("version_teaser_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects" DROP CONSTRAINT "projects_teaser_id_media_id_fk";
  
  ALTER TABLE "_projects_v" DROP CONSTRAINT "_projects_v_version_teaser_id_media_id_fk";
  
  DROP INDEX "projects_teaser_idx";
  DROP INDEX "_projects_v_version_version_teaser_idx";
  ALTER TABLE "projects" DROP COLUMN "teaser_id";
  ALTER TABLE "_projects_v" DROP COLUMN "version_teaser_id";`)
}
