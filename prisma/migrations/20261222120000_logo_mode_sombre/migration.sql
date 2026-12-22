-- AlterTable
ALTER TABLE "Partner" ADD COLUMN     "logoDarkId" TEXT;

-- AddForeignKey
ALTER TABLE "Partner" ADD CONSTRAINT "Partner_logoDarkId_fkey" FOREIGN KEY ("logoDarkId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
