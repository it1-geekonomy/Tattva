-- CreateUniqueIndex
CREATE UNIQUE INDEX "pricing_features_category_name_feature_name_key"
    ON "pricing_features"("category_name", "feature_name");
