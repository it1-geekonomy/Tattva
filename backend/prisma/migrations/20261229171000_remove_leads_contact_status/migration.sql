-- DropIndex
DROP INDEX IF EXISTS "idx_leads_contact_status";

-- DropColumn
ALTER TABLE "leads_contact" DROP COLUMN IF EXISTS "status";
