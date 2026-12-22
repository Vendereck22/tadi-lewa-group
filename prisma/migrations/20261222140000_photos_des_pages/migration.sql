-- CreateTable
CREATE TABLE "PagePhoto" (
    "key" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "position" TEXT NOT NULL DEFAULT '50% 50%',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PagePhoto_pkey" PRIMARY KEY ("key")
);

-- AddForeignKey
ALTER TABLE "PagePhoto" ADD CONSTRAINT "PagePhoto_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
