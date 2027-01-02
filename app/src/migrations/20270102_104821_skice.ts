import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_services_drawing" AS ENUM('parcel', 'subdivision', 'boundary', 'areas', 'unregistered', 'extension', 'sale', 'flats', 'floorplan', 'topography', 'setout', 'utilities', 'asbuilt');
  CREATE TYPE "public"."enum__services_v_version_drawing" AS ENUM('parcel', 'subdivision', 'boundary', 'areas', 'unregistered', 'extension', 'sale', 'flats', 'floorplan', 'topography', 'setout', 'utilities', 'asbuilt');
  ALTER TABLE "services" ADD COLUMN "drawing" "enum_services_drawing" DEFAULT 'parcel';
  ALTER TABLE "_services_v" ADD COLUMN "version_drawing" "enum__services_v_version_drawing" DEFAULT 'parcel';
  ALTER TABLE "home_locales" ADD COLUMN "hero_drawing_note" varchar;
  ALTER TABLE "_home_v_locales" ADD COLUMN "version_hero_drawing_note" varchar;`)

  // postojeće usluge prepoznaju se po početnom nazivu; preimenovane dobivaju samu česticu i vlasnik bira skicu
  await db.execute(sql`
  UPDATE "services" AS d SET "drawing" = m.drawing::"enum_services_drawing"
  FROM "services_locales" AS l, (VALUES
    ('Parcelacijski elaborat', 'subdivision'),
    ('Pokazivanje međe', 'boundary'),
    ('Usklađenje katastra i zemljišne knjige', 'areas'),
    ('Elaborat za evidentiranje zgrade', 'unregistered'),
    ('Elaborat za promjenu na zgradi', 'extension'),
    ('Provjera prije prodaje', 'sale'),
    ('Plan posebnih dijelova za etažiranje', 'flats'),
    ('Snimka postojećeg stanja', 'floorplan'),
    ('Geodetska podloga za projektiranje', 'topography'),
    ('Iskolčenje građevine', 'setout'),
    ('Snimanje vodova', 'utilities'),
    ('Geodetska snimka izvedenog stanja', 'asbuilt')
  ) AS m(title, drawing)
  WHERE l."_parent_id" = d."id" AND l."_locale" = 'hr' AND l."title" = m.title;
  UPDATE "_services_v" AS d SET "version_drawing" = m.drawing::"enum__services_v_version_drawing"
  FROM "_services_v_locales" AS l, (VALUES
    ('Parcelacijski elaborat', 'subdivision'),
    ('Pokazivanje međe', 'boundary'),
    ('Usklađenje katastra i zemljišne knjige', 'areas'),
    ('Elaborat za evidentiranje zgrade', 'unregistered'),
    ('Elaborat za promjenu na zgradi', 'extension'),
    ('Provjera prije prodaje', 'sale'),
    ('Plan posebnih dijelova za etažiranje', 'flats'),
    ('Snimka postojećeg stanja', 'floorplan'),
    ('Geodetska podloga za projektiranje', 'topography'),
    ('Iskolčenje građevine', 'setout'),
    ('Snimanje vodova', 'utilities'),
    ('Geodetska snimka izvedenog stanja', 'asbuilt')
  ) AS m(title, drawing)
  WHERE l."_parent_id" = d."id" AND l."_locale" = 'hr' AND l."version_title" = m.title;
  UPDATE "home_locales" SET "hero_drawing_note" = CASE "_locale"
    WHEN 'hr' THEN 'Skica je primjer, brojevi su izmišljeni'
    ELSE 'The sketch is an example, the numbers are made up' END;
  UPDATE "home_locales" SET "inquiry_heading_before" = rtrim("inquiry_heading_before", '.')
  WHERE "inquiry_heading_before" IN ('Opišite nam što imate.', 'Tell us what you have.');
  UPDATE "_home_v_locales" SET "version_hero_drawing_note" = CASE "_locale"
    WHEN 'hr' THEN 'Skica je primjer, brojevi su izmišljeni'
    ELSE 'The sketch is an example, the numbers are made up' END;
  UPDATE "_home_v_locales" SET "version_inquiry_heading_before" = rtrim("version_inquiry_heading_before", '.')
  WHERE "version_inquiry_heading_before" IN ('Opišite nam što imate.', 'Tell us what you have.');`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "services" DROP COLUMN "drawing";
  ALTER TABLE "_services_v" DROP COLUMN "version_drawing";
  ALTER TABLE "home_locales" DROP COLUMN "hero_drawing_note";
  ALTER TABLE "_home_v_locales" DROP COLUMN "version_hero_drawing_note";
  DROP TYPE "public"."enum_services_drawing";
  DROP TYPE "public"."enum__services_v_version_drawing";`)
}
