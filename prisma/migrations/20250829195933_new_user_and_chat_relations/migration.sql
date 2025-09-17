/*
  Warnings:

  - You are about to drop the `ChatToUser` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[user1Id,user2Id]` on the table `Chat` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `user1Id` to the `Chat` table without a default value. This is not possible if the table is not empty.
  - Added the required column `user2Id` to the `Chat` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."ChatToUser" DROP CONSTRAINT "ChatToUser_chatId_fkey";

-- DropForeignKey
ALTER TABLE "public"."ChatToUser" DROP CONSTRAINT "ChatToUser_userId_fkey";

-- AlterTable
ALTER TABLE "public"."Chat" ADD COLUMN     "user1Id" INTEGER NOT NULL,
ADD COLUMN     "user2Id" INTEGER NOT NULL,
ALTER COLUMN "name" DROP NOT NULL;

-- DropTable
DROP TABLE "public"."ChatToUser";

-- CreateIndex
CREATE UNIQUE INDEX "Chat_user1Id_user2Id_key" ON "public"."Chat"("user1Id", "user2Id");

-- AddForeignKey
ALTER TABLE "public"."Chat" ADD CONSTRAINT "Chat_user1Id_fkey" FOREIGN KEY ("user1Id") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Chat" ADD CONSTRAINT "Chat_user2Id_fkey" FOREIGN KEY ("user2Id") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
