-- AlterTable
ALTER TABLE "rewritten_articles" ADD COLUMN     "fact_check_details" JSONB,
ADD COLUMN     "fact_check_status" TEXT;
