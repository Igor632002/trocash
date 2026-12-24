"use client";

import { CategoryCard } from "@/components/CategoryCard";
import { CategoryNav } from "@/components/CategoryNav";
import { useCategories } from "@/lib/hooks/useCategories";
import type { HomePageContent, HomePageCategory, LangCode } from "@/lib/uiResources";

type CategoryCatalogProps = {
  content: HomePageContent;
  lang: LangCode;
};

export function CategoryCatalog({ content, lang }: CategoryCatalogProps) {
  const { categoriesList } = useCategories();

  const categorySlugs: Partial<Record<HomePageCategory["kind"], string>> = {};
  content.categories.forEach((category) => {
    const databaseCategory = categoriesList.find((item) => item.slug === category.kind);
    if (databaseCategory?.slug) categorySlugs[category.kind] = databaseCategory.slug;
  });

  const categoriesWithSlugs = content.categories.flatMap((category) => {
    const categorySlug = categorySlugs[category.kind];
    return categorySlug ? [{ category, categorySlug }] : [];
  });

  return (
    <>
      <CategoryNav labels={content.categoriesNav} categorySlugs={categorySlugs} lang={lang} />
      <div className="category-grid">
        {categoriesWithSlugs.map(({ category, categorySlug }) => (
          <CategoryCard
            key={category.kind}
            category={category}
            categorySlug={categorySlug}
            buttonLabel={content.categoryButtonLabel}
            lang={lang}
          />
        ))}
      </div>
    </>
  );
}
