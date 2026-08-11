-- CreateEnum
CREATE TYPE "Mood" AS ENUM ('NEUTRAL', 'HAPPY', 'SAD', 'IRONIC', 'DRAMATIC');

-- CreateTable
CREATE TABLE "articles" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "source_url" TEXT NOT NULL,
    "pub_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "articles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rewritten_articles" (
    "id" SERIAL NOT NULL,
    "article_id" INTEGER NOT NULL,
    "mood" "Mood" NOT NULL,
    "rewritten_title" TEXT NOT NULL,
    "rewritten_description" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rewritten_articles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "articles_source_url_key" ON "articles"("source_url");

-- AddForeignKey
ALTER TABLE "rewritten_articles" ADD CONSTRAINT "rewritten_articles_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "articles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
