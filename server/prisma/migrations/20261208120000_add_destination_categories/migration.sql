-- Destinations get a category (India / International), a slug, a photo and copy,
-- and are linked to packages. Additive only: no existing column or row is removed.

-- CreateEnum
CREATE TYPE "DestinationCategory" AS ENUM ('INDIA', 'INTERNATIONAL');

-- AlterTable: new columns are nullable or have defaults, so existing rows stay valid.
ALTER TABLE "Destination"
  ADD COLUMN "slug" TEXT,
  ADD COLUMN "category" "DestinationCategory" NOT NULL DEFAULT 'INTERNATIONAL',
  ADD COLUMN "region" TEXT,
  ADD COLUMN "tagline" TEXT,
  ADD COLUMN "description" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "image" TEXT,
  ADD COLUMN "imagePublicId" TEXT,
  ADD COLUMN "isFeatured" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "showInMenu" BOOLEAN NOT NULL DEFAULT true;

-- Backfill slugs from the existing names ("Sri Lanka" -> "sri-lanka").
UPDATE "Destination"
SET "slug" = COALESCE(
  NULLIF(trim(both '-' from lower(regexp_replace(replace("name", '&', ' and '), '[^a-zA-Z0-9]+', '-', 'g'))), ''),
  'destination'
);

-- Two names could produce the same slug: suffix the later rows with their id.
UPDATE "Destination" d
SET "slug" = d."slug" || '-' || d."id"
WHERE EXISTS (
  SELECT 1 FROM "Destination" o WHERE o."slug" = d."slug" AND o."id" < d."id"
);

ALTER TABLE "Destination" ALTER COLUMN "slug" SET NOT NULL;

-- CreateTable: package <-> destination links
CREATE TABLE "_PackageDestinations" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_PackageDestinations_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Destination_slug_key" ON "Destination"("slug");
CREATE INDEX "Destination_category_isActive_sortOrder_idx" ON "Destination"("category", "isActive", "sortOrder");
CREATE INDEX "_PackageDestinations_B_index" ON "_PackageDestinations"("B");

-- AddForeignKey
ALTER TABLE "_PackageDestinations" ADD CONSTRAINT "_PackageDestinations_A_fkey" FOREIGN KEY ("A") REFERENCES "Destination"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_PackageDestinations" ADD CONSTRAINT "_PackageDestinations_B_fkey" FOREIGN KEY ("B") REFERENCES "Package"("id") ON DELETE CASCADE ON UPDATE CASCADE;
