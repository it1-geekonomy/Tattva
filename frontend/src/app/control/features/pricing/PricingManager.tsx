"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { Pencil, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { ControlWorkspace } from "../../components/ControlWorkspace";
import { useConfirm } from "../../components/ControlConfirmDialog";
import { ControlSelect } from "../../components/ControlSelect";
import {
  ListControlsRow,
  ListFilterBar,
  ListModeToggle,
  PaginationFooter,
  useCmsRouteParams,
} from "../../components/CmsCollectionShell";
import { adminApi, isRecord } from "../../lib/admin-api";

type PackageItem = {
  id: string;
  name: string;
  bhkType: string;
  description: string;
  startingPrice: number;
  isPopular: boolean;
  packageHighlights: string[];
  status: boolean;
};

type PackageForm = {
  name: string;
  bhkType: string;
  description: string;
  startingPrice: string;
  isPopular: boolean;
  packageHighlights: string[];
  status: boolean;
};

type FeatureForm = {
  featureName: string;
  packageValues: string[];
};

type CategoryForm = {
  categoryName: string;
  features: FeatureForm[];
};

const emptyPackage: PackageForm = {
  name: "",
  bhkType: "",
  description: "",
  startingPrice: "",
  isPopular: false,
  packageHighlights: [""],
  status: true,
};

const PACKAGES_PAGE_SIZE = 10;

export function PricingManager() {
  return (
    <ControlWorkspace>
      {() => (
        <Suspense fallback={null}>
          <PricingContent />
        </Suspense>
      )}
    </ControlWorkspace>
  );
}

function PricingContent() {
  const confirm = useConfirm();
  const { action, editId, listMode, setQueryParams } = useCmsRouteParams();
  const isPackageFormOpen =
    action === "create" || (action === "edit" && Boolean(editId));

  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [page, setPage] = useState(1);
  const [categories, setCategories] = useState<CategoryForm[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isComparisonFormOpen, setIsComparisonFormOpen] = useState(false);
  const [editingPackageId, setEditingPackageId] = useState<string | null>(null);
  const [packageForm, setPackageForm] = useState<PackageForm>(emptyPackage);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const filteredPackages = packages.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.bhkType.toLowerCase().includes(q);
    const matchesStatus =
      !statusFilter ||
      (statusFilter === "active" ? item.status : !item.status);
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPackages.length / PACKAGES_PAGE_SIZE),
  );
  const paginatedPackages = filteredPackages.slice(
    (page - 1) * PACKAGES_PAGE_SIZE,
    page * PACKAGES_PAGE_SIZE,
  );

  const loadPricing = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const [packageResponse, comparisonResponse] = await Promise.all([
        adminApi(
          listMode === "trash"
            ? "/pricing-packages/deleted"
            : "/pricing-packages",
        ),
        listMode === "trash"
          ? Promise.resolve(null)
          : adminApi("/pricing-comparison"),
      ]);

      const packageData =
        isRecord(packageResponse) && Array.isArray(packageResponse.data)
          ? packageResponse.data.filter(isRecord)
          : [];
      const loadedPackages: PackageItem[] = packageData.map((item) => ({
        id: typeof item.id === "string" ? item.id : "",
        name: typeof item.name === "string" ? item.name : "",
        bhkType: typeof item.bhkType === "string" ? item.bhkType : "",
        description:
          typeof item.description === "string" ? item.description : "",
        startingPrice:
          typeof item.startingPrice === "number"
            ? item.startingPrice
            : Number(item.startingPrice ?? 0),
        isPopular: item.isPopular === true,
        packageHighlights: Array.isArray(item.packageHighlights)
          ? item.packageHighlights.filter(
              (highlight): highlight is string =>
                typeof highlight === "string",
            )
          : [],
        status: item.status !== false,
      }));
      setPackages(loadedPackages);

      if (
        isRecord(comparisonResponse) &&
        isRecord(comparisonResponse.data) &&
        Array.isArray(comparisonResponse.data.categories)
      ) {
        const packageIds = loadedPackages.map((item) => item.id);
        setCategories(
          comparisonResponse.data.categories
            .filter(isRecord)
            .map((category) => ({
              categoryName:
                typeof category.categoryName === "string"
                  ? category.categoryName
                  : "",
              features: Array.isArray(category.features)
                ? category.features.filter(isRecord).map((feature) => {
                    const mappings = Array.isArray(feature.packageValues)
                      ? feature.packageValues.filter(isRecord)
                      : [];
                    return {
                      featureName:
                        typeof feature.featureName === "string"
                          ? feature.featureName
                          : "",
                      packageValues: packageIds.map((packageId) => {
                        const mapping = mappings.find(
                          (item) => item.packageId === packageId,
                        );
                        return mapping &&
                          typeof mapping.featureValue === "string"
                          ? mapping.featureValue
                          : "";
                      }),
                    };
                  })
                : [],
            })),
        );
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not load pricing.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [listMode]);

  useEffect(() => {
    void loadPricing();
  }, [loadPricing]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  useEffect(() => {
    if (action === "create") {
      setEditingPackageId(null);
      setPackageForm(emptyPackage);
      setIsComparisonFormOpen(false);
      return;
    }
    if (action === "edit" && editId) {
      if (editingPackageId === editId) return;
      const found = packages.find((item) => item.id === editId);
      if (found) {
        setEditingPackageId(found.id);
        setPackageForm({
          name: found.name,
          bhkType: found.bhkType,
          description: found.description,
          startingPrice: String(found.startingPrice),
          isPopular: found.isPopular,
          packageHighlights:
            found.packageHighlights.length > 0
              ? found.packageHighlights
              : [""],
          status: found.status,
        });
        setIsComparisonFormOpen(false);
      }
    } else if (editingPackageId) {
      setEditingPackageId(null);
    }
  }, [action, editId, editingPackageId, packages]);

  function openCreatePackage() {
    setEditingPackageId(null);
    setPackageForm(emptyPackage);
    setIsComparisonFormOpen(false);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "create", id: null });
  }

  function openEditPackage(item: PackageItem) {
    setEditingPackageId(null);
    setIsComparisonFormOpen(false);
    setErrorMessage("");
    setSuccessMessage("");
    setQueryParams({ action: "edit", id: item.id });
  }

  function closePackageForm() {
    setEditingPackageId(null);
    setQueryParams({ action: null, id: null });
  }

  function addHighlight() {
    setPackageForm((current) => ({
      ...current,
      packageHighlights: [...current.packageHighlights, ""],
    }));
  }

  function updateHighlight(index: number, value: string) {
    setPackageForm((current) => ({
      ...current,
      packageHighlights: current.packageHighlights.map((item, itemIndex) =>
        itemIndex === index ? value : item,
      ),
    }));
  }

  function removeHighlight(index: number) {
    setPackageForm((current) => ({
      ...current,
      packageHighlights:
        current.packageHighlights.length <= 1
          ? [""]
          : current.packageHighlights.filter(
              (_, itemIndex) => itemIndex !== index,
            ),
    }));
  }

  async function submitPackage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const payload = {
        name: packageForm.name.trim(),
        bhkType: packageForm.bhkType.trim(),
        description: packageForm.description.trim() || undefined,
        startingPrice: Number(packageForm.startingPrice),
        isPopular: packageForm.isPopular,
        packageHighlights: packageForm.packageHighlights
          .map((item) => item.trim())
          .filter(Boolean),
        status: packageForm.status,
      };

      if (editingPackageId) {
        await adminApi(`/pricing-packages/${editingPackageId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await adminApi("/pricing-packages", {
          method: "POST",
          body: JSON.stringify({ packages: [payload] }),
        });
      }

      setEditingPackageId(null);
      setQueryParams({ action: null, id: null });
      setSuccessMessage(
        editingPackageId
          ? "Pricing package updated successfully."
          : "Pricing package created successfully.",
      );
      await loadPricing();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not save package.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function deletePackage(item: PackageItem) {
    if (
      !(await confirm({
        title: "Move pricing package to Trash",
        message: `Move pricing package "${item.name}" to Trash?`,
        confirmLabel: "Move to Trash",
      }))
    ) {
      return;
    }

    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/pricing-packages/${item.id}`, { method: "DELETE" });
      setSuccessMessage("Pricing package moved to Trash.");
      await loadPricing();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not delete package.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function restorePackage(item: PackageItem) {
    setRestoringId(item.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await adminApi(`/pricing-packages/${item.id}/restore`, {
        method: "PATCH",
      });
      setSuccessMessage("Pricing package restored.");
      await loadPricing();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not restore package.",
      );
    } finally {
      setRestoringId(null);
    }
  }

  function openComparisonEditor() {
    if (categories.length === 0) {
      setCategories([
        {
          categoryName: "",
          features: [
            {
              featureName: "",
              packageValues: packages.map(() => ""),
            },
          ],
        },
      ]);
    }
    setQueryParams({ action: null, id: null });
    setIsComparisonFormOpen(true);
    setErrorMessage("");
    setSuccessMessage("");
  }

  function addCategory() {
    setCategories((current) => [
      ...current,
      {
        categoryName: "",
        features: [
          {
            featureName: "",
            packageValues: packages.map(() => ""),
          },
        ],
      },
    ]);
  }

  function removeCategory(categoryIndex: number) {
    setCategories((current) =>
      current.filter((_, index) => index !== categoryIndex),
    );
  }

  function addFeature(categoryIndex: number) {
    setCategories((current) =>
      current.map((category, index) =>
        index === categoryIndex
          ? {
              ...category,
              features: [
                ...category.features,
                {
                  featureName: "",
                  packageValues: packages.map(() => ""),
                },
              ],
            }
          : category,
      ),
    );
  }

  function removeFeature(categoryIndex: number, featureIndex: number) {
    setCategories((current) =>
      current.map((category, index) =>
        index === categoryIndex
          ? {
              ...category,
              features:
                category.features.length <= 1
                  ? category.features
                  : category.features.filter(
                      (_, itemIndex) => itemIndex !== featureIndex,
                    ),
            }
          : category,
      ),
    );
  }

  async function submitComparison(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await adminApi("/pricing-comparison", {
        method: "POST",
        body: JSON.stringify({
          categories: categories.map((category) => ({
            categoryName: category.categoryName.trim(),
            features: category.features.map((feature) => ({
              featureName: feature.featureName.trim(),
              packageValues: feature.packageValues.map((featureValue, index) => ({
                packageId: packages[index]?.id,
                featureValue: featureValue.trim(),
              })),
            })),
          })),
        }),
      });
      setIsComparisonFormOpen(false);
      setSuccessMessage("Pricing comparison saved successfully.");
      await loadPricing();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not save comparison.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  function updateCategory(index: number, value: string) {
    setCategories((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, categoryName: value } : item,
      ),
    );
  }

  function updateFeature(
    categoryIndex: number,
    featureIndex: number,
    value: string,
  ) {
    setCategories((current) =>
      current.map((category, index) =>
        index === categoryIndex
          ? {
              ...category,
              features: category.features.map((feature, itemIndex) =>
                itemIndex === featureIndex
                  ? { ...feature, featureName: value }
                  : feature,
              ),
            }
          : category,
      ),
    );
  }

  function updateFeatureValue(
    categoryIndex: number,
    featureIndex: number,
    packageIndex: number,
    value: string,
  ) {
    setCategories((current) =>
      current.map((category, index) =>
        index === categoryIndex
          ? {
              ...category,
              features: category.features.map((feature, itemIndex) =>
                itemIndex === featureIndex
                  ? {
                      ...feature,
                      packageValues: feature.packageValues.map(
                        (item, valueIndex) =>
                          valueIndex === packageIndex ? value : item,
                      ),
                    }
                  : feature,
              ),
            }
          : category,
      ),
    );
  }

  return (
    <>
      <header>
            <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#58715e]">
              Modular website
            </p>
            <div className="mt-1.5 flex items-center justify-between gap-3 sm:mt-2">
              <h1 className="min-w-0 text-2xl font-semibold tracking-tight text-[#292526] sm:text-3xl">
                Pricing
              </h1>
              {!isPackageFormOpen && !isComparisonFormOpen ? (
                <button
                  className="inline-flex h-9 w-auto shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#ac2a4e] px-3 text-xs font-semibold text-white transition hover:bg-[#8f1f3e] sm:h-10 sm:gap-2 sm:px-4 sm:text-sm"
                  onClick={openCreatePackage}
                  type="button"
                >
                  <Plus className="size-4" />
                  Add package
                </button>
              ) : null}
            </div>
            <p className="mt-1.5 text-sm text-[#777173] sm:mt-2">
              Manage pricing packages and the comparison table.
            </p>
          </header>

          <ListControlsRow hidden={isPackageFormOpen || isComparisonFormOpen}>
            <ListModeToggle
              label="Pricing packages list view"
              listMode={listMode}
              onChange={(mode) => {
                setPage(1);
                setQueryParams({
                  mode: mode === "trash" ? "trash" : null,
                  action: null,
                  id: null,
                });
              }}
            />
            <ListFilterBar
              onSearchChange={(value) => {
                setSearchQuery(value);
                setPage(1);
              }}
              search={searchQuery}
              searchPlaceholder="Search packages..."
            >
              {listMode === "active" ? (
                <ControlSelect
                  ariaLabel="Filter by status"
                  buttonClassName="h-9 min-w-[8.5rem] sm:h-10 sm:min-w-[9.5rem]"
                  className="w-auto"
                  onChange={(nextValue) => {
                    setStatusFilter(nextValue);
                    setPage(1);
                  }}
                  options={[
                    { value: "", label: "All statuses" },
                    { value: "active", label: "Active" },
                    { value: "inactive", label: "Inactive" },
                  ]}
                  value={statusFilter}
                />
              ) : null}
            </ListFilterBar>
          </ListControlsRow>

          {errorMessage ? (
            <p className="mt-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {errorMessage}
            </p>
          ) : null}
          {successMessage ? (
            <p className="mt-5 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800" role="status">
              {successMessage}
            </p>
          ) : null}

          {isPackageFormOpen ? (
            <section className="mt-6 rounded-lg border border-[#ece6e6] bg-white p-4 sm:p-6">
              <h2 className="text-lg font-semibold text-[#292526]">
                {editingPackageId ? "Edit package" : "Create package"}
              </h2>
              <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={submitPackage}>
                <label className="text-sm font-medium text-[#383234]">
                  Name
                  <input className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm" required value={packageForm.name} onChange={(event) => setPackageForm((current) => ({ ...current, name: event.target.value }))} />
                </label>
                <label className="text-sm font-medium text-[#383234]">
                  BHK type
                  <input className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm" required value={packageForm.bhkType} onChange={(event) => setPackageForm((current) => ({ ...current, bhkType: event.target.value }))} />
                </label>
                <label className="text-sm font-medium text-[#383234] sm:col-span-2">
                  Description
                  <input className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm" value={packageForm.description} onChange={(event) => setPackageForm((current) => ({ ...current, description: event.target.value }))} />
                </label>
                <label className="text-sm font-medium text-[#383234]">
                  Starting price
                  <input className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm" min="0" required type="number" value={packageForm.startingPrice} onChange={(event) => setPackageForm((current) => ({ ...current, startingPrice: event.target.value }))} />
                </label>
                <label className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-[#383234]">
                  <input type="checkbox" checked={packageForm.isPopular} onChange={(event) => setPackageForm((current) => ({ ...current, isPopular: event.target.checked }))} />
                  Popular package
                </label>
                <div className="space-y-3 sm:col-span-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-[#383234]">
                      Package highlights
                    </span>
                    <button
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#e6dfe0] px-3 py-1.5 text-xs font-semibold text-[#921f40] hover:bg-[#f8eef1]"
                      onClick={addHighlight}
                      type="button"
                    >
                      <Plus className="size-3.5" />
                      Add highlight
                    </button>
                  </div>
                  <div className="space-y-2">
                    {packageForm.packageHighlights.map((highlight, index) => (
                      <div className="flex items-center gap-2" key={index}>
                        <input
                          aria-label={`Highlight ${index + 1}`}
                          className="h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm"
                          onChange={(event) =>
                            updateHighlight(index, event.target.value)
                          }
                          placeholder={`Highlight ${index + 1}`}
                          value={highlight}
                        />
                        {packageForm.packageHighlights.length > 1 ? (
                          <button
                            aria-label={`Remove highlight ${index + 1}`}
                            className="grid size-11 shrink-0 place-items-center rounded-md border border-[#e7e1e2] text-[#a45a5a] hover:bg-red-50"
                            onClick={() => removeHighlight(index)}
                            title="Remove highlight"
                            type="button"
                          >
                            <X className="size-4" />
                          </button>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2.5 sm:col-span-2">
                  <button className="rounded-md border border-[#e6dfe0] px-4 py-2 text-sm font-medium" onClick={closePackageForm} type="button">Cancel</button>
                  <button className="rounded-md bg-[#ac2a4e] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60" disabled={isSaving} type="submit">
                    {isSaving ? "Saving..." : editingPackageId ? "Save changes" : "Create package"}
                  </button>
                </div>
              </form>
            </section>
          ) : isComparisonFormOpen ? (
            <section className="mt-6 rounded-lg border border-[#ece6e6] bg-white p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-[#292526]">
                  {categories.length > 0
                    ? "Manage pricing comparison"
                    : "Add pricing comparison"}
                </h2>
                <button
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#e6dfe0] px-3 py-2 text-sm font-medium text-[#921f40] hover:bg-[#f8eef1]"
                  onClick={addCategory}
                  type="button"
                >
                  <Plus className="size-4" />
                  Add category
                </button>
              </div>
              <form className="mt-5 space-y-5" onSubmit={submitComparison}>
                {categories.map((category, categoryIndex) => (
                  <fieldset className="rounded-md border border-[#ece6e6] p-4" key={categoryIndex}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#292526]">
                        Category {categoryIndex + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          className="inline-flex items-center gap-1 rounded-md border border-[#e6dfe0] px-2.5 py-1.5 text-xs font-medium text-[#921f40] hover:bg-[#f8eef1]"
                          onClick={() => addFeature(categoryIndex)}
                          type="button"
                        >
                          <Plus className="size-3.5" />
                          Add feature
                        </button>
                        {categories.length > 1 ? (
                          <button
                            aria-label={`Remove category ${categoryIndex + 1}`}
                            className="grid size-8 place-items-center rounded-md text-[#a45a5a] hover:bg-red-50"
                            onClick={() => removeCategory(categoryIndex)}
                            title="Remove category"
                            type="button"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        ) : null}
                      </div>
                    </div>
                    <label className="mt-3 block text-sm font-medium text-[#383234]">
                      Category name
                      <input className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] px-3 text-sm" required value={category.categoryName} onChange={(event) => updateCategory(categoryIndex, event.target.value)} />
                    </label>
                    <div className="mt-4 space-y-4">
                      {category.features.map((feature, featureIndex) => (
                        <div className="rounded-md bg-[#faf8f8] p-3" key={featureIndex}>
                          <div className="flex items-end gap-2">
                            <label className="flex-1 text-sm font-medium text-[#383234]">
                              Feature
                              <input className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm" required value={feature.featureName} onChange={(event) => updateFeature(categoryIndex, featureIndex, event.target.value)} />
                            </label>
                            {category.features.length > 1 ? (
                              <button
                                aria-label={`Remove feature ${featureIndex + 1}`}
                                className="grid size-11 shrink-0 place-items-center rounded-md border border-[#e7e1e2] bg-white text-[#a45a5a] hover:bg-red-50"
                                onClick={() =>
                                  removeFeature(categoryIndex, featureIndex)
                                }
                                title="Remove feature"
                                type="button"
                              >
                                <X className="size-4" />
                              </button>
                            ) : null}
                          </div>
                          <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                            {packages.map((item, packageIndex) => (
                              <label className="text-sm font-medium text-[#383234]" key={item.id}>
                                {item.name}
                                <input className="mt-2 h-11 w-full rounded-md border border-[#e7e1e2] bg-white px-3 text-sm" required value={feature.packageValues[packageIndex] ?? ""} onChange={(event) => updateFeatureValue(categoryIndex, featureIndex, packageIndex, event.target.value)} />
                              </label>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </fieldset>
                ))}
                <div className="flex flex-wrap items-center justify-end gap-2.5">
                  <button className="rounded-md border border-[#e6dfe0] px-4 py-2 text-sm font-medium" onClick={() => setIsComparisonFormOpen(false)} type="button">Cancel</button>
                  <button className="rounded-md bg-[#ac2a4e] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60" disabled={isSaving} type="submit">
                    {isSaving ? "Saving..." : "Save comparison"}
                  </button>
                </div>
              </form>
            </section>
          ) : (
            <>
              {!isLoading ? (
                <section className="mt-6">
                  <div className="rounded-lg border border-[#ece6e6] bg-white">
                    <div className="flex items-center justify-between border-b border-[#ece6e6] px-4 py-3">
                      <h2 className="text-base font-semibold text-[#292526]">Pricing packages</h2>
                      <span className="text-xs text-[#91888a]">{packages.length} packages</span>
                    </div>
                    <div className="divide-y divide-[#f0ebeb] lg:hidden">
                      {paginatedPackages.length ? paginatedPackages.map((item) => (
                        <article className="space-y-2.5 p-4" key={item.id}>
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-semibold text-[#383234]">{item.name}</p>
                              <p className="mt-0.5 text-sm font-medium text-[#921f40]">
                                ₹{item.startingPrice.toLocaleString("en-IN")}
                              </p>
                              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#716a6c]">
                                <span className={`rounded px-2 py-0.5 font-medium ${item.status ? "bg-[#edf4ee] text-[#58715e]" : "bg-[#f4f1f1] text-[#777173]"}`}>
                                  {item.status ? "Active" : "Inactive"}
                                </span>
                                <span>{item.bhkType}</span>
                                {item.isPopular ? <span>· Popular</span> : null}
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                              {listMode === "trash" ? (
                                <button
                                  aria-label={`Restore ${item.name}`}
                                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold text-[#58715e] hover:bg-[#eaf0eb] disabled:opacity-50"
                                  disabled={restoringId === item.id}
                                  onClick={() => void restorePackage(item)}
                                  type="button"
                                >
                                  <RotateCcw className="size-3.5" />
                                  {restoringId === item.id
                                    ? "Restoring..."
                                    : "Restore"}
                                </button>
                              ) : (
                                <>
                                  <button aria-label={`Edit ${item.name}`} className="grid size-9 place-items-center rounded-md text-[#716a6c] hover:bg-[#f8f5f5] hover:text-[#921f40]" onClick={() => openEditPackage(item)} type="button">
                                    <Pencil className="size-4" />
                                  </button>
                                  <button aria-label={`Move ${item.name} to Trash`} className="grid size-9 place-items-center rounded-md text-[#a45a5a] hover:bg-red-50" disabled={isSaving} onClick={() => void deletePackage(item)} type="button">
                                    <Trash2 className="size-4" />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </article>
                      )) : (
                        <p className="px-4 py-8 text-center text-sm text-[#91888a]">No pricing packages found.</p>
                      )}
                    </div>
                    <div className="hidden overflow-x-auto lg:block">
                      <table className="w-full min-w-[760px] text-left">
                        <thead>
                          <tr className="border-b border-[#ece6e6] text-xs font-semibold uppercase tracking-[0.08em] text-[#696163]">
                            <th className="px-4 py-3">Name</th>
                            <th className="px-4 py-3">BHK</th>
                            <th className="px-4 py-3">Starting price</th>
                            <th className="px-4 py-3">Popular</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedPackages.length ? paginatedPackages.map((item) => (
                            <tr className="border-b border-[#f1eded] last:border-b-0" key={item.id}>
                              <td className="px-4 py-4 text-sm font-medium text-[#383234]">{item.name}</td>
                              <td className="px-4 py-4 text-sm text-[#716a6c]">{item.bhkType}</td>
                              <td className="px-4 py-4 text-sm text-[#716a6c]">₹{item.startingPrice.toLocaleString("en-IN")}</td>
                              <td className="px-4 py-4 text-sm text-[#716a6c]">{item.isPopular ? "Yes" : "No"}</td>
                              <td className="px-4 py-4">
                                <span className={`rounded px-2 py-1 text-xs font-medium ${item.status ? "bg-[#edf4ee] text-[#58715e]" : "bg-[#f4f1f1] text-[#777173]"}`}>
                                  {item.status ? "Active" : "Inactive"}
                                </span>
                              </td>
                              <td className="px-4 py-4">
                                <div className="flex justify-end gap-1">
                                  {listMode === "trash" ? (
                                    <button
                                      aria-label={`Restore ${item.name}`}
                                      className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold text-[#58715e] hover:bg-[#eaf0eb] disabled:opacity-50"
                                      disabled={restoringId === item.id}
                                      onClick={() => void restorePackage(item)}
                                      type="button"
                                    >
                                      <RotateCcw className="size-3.5" />
                                      {restoringId === item.id
                                        ? "Restoring..."
                                        : "Restore"}
                                    </button>
                                  ) : (
                                    <>
                                      <button aria-label={`Edit ${item.name}`} className="grid size-9 place-items-center rounded-md text-[#716a6c] hover:bg-[#f8f5f5] hover:text-[#921f40]" onClick={() => openEditPackage(item)} type="button">
                                        <Pencil className="size-4" />
                                      </button>
                                      <button aria-label={`Move ${item.name} to Trash`} className="grid size-9 place-items-center rounded-md text-[#a45a5a] hover:bg-red-50" disabled={isSaving} onClick={() => void deletePackage(item)} type="button">
                                        <Trash2 className="size-4" />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          )) : (
                            <tr>
                              <td className="px-4 py-8 text-center text-sm text-[#91888a]" colSpan={6}>No pricing packages found.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                    <PaginationFooter
                      isLoading={isLoading}
                      onPageChange={setPage}
                      page={page}
                      totalPages={totalPages}
                    />
                  </div>
                </section>
              ) : (
                <p className="mt-6 text-sm text-[#777173]" role="status">Loading pricing...</p>
              )}

              {!isLoading && listMode === "active" ? (
                <section className="mt-6">
                  <div className="rounded-lg border border-[#ece6e6] bg-white">
                    <div className="flex items-center justify-between border-b border-[#ece6e6] px-4 py-3">
                      <h2 className="text-base font-semibold text-[#292526]">Pricing comparison</h2>
                      <button className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-[#921f40] hover:bg-[#f8eef1]" onClick={openComparisonEditor} type="button">
                        {categories.length > 0 ? (
                          <>
                            <Pencil className="size-4" />
                            Edit
                          </>
                        ) : (
                          <>
                            <Plus className="size-4" />
                            Add comparison
                          </>
                        )}
                      </button>
                    </div>
                    <div className="divide-y divide-[#ece6e6] lg:hidden">
                      {categories.length ? categories.map((category, categoryIndex) => (
                        <div className="p-4" key={categoryIndex}>
                          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#58715e]">
                            {category.categoryName}
                          </h3>
                          <div className="mt-3 space-y-3">
                            {category.features.map((feature, featureIndex) => (
                              <div className="rounded-md border border-[#f1eded] bg-[#faf8f8] p-3" key={`${categoryIndex}-${featureIndex}`}>
                                <p className="text-sm font-medium text-[#383234]">{feature.featureName}</p>
                                <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-[#716a6c] sm:grid-cols-3">
                                  {packages.map((pkg, packageIndex) => (
                                    <div key={pkg.id}>
                                      <span className="block text-[11px] text-[#91888a]">{pkg.name}</span>
                                      <span className="font-medium text-[#383234]">{feature.packageValues[packageIndex] || "—"}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )) : (
                        <p className="px-4 py-8 text-center text-sm text-[#91888a]">No comparison features added yet.</p>
                      )}
                    </div>
                    <div className="hidden overflow-x-auto lg:block">
                      <table className="w-full min-w-[760px] text-left">
                        <thead>
                          <tr className="border-b border-[#ece6e6] text-xs font-semibold uppercase tracking-[0.08em] text-[#696163]">
                            <th className="px-4 py-3">Feature</th>
                            {packages.map((item) => <th className="px-4 py-3" key={item.id}>{item.name}</th>)}
                          </tr>
                        </thead>
                        <tbody>
                          {categories.map((category, categoryIndex) => (
                            <CategoryRows category={category} categoryIndex={categoryIndex} packages={packages} key={categoryIndex} />
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <PaginationFooter
                      isLoading={isLoading}
                      onPageChange={setPage}
                      page={page}
                      totalPages={totalPages}
                    />
                  </div>
                </section>
              ) : null}
            </>
          )}
        </>
  );
}

function CategoryRows({
  category,
  categoryIndex,
  packages,
}: {
  category: CategoryForm;
  categoryIndex: number;
  packages: PackageItem[];
}) {
  return (
    <>
      <tr className="border-t border-[#ece6e6] bg-[#faf8f8]" key={`category-${categoryIndex}`}>
        <th className="px-4 py-3 text-sm font-semibold text-[#58715e]" colSpan={packages.length + 1}>
          {category.categoryName}
        </th>
      </tr>
      {category.features.map((feature, featureIndex) => (
        <tr className="border-t border-[#f1eded]" key={`${categoryIndex}-${featureIndex}`}>
          <th className="px-4 py-3 text-sm font-medium text-[#383234]">{feature.featureName}</th>
          {packages.map((item, packageIndex) => (
            <td className="px-4 py-3 text-sm text-[#716a6c]" key={item.id}>
              {feature.packageValues[packageIndex] || "—"}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
