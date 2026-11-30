import { Link } from "react-router-dom";
import { ArrowRight, Heart, Trash2 } from "lucide-react";
import { money } from "../lib/api";
import { useShop } from "../store/shop";

export function Wishlist() {
  const { wishlist, removeWish } = useShop();

  if (wishlist.length === 0) {
    return (
      <div className="container-x flex flex-col items-center py-20 text-center">
        <span className="flex size-20 items-center justify-center rounded-full bg-blush">
          <Heart className="size-8 text-berry" />
        </span>
        <h1 className="mt-5 text-[30px] text-plum">Nothing saved yet</h1>
        <p className="mt-2 max-w-sm text-sm text-mauve">
          Tap the heart on any piece to keep it here for later.
        </p>
        <Link to="/shop" className="btn btn-primary mt-6">
          Find something soft <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="container-x py-8">
      <p className="eyebrow text-cerulean">Saved for later</p>
      <h1 className="mt-1 text-[32px] text-plum sm:text-[42px]">Your wishlist</h1>
      <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 lg:grid-cols-4">
        {wishlist.map((item) => (
          <div key={item.productId} className="group">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-blush">
              <Link to={`/product/${item.slug}`}>
                <img src={item.image} alt={item.name} className="size-full object-cover" />
              </Link>
              <button
                onClick={() => removeWish(item.productId)}
                aria-label="Remove from wishlist"
                className="absolute right-2.5 top-2.5 flex size-8 items-center justify-center rounded-full bg-white/90 text-berry shadow-sm"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
            <Link
              to={`/product/${item.slug}`}
              className="mt-2 block line-clamp-2 text-[13px] font-semibold text-navy hover:text-berry"
            >
              {item.name}
            </Link>
            <p className="mt-0.5 text-sm font-bold text-plum">{money.format(item.price)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
