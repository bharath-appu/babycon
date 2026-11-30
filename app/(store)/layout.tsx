import { SiteHeader } from "@/components/store/site-header";
import { SiteFooter } from "@/components/store/site-footer";
import { StoreProviders } from "@/components/store/store-providers";
import { JsonLd } from "@/components/seo/json-ld";
import { getActiveCategories, getAllCollections } from "@/lib/catalog";

export const instant = false;

const base = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Babycon",
  url: base,
  logo: `${base}/icon.svg`,
  email: "hello@babycon.in",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Chennai",
    addressRegion: "Tamil Nadu",
    addressCountry: "IN",
  },
};

const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Babycon",
  url: base,
  potentialAction: {
    "@type": "SearchAction",
    target: `${base}/search?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [categories, collections] = await Promise.all([
    getActiveCategories(),
    getAllCollections(),
  ]);

  return (
    <StoreProviders>
      <JsonLd data={[organization, website]} />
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
