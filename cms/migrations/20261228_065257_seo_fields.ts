import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "services_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"q" varchar,
  	"a" varchar
  );
  
  CREATE TABLE "_services_v_version_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"q" varchar,
  	"a" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "settings_profiles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"show" boolean DEFAULT false,
  	"url" varchar,
  	"checked" timestamp(3) with time zone
  );
  
  CREATE TABLE "settings_profiles_locales" (
  	"line" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  ALTER TABLE "leads" ADD COLUMN "channel" varchar;
  ALTER TABLE "services_locales" ADD COLUMN "answer" varchar;
  ALTER TABLE "_services_v_locales" ADD COLUMN "version_answer" varchar;
  ALTER TABLE "posts" ADD COLUMN "author" varchar;
  ALTER TABLE "posts" ADD COLUMN "service_id" integer;
  ALTER TABLE "posts" ADD COLUMN "project_id" integer;
  ALTER TABLE "_posts_v" ADD COLUMN "version_author" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_service_id" integer;
  ALTER TABLE "_posts_v" ADD COLUMN "version_project_id" integer;
  ALTER TABLE "pages_team" ADD COLUMN "link" varchar;
  ALTER TABLE "pages_team_locales" ADD COLUMN "bio" varchar;
  ALTER TABLE "settings" ADD COLUMN "google" varchar;
  ALTER TABLE "settings" ADD COLUMN "bing" varchar;
  ALTER TABLE "services_faqs" ADD CONSTRAINT "services_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_faqs" ADD CONSTRAINT "_services_v_version_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "settings_profiles" ADD CONSTRAINT "settings_profiles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "settings_profiles_locales" ADD CONSTRAINT "settings_profiles_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."settings_profiles"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "services_faqs_order_idx" ON "services_faqs" USING btree ("_order");
  CREATE INDEX "services_faqs_parent_id_idx" ON "services_faqs" USING btree ("_parent_id");
  CREATE INDEX "services_faqs_locale_idx" ON "services_faqs" USING btree ("_locale");
  CREATE INDEX "_services_v_version_faqs_order_idx" ON "_services_v_version_faqs" USING btree ("_order");
  CREATE INDEX "_services_v_version_faqs_parent_id_idx" ON "_services_v_version_faqs" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_faqs_locale_idx" ON "_services_v_version_faqs" USING btree ("_locale");
  CREATE INDEX "settings_profiles_order_idx" ON "settings_profiles" USING btree ("_order");
  CREATE INDEX "settings_profiles_parent_id_idx" ON "settings_profiles" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "settings_profiles_locales_locale_parent_id_unique" ON "settings_profiles_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "settings_profiles_locales_parent_id_idx" ON "settings_profiles_locales" USING btree ("_parent_id");
  ALTER TABLE "posts" ADD CONSTRAINT "posts_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_service_id_services_id_fk" FOREIGN KEY ("version_service_id") REFERENCES "public"."services"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_project_id_projects_id_fk" FOREIGN KEY ("version_project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "posts_service_idx" ON "posts" USING btree ("service_id");
  CREATE INDEX "posts_project_idx" ON "posts" USING btree ("project_id");
  CREATE INDEX "_posts_v_version_version_service_idx" ON "_posts_v" USING btree ("version_service_id");
  CREATE INDEX "_posts_v_version_version_project_idx" ON "_posts_v" USING btree ("version_project_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "services_faqs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_services_v_version_faqs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "settings_profiles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "settings_profiles_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "services_faqs" CASCADE;
  DROP TABLE "_services_v_version_faqs" CASCADE;
  DROP TABLE "settings_profiles" CASCADE;
  DROP TABLE "settings_profiles_locales" CASCADE;
  ALTER TABLE "posts" DROP CONSTRAINT "posts_service_id_services_id_fk";
  
  ALTER TABLE "posts" DROP CONSTRAINT "posts_project_id_projects_id_fk";
  
  ALTER TABLE "_posts_v" DROP CONSTRAINT "_posts_v_version_service_id_services_id_fk";
  
  ALTER TABLE "_posts_v" DROP CONSTRAINT "_posts_v_version_project_id_projects_id_fk";
  
  DROP INDEX "posts_service_idx";
  DROP INDEX "posts_project_idx";
  DROP INDEX "_posts_v_version_version_service_idx";
  DROP INDEX "_posts_v_version_version_project_idx";
  ALTER TABLE "leads" DROP COLUMN "channel";
  ALTER TABLE "services_locales" DROP COLUMN "answer";
  ALTER TABLE "_services_v_locales" DROP COLUMN "version_answer";
  ALTER TABLE "posts" DROP COLUMN "author";
  ALTER TABLE "posts" DROP COLUMN "service_id";
  ALTER TABLE "posts" DROP COLUMN "project_id";
  ALTER TABLE "_posts_v" DROP COLUMN "version_author";
  ALTER TABLE "_posts_v" DROP COLUMN "version_service_id";
  ALTER TABLE "_posts_v" DROP COLUMN "version_project_id";
  ALTER TABLE "pages_team" DROP COLUMN "link";
  ALTER TABLE "pages_team_locales" DROP COLUMN "bio";
  ALTER TABLE "settings" DROP COLUMN "google";
  ALTER TABLE "settings" DROP COLUMN "bing";`)
}
