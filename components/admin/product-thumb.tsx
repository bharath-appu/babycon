import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { cn } from "cn";

type ProductThumbProps = {
  url?: string | null;
  alt: string;
  className?: string;
};

export function ProductThumb({ url, alt, className }: ProductThumbProps) {
  return (
    <div
      className={cn(
        "relative size-10 shrink-0 overflow-hidden rounded-md bg-sand",
        className
      )}
    >
      {url ? (
        <Image
          src={url}
          alt={alt}
          fill
          sizes="(max-width: 640px) 40px, 56px"
          className="object-cover"
        />
      ) : (
        <ImageIcon
          className="absolute inset-0 m-auto size-4 text-muted-foreground/50"
          aria-hidden
        />
      )}
    </div>
  );
}
