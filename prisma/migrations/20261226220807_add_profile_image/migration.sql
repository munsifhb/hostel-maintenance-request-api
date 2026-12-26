-- AlterTable
ALTER TABLE "MaintenanceRequest" RENAME CONSTRAINT "Maintanancerequest_pkey" TO "MaintenanceRequest_pkey";

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "profileImage" TEXT;
