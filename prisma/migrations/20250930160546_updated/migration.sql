/*
  Warnings:

  - You are about to drop the column `xAccessToken` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `xId` on the `User` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "public"."User_xId_key";

-- AlterTable
ALTER TABLE "public"."User" DROP COLUMN "xAccessToken",
DROP COLUMN "xId",
ADD COLUMN     "githubUsername" TEXT;
