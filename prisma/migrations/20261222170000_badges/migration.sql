-- AlterTable (les tables déjà données reçoivent aussi leur code)
ALTER TABLE "FairTable" ADD COLUMN     "badgeNumber" INTEGER,
ADD COLUMN     "badgeSentAt" TIMESTAMP(3),
ADD COLUMN     "code" TEXT;

UPDATE "FairTable" SET "code" = translate(upper(substr(md5(gen_random_uuid()::text), 1, 8)), '01', 'GH');

ALTER TABLE "FairTable" ALTER COLUMN "code" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "FairTable_code_key" ON "FairTable"("code");
