import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search as SearchIcon } from "lucide-react";
import { api } from "../lib/api";
import type { ProductList } from "../types";
import { ProductCard } from "../components/ProductCard";

const suggestions = ["Muslin", "Jabla", "Swaddle", "Newborn kit", "Sleepsuit", "Combo"];

export function Search() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const [input, setInput] = useState(q);
  const [data, setData] = useState<ProductList | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setInput(q);
    if (!q.trim()) {
      setData(null);
      return;
    }
    setLoading(true);
    api<ProductList>(`/api/products?q=${encodeURIComponent(q)}&limit=48`)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [q]);

  return (
    <div className="container-x py-8">
      <p className="eyebrow text-cerulean">Search</p>
      <h1 className="mt-1 text-[32px] text-plum sm:text-[42px]">
        {q ? `Results for “${q}”` : "What are you looking for?"}
      </h1>

      <form
        className="mt-4 flex max-w-xl items-center gap-2 rounded-full border border-line bg-white p-1.5 pl-4"
        onSubmit={(event) => {
          event.preventDefault();
          setParams(input.trim() ? { q: input.trim() } : {});
        }}
      >
        <SearchIcon className="size-4 text-mauve" />
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Muslin, jabla, swaddle…"
          className="h-9 flex-1 bg-transparent text-sm outline-none placeholder:text-mauve/60"
        />
        <button type="submit" className="btn btn-primary h-9 px-5 text-xs">
          Search
        </button>
      </form>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {suggestions.map((item) => (
          <button
            key={item}
            onClick={() => {
              setInput(item);
              setParams({ q: item });
            }}
            className="rounded-full border border-line bg-white px-3 py-1 text-[11px] font-semibold text-navy/70 hover:border-mauve hover:text-berry"
          >
            {item}
          </button>
        ))}
      </div>

      <div className="mt-7">
        {loading ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="aspect-[4/5] animate-pulse rounded-2xl bg-blush" />
            ))}
          </div>
        ) : !q ? (
          <div className="rounded-2xl border border-line bg-white p-10 text-center">
            <p className="font-display text-2xl text-plum">Search our little world</p>
            <p className="mt-1 text-sm text-mauve">Try “muslin”, “newborn” or “combo”.</p>
            <Link to="/shop" className="btn btn-primary mt-4">
              Browse everything
            </Link>
          </div>
        ) : data && data.items.length > 0 ? (
          <>
            <p className="mb-4 text-xs text-mauve">
              {data.total} {data.total === 1 ? "piece" : "pieces"} found
            </p>
            <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 lg:grid-cols-4">
              {data.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-line bg-white p-10 text-center">
            <p className="font-display text-2xl text-plum">No matches for “{q}”</p>
            <p className="mt-1 text-sm text-mauve">Try a shorter word or browse the whole shop.</p>
            <Link to="/shop" className="btn btn-primary mt-4">
              Shop all
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
