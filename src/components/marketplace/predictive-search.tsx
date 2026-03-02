"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { LoaderCircle, Search } from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";

import { Input } from "@/components/ui/input";
import { formatPen } from "@/lib/format";
import { cn } from "@/lib/utils";

type SearchSuggestion = {
  id: string;
  slug: string;
  title: string;
  price: number;
  image: string;
  badge: string;
  category: string;
};

type PredictiveSearchProps = {
  placeholder: string;
  className?: string;
  inputClassName?: string;
};

export function PredictiveSearch({
  placeholder,
  className,
  inputClassName,
}: PredictiveSearchProps) {
  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    window.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  useEffect(() => {
    const cleanQuery = query.trim();

    if (cleanQuery.length < 2) {
      setResults([]);
      setIsOpen(false);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        setIsLoading(true);
        const response = await fetch(
          `/api/products/suggest?q=${encodeURIComponent(cleanQuery)}&limit=8`,
          {
            signal: controller.signal,
            cache: "no-store",
          },
        );

        if (!response.ok) {
          throw new Error("Could not load suggestions");
        }

        const suggestions: SearchSuggestion[] = await response.json();
        setResults(suggestions);
        setIsOpen(true);
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          setResults([]);
          setIsOpen(true);
        }
      } finally {
        setIsLoading(false);
      }
    }, 220);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const firstResult = results[0];
    if (firstResult) {
      router.push(`/producto/${firstResult.slug}`);
      setIsOpen(false);
      return;
    }

    router.push(`/catalogo`);
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef} className={cn("relative w-full", className)}>
      <form onSubmit={onSubmit}>
        <Search className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          aria-label="Buscar productos"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => {
            if (results.length > 0) setIsOpen(true);
          }}
          placeholder={placeholder}
          className={cn("pl-9 pr-10", inputClassName)}
        />
        {isLoading ? (
          <LoaderCircle className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        ) : null}
      </form>

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.18 }}
            className="absolute top-full right-0 left-0 z-50 mt-2 overflow-hidden rounded-2xl border border-border/80 bg-background shadow-lg"
          >
            {results.length > 0 ? (
              <ul className="max-h-[340px] overflow-y-auto p-2">
                {results.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/producto/${item.slug}`}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-muted/60"
                    >
                      <div className="relative size-12 overflow-hidden rounded-lg">
                        <Image src={item.image} alt={item.title} fill sizes="48px" className="object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{item.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.category} - {item.badge}
                        </p>
                      </div>
                      <p className="text-sm font-semibold">{formatPen(item.price)}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-4 text-sm text-muted-foreground">
                No encontramos coincidencias para {query.trim()}.
              </div>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

