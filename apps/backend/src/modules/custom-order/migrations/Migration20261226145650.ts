import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261226145650 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "custom_order" drop constraint if exists "custom_order_reference_unique";`);
    this.addSql(`create table if not exists "custom_order" ("id" text not null, "reference" text not null, "customer_id" text null, "name" text not null, "email" text null, "phone" text null, "category" text not null, "reference_product" text null, "use_case" text null, "recipient_name" text null, "recipient_age" text null, "desired_size" text null, "description" text null, "image_urls" jsonb null, "status" text not null default 'received', "quoted_price" text null, "owner_note" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "custom_order_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_custom_order_reference_unique" ON "custom_order" ("reference") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_custom_order_deleted_at" ON "custom_order" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_custom_order_customer_id" ON "custom_order" ("customer_id") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "custom_order" cascade;`);
  }

}
