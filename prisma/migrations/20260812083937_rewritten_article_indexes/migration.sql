/*
  Warnings:

  - A unique constraint covering the columns `[article_id,mood]` on the table `rewritten_articles` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "rewritten_articles_article_id_mood_key" ON "rewritten_articles"("article_id", "mood");
