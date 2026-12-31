import type { MigrationInterface, QueryRunner } from 'typeorm'

export class InitialSchema1798750000000 implements MigrationInterface {
  name = 'InitialSchema1798750000000'

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE "transactions" ("id" varchar PRIMARY KEY NOT NULL, "reference" varchar NOT NULL UNIQUE, "customer" varchar NOT NULL, "amount" decimal(14,2) NOT NULL, "currency" varchar NOT NULL DEFAULT 'NGN', "channel" varchar NOT NULL, "provider" varchar NOT NULL, "status" varchar NOT NULL, "createdAt" varchar NOT NULL, "riskScore" int NOT NULL)`)
    await queryRunner.query(`CREATE TABLE "fraud_cases" ("id" varchar PRIMARY KEY NOT NULL, "transactionId" varchar NOT NULL, "customer" varchar NOT NULL, "amount" decimal(14,2) NOT NULL, "currency" varchar NOT NULL DEFAULT 'NGN', "severity" varchar NOT NULL, "status" varchar NOT NULL, "riskScore" int NOT NULL, "reason" varchar NOT NULL, "signals" text NOT NULL, "createdAt" varchar NOT NULL, "assignee" varchar NOT NULL)`)
    await queryRunner.query(`CREATE TABLE "reconciliation_items" ("id" varchar PRIMARY KEY NOT NULL, "providerReference" varchar NOT NULL, "internalReference" varchar NOT NULL, "providerAmount" decimal(14,2) NOT NULL, "internalAmount" decimal(14,2) NOT NULL, "currency" varchar NOT NULL DEFAULT 'NGN', "provider" varchar NOT NULL, "status" varchar NOT NULL, "date" varchar NOT NULL, "difference" decimal(14,2) NOT NULL)`)
    await queryRunner.query(`CREATE TABLE "audit_entries" ("id" varchar PRIMARY KEY NOT NULL, "actor" varchar NOT NULL, "action" varchar NOT NULL, "resource" varchar NOT NULL, "timestamp" varchar NOT NULL, "ipAddress" varchar NOT NULL, "status" varchar NOT NULL, "correlationId" varchar)`)
    await queryRunner.query(`CREATE TABLE "settlements" ("id" varchar PRIMARY KEY NOT NULL, "batchReference" varchar NOT NULL, "provider" varchar NOT NULL, "amount" decimal(14,2) NOT NULL, "currency" varchar NOT NULL DEFAULT 'NGN', "status" varchar NOT NULL, "expectedDate" varchar NOT NULL, "transactions" int NOT NULL)`)
    await queryRunner.query(`CREATE TABLE "provider_health" ("name" varchar PRIMARY KEY NOT NULL, "status" varchar NOT NULL, "uptime" decimal(5,2) NOT NULL, "latency" int NOT NULL, "successRate" decimal(5,2) NOT NULL, "lastCheck" varchar NOT NULL, "webhookHealth" varchar NOT NULL)`)
    await queryRunner.query(`CREATE TABLE "operations_alerts" ("id" varchar PRIMARY KEY NOT NULL, "severity" varchar NOT NULL, "status" varchar NOT NULL, "title" varchar NOT NULL, "source" varchar NOT NULL, "createdAt" varchar NOT NULL, "assignee" varchar NOT NULL, "description" varchar NOT NULL)`)
    await queryRunner.query(`CREATE TABLE "reports" ("id" varchar PRIMARY KEY NOT NULL, "name" varchar NOT NULL, "type" varchar NOT NULL, "period" varchar NOT NULL, "generatedAt" varchar NOT NULL, "status" varchar NOT NULL)`)
    await queryRunner.query(`CREATE TABLE "customers" ("id" varchar PRIMARY KEY NOT NULL, "name" varchar NOT NULL, "email" varchar NOT NULL, "phone" varchar NOT NULL, "status" varchar NOT NULL, "lifetimeVolume" decimal(14,2) NOT NULL, "transactionCount" int NOT NULL, "riskScore" int NOT NULL, "tags" text NOT NULL)`)
    await queryRunner.query(`CREATE TABLE "settings" ("key" varchar PRIMARY KEY NOT NULL, "value" text NOT NULL)`)
    await queryRunner.query(`CREATE INDEX "IDX_transactions_status_created" ON "transactions" ("status", "createdAt")`)
    await queryRunner.query(`CREATE INDEX "IDX_fraud_status_risk" ON "fraud_cases" ("status", "riskScore")`)
    await queryRunner.query(`CREATE INDEX "IDX_recon_status_provider" ON "reconciliation_items" ("status", "provider")`)
    await queryRunner.query(`CREATE INDEX "IDX_audit_timestamp" ON "audit_entries" ("timestamp")`)
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "settings"`)
    await queryRunner.query(`DROP TABLE "customers"`)
    await queryRunner.query(`DROP TABLE "reports"`)
    await queryRunner.query(`DROP TABLE "operations_alerts"`)
    await queryRunner.query(`DROP TABLE "provider_health"`)
    await queryRunner.query(`DROP TABLE "settlements"`)
    await queryRunner.query(`DROP TABLE "audit_entries"`)
    await queryRunner.query(`DROP TABLE "reconciliation_items"`)
    await queryRunner.query(`DROP TABLE "fraud_cases"`)
    await queryRunner.query(`DROP TABLE "transactions"`)
  }
}
