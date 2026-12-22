-- AlterTable
ALTER TABLE "Appointment" ADD COLUMN     "company" TEXT,
ADD COLUMN     "products" TEXT;

-- CreateTable
CREATE TABLE "Fair" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "startsOn" DATE NOT NULL,
    "endsOn" DATE NOT NULL,
    "tableCount" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Fair_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FairTable" (
    "id" TEXT NOT NULL,
    "fairId" TEXT NOT NULL,
    "appointmentId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FairTable_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Fair_startsOn_idx" ON "Fair"("startsOn");

-- CreateIndex
CREATE INDEX "FairTable_appointmentId_idx" ON "FairTable"("appointmentId");

-- CreateIndex
CREATE UNIQUE INDEX "FairTable_fairId_number_key" ON "FairTable"("fairId", "number");

-- CreateIndex
CREATE UNIQUE INDEX "FairTable_fairId_appointmentId_key" ON "FairTable"("fairId", "appointmentId");

-- AddForeignKey
ALTER TABLE "FairTable" ADD CONSTRAINT "FairTable_fairId_fkey" FOREIGN KEY ("fairId") REFERENCES "Fair"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FairTable" ADD CONSTRAINT "FairTable_appointmentId_fkey" FOREIGN KEY ("appointmentId") REFERENCES "Appointment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

