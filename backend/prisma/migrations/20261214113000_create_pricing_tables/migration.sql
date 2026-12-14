-- CreateTable
CREATE TABLE "pricing_packages" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(100) NOT NULL,
    "bhk_type" VARCHAR(50) NOT NULL,
    "description" VARCHAR(255),
    "starting_price" DECIMAL(12,2) NOT NULL,
    "is_popular" BOOLEAN NOT NULL DEFAULT FALSE,
    "package_highlights" JSONB NOT NULL DEFAULT '[]'::jsonb,
    "status" BOOLEAN NOT NULL DEFAULT TRUE,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pricing_packages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pricing_features" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "category_name" VARCHAR(150) NOT NULL,
    "feature_name" VARCHAR(255) NOT NULL,
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "status" BOOLEAN NOT NULL DEFAULT TRUE,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pricing_features_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pricing_package_features" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "package_id" UUID NOT NULL,
    "feature_id" UUID NOT NULL,
    "feature_value" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pricing_package_features_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "pricing_package_features_package_id_fkey"
        FOREIGN KEY ("package_id") REFERENCES "pricing_packages"("id")
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "pricing_package_features_feature_id_fkey"
        FOREIGN KEY ("feature_id") REFERENCES "pricing_features"("id")
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "idx_pricing_packages_bhk_type" ON "pricing_packages"("bhk_type");
CREATE INDEX "idx_pricing_packages_status" ON "pricing_packages"("status");

CREATE INDEX "idx_pricing_features_category_name" ON "pricing_features"("category_name");
CREATE INDEX "idx_pricing_features_display_order" ON "pricing_features"("display_order");
CREATE INDEX "idx_pricing_features_status" ON "pricing_features"("status");

CREATE UNIQUE INDEX "pricing_package_features_package_id_feature_id_key"
    ON "pricing_package_features"("package_id", "feature_id");
CREATE INDEX "idx_pricing_package_features_feature_id"
    ON "pricing_package_features"("feature_id");
