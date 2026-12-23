-- AlterTable
ALTER TABLE "AdminUser" ADD COLUMN     "pinExpiresAt" TIMESTAMP(3),
ADD COLUMN     "pinResendAt" TIMESTAMP(3);
