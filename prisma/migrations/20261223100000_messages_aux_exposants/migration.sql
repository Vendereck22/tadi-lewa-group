-- CreateEnum
CREATE TYPE "CampaignAudience" AS ENUM ('ABONNES', 'EXPOSANTS');

-- AlterTable
ALTER TABLE "NewsletterCampaign" ADD COLUMN "audience" "CampaignAudience" NOT NULL DEFAULT 'ABONNES';

-- AlterTable
ALTER TABLE "NewsletterDelivery" ADD COLUMN "appointmentId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "NewsletterDelivery_campaignId_appointmentId_key" ON "NewsletterDelivery"("campaignId", "appointmentId");

-- CreateIndex
CREATE INDEX "NewsletterDelivery_appointmentId_idx" ON "NewsletterDelivery"("appointmentId");

-- AddForeignKey
ALTER TABLE "NewsletterDelivery" ADD CONSTRAINT "NewsletterDelivery_appointmentId_fkey" FOREIGN KEY ("appointmentId") REFERENCES "Appointment"("id") ON DELETE SET NULL ON UPDATE CASCADE;
