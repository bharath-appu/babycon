import { SiteHeader } from "@/components/store/site-header";
import { SiteFooter } from "@/components/store/site-footer";
import { StoreProviders } from "@/components/store/store-providers";
import { getActiveCategories, getAllCollections } from "@/lib/catalog";

export const instant = false;

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [categories, collections] = await Promise.all([
    getActiveCategories(),
    getAllCollections(),
  ]);

  return (
    <StoreProviders>
      <div className="flex min-h-svh flex-col bg-cream">
        <SiteHeader
          categories={categories.map((category) => ({ name: category.name, slug: category.slug }))}
          collections={collections.map((collection) => ({ name: collection.name, slug: collection.slug }))}
        />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </div>
    </StoreProviders>
  );
}
