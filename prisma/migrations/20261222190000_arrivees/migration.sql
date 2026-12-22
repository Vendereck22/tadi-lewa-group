-- CreateTable
CREATE TABLE "FairArrival" (
    "id" TEXT NOT NULL,
    "tableId" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "arrivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notedBy" TEXT NOT NULL,

    CONSTRAINT "FairArrival_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FairArrival_tableId_day_key" ON "FairArrival"("tableId", "day");

-- AddForeignKey
ALTER TABLE "FairArrival" ADD CONSTRAINT "FairArrival_tableId_fkey" FOREIGN KEY ("tableId") REFERENCES "FairTable"("id") ON DELETE CASCADE ON UPDATE CASCADE;

