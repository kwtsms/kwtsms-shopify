-- 2026-12-03 22:04 +03: SmsLog.pointsCharged INTEGER -> REAL so decimal credits are kept (#2172)
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_SmsLog" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "shop" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "msgId" TEXT,
    "pointsCharged" REAL NOT NULL DEFAULT 0,
    "balanceAfter" REAL,
    "errorCode" TEXT,
    "errorDescription" TEXT,
    "apiResponse" TEXT,
    "testMode" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_SmsLog" ("apiResponse", "balanceAfter", "createdAt", "errorCode", "errorDescription", "eventType", "id", "message", "msgId", "phone", "pointsCharged", "senderId", "shop", "status", "testMode") SELECT "apiResponse", "balanceAfter", "createdAt", "errorCode", "errorDescription", "eventType", "id", "message", "msgId", "phone", "pointsCharged", "senderId", "shop", "status", "testMode" FROM "SmsLog";
DROP TABLE "SmsLog";
ALTER TABLE "new_SmsLog" RENAME TO "SmsLog";
CREATE INDEX "SmsLog_shop_idx" ON "SmsLog"("shop");
CREATE INDEX "SmsLog_createdAt_idx" ON "SmsLog"("createdAt");
CREATE INDEX "SmsLog_shop_eventType_idx" ON "SmsLog"("shop", "eventType");
PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
