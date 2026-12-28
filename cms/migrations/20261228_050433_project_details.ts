import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "projects_clips" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"video_id" integer,
  	"poster_id" integer
  );
  
  CREATE TABLE "projects_clips_locales" (
  	"title" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "_projects_v_version_clips" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"video_id" integer,
  	"poster_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_version_clips_locales" (
  	"title" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "projects" ADD COLUMN "made_by_us" boolean DEFAULT false;
  ALTER TABLE "projects" ADD COLUMN "permission" boolean DEFAULT false;
  ALTER TABLE "projects" ADD COLUMN "shown_since" timestamp(3) with time zone;
  ALTER TABLE "projects" ADD COLUMN "seconds" numeric;
  ALTER TABLE "projects_locales" ADD COLUMN "role" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "decisions" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "transcript" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_made_by_us" boolean DEFAULT false;
  ALTER TABLE "_projects_v" ADD COLUMN "version_permission" boolean DEFAULT false;
  ALTER TABLE "_projects_v" ADD COLUMN "version_shown_since" timestamp(3) with time zone;
  ALTER TABLE "_projects_v" ADD COLUMN "version_seconds" numeric;
  ALTER TABLE "_projects_v_locales" ADD COLUMN "version_role" varchar;
  ALTER TABLE "_projects_v_locales" ADD COLUMN "version_decisions" varchar;
  ALTER TABLE "_projects_v_locales" ADD COLUMN "version_transcript" varchar;
  ALTER TABLE "projects_clips" ADD CONSTRAINT "projects_clips_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_clips" ADD CONSTRAINT "projects_clips_poster_id_media_id_fk" FOREIGN KEY ("poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_clips" ADD CONSTRAINT "projects_clips_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_clips_locales" ADD CONSTRAINT "projects_clips_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_clips"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_clips" ADD CONSTRAINT "_projects_v_version_clips_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_version_clips" ADD CONSTRAINT "_projects_v_version_clips_poster_id_media_id_fk" FOREIGN KEY ("poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_version_clips" ADD CONSTRAINT "_projects_v_version_clips_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_clips_locales" ADD CONSTRAINT "_projects_v_version_clips_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_version_clips"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_clips_order_idx" ON "projects_clips" USING btree ("_order");
  CREATE INDEX "projects_clips_parent_id_idx" ON "projects_clips" USING btree ("_parent_id");
  CREATE INDEX "projects_clips_video_idx" ON "projects_clips" USING btree ("video_id");
  CREATE INDEX "projects_clips_poster_idx" ON "projects_clips" USING btree ("poster_id");
  CREATE UNIQUE INDEX "projects_clips_locales_locale_parent_id_unique" ON "projects_clips_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projects_clips_locales_parent_id_idx" ON "projects_clips_locales" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_version_clips_order_idx" ON "_projects_v_version_clips" USING btree ("_order");
  CREATE INDEX "_projects_v_version_clips_parent_id_idx" ON "_projects_v_version_clips" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_version_clips_video_idx" ON "_projects_v_version_clips" USING btree ("video_id");
  CREATE INDEX "_projects_v_version_clips_poster_idx" ON "_projects_v_version_clips" USING btree ("poster_id");
  CREATE UNIQUE INDEX "_projects_v_version_clips_locales_locale_parent_id_unique" ON "_projects_v_version_clips_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_projects_v_version_clips_locales_parent_id_idx" ON "_projects_v_version_clips_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "projects_clips" CASCADE;
  DROP TABLE "projects_clips_locales" CASCADE;
  DROP TABLE "_projects_v_version_clips" CASCADE;
  DROP TABLE "_projects_v_version_clips_locales" CASCADE;
  ALTER TABLE "projects" DROP COLUMN "made_by_us";
  ALTER TABLE "projects" DROP COLUMN "permission";
  ALTER TABLE "projects" DROP COLUMN "shown_since";
  ALTER TABLE "projects" DROP COLUMN "seconds";
  ALTER TABLE "projects_locales" DROP COLUMN "role";
  ALTER TABLE "projects_locales" DROP COLUMN "decisions";
  ALTER TABLE "projects_locales" DROP COLUMN "transcript";
  ALTER TABLE "_projects_v" DROP COLUMN "version_made_by_us";
  ALTER TABLE "_projects_v" DROP COLUMN "version_permission";
  ALTER TABLE "_projects_v" DROP COLUMN "version_shown_since";
  ALTER TABLE "_projects_v" DROP COLUMN "version_seconds";
  ALTER TABLE "_projects_v_locales" DROP COLUMN "version_role";
  ALTER TABLE "_projects_v_locales" DROP COLUMN "version_decisions";
  ALTER TABLE "_projects_v_locales" DROP COLUMN "version_transcript";`)
}
