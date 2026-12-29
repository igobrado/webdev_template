import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "services_locales" ADD COLUMN "page_title" varchar;
  ALTER TABLE "services_locales" ADD COLUMN "more" varchar;
  ALTER TABLE "services_locales" ADD COLUMN "slug" varchar;
  ALTER TABLE "_services_v_locales" ADD COLUMN "version_page_title" varchar;
  ALTER TABLE "_services_v_locales" ADD COLUMN "version_more" varchar;
  ALTER TABLE "_services_v_locales" ADD COLUMN "version_slug" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "business_street" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "business_postal_code" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "business_city" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "business_areas" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "business_profile_url" varchar;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_business_street" varchar;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_business_postal_code" varchar;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_business_city" varchar;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_business_areas" varchar;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_business_profile_url" varchar;
  CREATE INDEX "services_slug_idx" ON "services_locales" USING btree ("slug","_locale");
  CREATE INDEX "_services_v_version_version_slug_idx" ON "_services_v_locales" USING btree ("version_slug","_locale");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "services_slug_idx";
  DROP INDEX "_services_v_version_version_slug_idx";
  ALTER TABLE "services_locales" DROP COLUMN "page_title";
  ALTER TABLE "services_locales" DROP COLUMN "more";
  ALTER TABLE "services_locales" DROP COLUMN "slug";
  ALTER TABLE "_services_v_locales" DROP COLUMN "version_page_title";
  ALTER TABLE "_services_v_locales" DROP COLUMN "version_more";
  ALTER TABLE "_services_v_locales" DROP COLUMN "version_slug";
  ALTER TABLE "site_settings" DROP COLUMN "business_street";
  ALTER TABLE "site_settings" DROP COLUMN "business_postal_code";
  ALTER TABLE "site_settings" DROP COLUMN "business_city";
  ALTER TABLE "site_settings" DROP COLUMN "business_areas";
  ALTER TABLE "site_settings" DROP COLUMN "business_profile_url";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_business_street";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_business_postal_code";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_business_city";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_business_areas";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_business_profile_url";`)
}
