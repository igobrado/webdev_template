import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_subjects_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__subjects_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__subjects_v_published_locale" AS ENUM('hr', 'en');
  CREATE TABLE "_subjects_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__subjects_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__subjects_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_subjects_v_locales" (
  	"version_label" varchar,
  	"version_word" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "services" ADD COLUMN "removed" boolean DEFAULT false;
  ALTER TABLE "_services_v" ADD COLUMN "version_removed" boolean DEFAULT false;
  ALTER TABLE "subjects" ADD COLUMN "_status" "enum_subjects_status" DEFAULT 'draft';
  ALTER TABLE "testimonials" ADD COLUMN "removed" boolean DEFAULT false;
  ALTER TABLE "_testimonials_v" ADD COLUMN "version_removed" boolean DEFAULT false;
  ALTER TABLE "stories" ADD COLUMN "removed" boolean DEFAULT false;
  ALTER TABLE "_stories_v" ADD COLUMN "version_removed" boolean DEFAULT false;
  ALTER TABLE "_subjects_v" ADD CONSTRAINT "_subjects_v_parent_id_subjects_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."subjects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_subjects_v_locales" ADD CONSTRAINT "_subjects_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_subjects_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "_subjects_v_parent_idx" ON "_subjects_v" USING btree ("parent_id");
  CREATE INDEX "_subjects_v_version_version__order_idx" ON "_subjects_v" USING btree ("version__order");
  CREATE INDEX "_subjects_v_version_version_updated_at_idx" ON "_subjects_v" USING btree ("version_updated_at");
  CREATE INDEX "_subjects_v_version_version_created_at_idx" ON "_subjects_v" USING btree ("version_created_at");
  CREATE INDEX "_subjects_v_version_version__status_idx" ON "_subjects_v" USING btree ("version__status");
  CREATE INDEX "_subjects_v_created_at_idx" ON "_subjects_v" USING btree ("created_at");
  CREATE INDEX "_subjects_v_updated_at_idx" ON "_subjects_v" USING btree ("updated_at");
  CREATE INDEX "_subjects_v_snapshot_idx" ON "_subjects_v" USING btree ("snapshot");
  CREATE INDEX "_subjects_v_published_locale_idx" ON "_subjects_v" USING btree ("published_locale");
  CREATE INDEX "_subjects_v_latest_idx" ON "_subjects_v" USING btree ("latest");
  CREATE INDEX "_subjects_v_autosave_idx" ON "_subjects_v" USING btree ("autosave");
  CREATE UNIQUE INDEX "_subjects_v_locales_locale_parent_id_unique" ON "_subjects_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_subjects_v_locales_parent_id_idx" ON "_subjects_v_locales" USING btree ("_parent_id");
  CREATE INDEX "subjects__status_idx" ON "subjects" USING btree ("_status");`)

  // postojeći izbori su već na stranici: bez ovoga bi postali skice i nestali s nje
  await db.execute(sql`
  UPDATE "subjects" SET "_status" = 'published';
  INSERT INTO "_subjects_v" ("parent_id", "version__order", "version_updated_at", "version_created_at", "version__status", "latest")
  SELECT "id", "_order", "updated_at", "created_at", 'published', true FROM "subjects";
  INSERT INTO "_subjects_v_locales" ("version_label", "version_word", "_locale", "_parent_id")
  SELECT l."label", l."word", l."_locale", v."id"
  FROM "subjects_locales" AS l JOIN "_subjects_v" AS v ON v."parent_id" = l."_parent_id";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "_subjects_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_subjects_v_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "_subjects_v" CASCADE;
  DROP TABLE "_subjects_v_locales" CASCADE;
  DROP INDEX "subjects__status_idx";
  ALTER TABLE "services" DROP COLUMN "removed";
  ALTER TABLE "_services_v" DROP COLUMN "version_removed";
  ALTER TABLE "subjects" DROP COLUMN "_status";
  ALTER TABLE "testimonials" DROP COLUMN "removed";
  ALTER TABLE "_testimonials_v" DROP COLUMN "version_removed";
  ALTER TABLE "stories" DROP COLUMN "removed";
  ALTER TABLE "_stories_v" DROP COLUMN "version_removed";
  DROP TYPE "public"."enum_subjects_status";
  DROP TYPE "public"."enum__subjects_v_version_status";
  DROP TYPE "public"."enum__subjects_v_published_locale";`)
}
