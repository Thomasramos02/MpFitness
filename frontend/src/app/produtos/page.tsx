"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ProductCard } from "@/components/ui/product-card";
import { categories } from "@/lib/products-data";
import { useCatalogProducts } from "@/hooks/use-catalog-products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, SlidersHorizontal, X, Grid3X3, List } from "lucide-react";
import { getProductCategorySlug } from "@/lib/product-categories";

type SortOption =
  | "relevance"
  | "price-asc"
  | "price-desc"
  | "rating"
  | "newest";

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAFAFA]" />}>
      <ProductsPageContent />
    </Suspense>
  );
}

function ProductsPageContent() {
  const searchParams = useSearchParams();
  const { products: catalogProducts, loading, error } = useCatalogProducts();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>(
    [],
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [sortBy, setSortBy] = useState<SortOption>("relevance");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(false);
  const [showOnlyCombo, setShowOnlyCombo] = useState(false);

  useEffect(() => {
    const categoryParam = searchParams.get("categoria");
    if (categoryParam) {
      setSelectedCategories([getProductCategorySlug(categoryParam)]);
    } else {
      setSelectedCategories([]);
    }
  }, [searchParams]);

  const availableBrands = useMemo(() => {
    return Array.from(
      new Set(catalogProducts.map((product) => product.brand)),
    ).sort((a, b) => a.localeCompare(b));
  }, [catalogProducts]);

  const categoryFilters = useMemo(() => {
    return categories.map((category) => ({
      ...category,
      count:
        category.id === "geral"
          ? catalogProducts.length
          : catalogProducts.filter(
              (product) => product.category === category.id,
            ).length,
    }));
  }, [catalogProducts]);

  const filteredProducts = useMemo(() => {
    let result = catalogProducts.filter((product) => {
      // Search
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (
          !product.name.toLowerCase().includes(query) &&
          !product.brand.toLowerCase().includes(query) &&
          !product.description.toLowerCase().includes(query)
        ) {
          return false;
        }
      }

      // Category
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes("geral") &&
        !selectedCategories.includes(product.category)
      ) {
        return false;
      }

      // Subcategory
      if (
        selectedSubcategories.length > 0 &&
        !selectedSubcategories.includes(product.subcategory)
      ) {
        return false;
      }

      // Brand
      if (
        selectedBrands.length > 0 &&
        !selectedBrands.includes(product.brand)
      ) {
        return false;
      }

      // Price
      if (product.price < priceRange[0] || product.price > priceRange[1]) {
        return false;
      }

      // Combo Filter
      if (showOnlyCombo && !product.isCombo) {
        return false;
      }

      return true;
    });

    // Sort
    switch (sortBy) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
        result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
        break;
    }

    return result;
  }, [
    catalogProducts,
    searchQuery,
    selectedCategories,
    selectedSubcategories,
    selectedBrands,
    priceRange,
    sortBy,
    showOnlyCombo,
  ]);

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((c) => c !== categoryId)
        : [...prev, categoryId],
    );
    setSelectedSubcategories([]);
  };

  const toggleSubcategory = (subcategory: string) => {
    setSelectedSubcategories((prev) =>
      prev.includes(subcategory)
        ? prev.filter((s) => s !== subcategory)
        : [...prev, subcategory],
    );
  };

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand],
    );
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategories([]);
    setSelectedSubcategories([]);
    setSelectedBrands([]);
    setPriceRange([0, 10000]);
    setSortBy("relevance");
    setShowOnlyCombo(false);
  };

  const hasActiveFilters =
    searchQuery ||
    selectedCategories.length > 0 ||
    selectedSubcategories.length > 0 ||
    selectedBrands.length > 0 ||
    priceRange[0] > 0 ||
    priceRange[1] < 10000 ||
    showOnlyCombo;

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Categories */}
      <div>
        <h3 className="font-semibold mb-3">Categorias</h3>
        <div className="space-y-2">
          {categoryFilters.map((category) => (
            <label
              key={category.id}
              className="flex items-center gap-2 cursor-pointer"
            >
              <Checkbox
                checked={selectedCategories.includes(category.id)}
                onCheckedChange={() => toggleCategory(category.id)}
              />
              <span className="text-sm">{category.name}</span>
              <span className="text-xs text-gray-400 ml-auto">
                ({category.count})
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Combo Filter */}
      <div>
        <label className="flex items-center gap-2 cursor-pointer">
          <Checkbox
            checked={showOnlyCombo}
            onCheckedChange={(checked) => setShowOnlyCombo(checked as boolean)}
          />
          <span className="text-sm font-medium">🎁 Mostrar apenas Combos</span>
        </label>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="font-semibold mb-3">Faixa de Preco</h3>
        <Slider
          value={priceRange}
          onValueChange={setPriceRange}
          max={10000}
          step={50}
          className="mb-2"
        />
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>R$ {priceRange[0]}</span>
          <span>R$ {priceRange[1]}</span>
        </div>
      </div>

      {/* Brands */}
      <div>
        <h3 className="font-semibold mb-3">Marcas</h3>
        <div className="space-y-2 max-h-40 overflow-y-auto">
          {availableBrands.map((brand) => (
            <label
              key={brand}
              className="flex items-center gap-2 cursor-pointer"
            >
              <Checkbox
                checked={selectedBrands.includes(brand)}
                onCheckedChange={() => toggleBrand(brand)}
              />
              <span className="text-sm">{brand}</span>
            </label>
          ))}
        </div>
      </div>

      {hasActiveFilters && (
        <Button variant="outline" className="w-full" onClick={clearFilters}>
          <X className="h-4 w-4 mr-2" />
          Limpar Filtros
        </Button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-[#FAFAFA]">
        {/* Hero Banner */}
        <div className="bg-[#000000] text-white py-12 md:py-16">
          <div className="container mx-auto px-4">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              Nossos Produtos
            </h1>
            <p className="text-gray-400">
              Encontre tudo o que voce precisa para sua jornada fitness
            </p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8 md:py-10">
          {error && (
            <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-amber-800">
              Nao foi possivel carregar produtos da API.
            </div>
          )}

          {/* Search and Sort Bar */}
          <div className="mb-6 flex flex-col gap-4 xl:flex-row">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Buscar produtos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-12 border-[#E0E0E0] bg-white pl-10"
              />
            </div>

            {/* Mobile Filter Button */}
            <Sheet open={showFilters} onOpenChange={setShowFilters}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  className="h-12 border-[#E0E0E0] bg-white md:hidden"
                >
                  <SlidersHorizontal className="h-5 w-5 mr-2" />
                  Filtros
                  {hasActiveFilters && (
                    <span className="ml-2 bg-[#FFC107] text-black text-xs px-2 py-0.5 rounded-full">
                      Ativos
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-75"
                aria-describedby={undefined}
              >
                <SheetTitle className="mb-4">Filtros</SheetTitle>
                <FilterContent />
              </SheetContent>
            </Sheet>

            {/* Sort */}
            <Select
              value={sortBy}
              onValueChange={(value: SortOption) => setSortBy(value)}
            >
              <SelectTrigger className="h-12 w-full border-[#E0E0E0] bg-white md:w-55">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="relevance">Relevancia</SelectItem>
                <SelectItem value="price-asc">Menor Preco</SelectItem>
                <SelectItem value="price-desc">Maior Preco</SelectItem>
                <SelectItem value="rating">Melhor Avaliacao</SelectItem>
                <SelectItem value="newest">Mais Recentes</SelectItem>
              </SelectContent>
            </Select>

            {/* View Mode */}
            <div className="hidden items-center gap-2 rounded-xl border border-[#E0E0E0] bg-white p-1 md:flex">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded ${viewMode === "grid" ? "bg-[#FFC107]" : ""}`}
              >
                <Grid3X3 className="h-5 w-5" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded ${viewMode === "list" ? "bg-[#FFC107]" : ""}`}
              >
                <List className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
            {/* Desktop Filters Sidebar */}
            <aside className="hidden lg:block">
              <div className="sticky top-28 rounded-3xl border border-[#EEEEEE] bg-white p-6 shadow-sm">
                <h2 className="font-bold text-lg mb-4">Filtros</h2>
                <FilterContent />
              </div>
            </aside>

            {/* Products Grid */}
            <div className="flex-1">
              {/* Results count */}
              <div className="mb-4 text-sm text-gray-600">
                {loading
                  ? "Carregando produtos..."
                  : `${filteredProducts.length} produto(s) encontrado(s)`}
              </div>

              {/* Active Filters Tags */}
              {hasActiveFilters && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {selectedCategories.map((cat) => (
                    <span
                      key={cat}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-[#FFC107] text-black text-sm rounded-full"
                    >
                      {categories.find((c) => c.id === cat)?.name}
                      <button onClick={() => toggleCategory(cat)}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  {selectedBrands.map((brand) => (
                    <span
                      key={brand}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-gray-200 text-sm rounded-full"
                    >
                      {brand}
                      <button onClick={() => toggleBrand(brand)}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {!loading && filteredProducts.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500 mb-4">
                    Nenhum produto encontrado
                  </p>
                  <Button onClick={clearFilters}>Limpar Filtros</Button>
                </div>
              ) : (
                <div
                  className={
                    viewMode === "grid"
                      ? "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
                      : "flex flex-col gap-4"
                  }
                >
                  {loading
                    ? Array.from({ length: 8 }).map((_, index) => (
                        <div
                          key={`skeleton-${index}`}
                          className="h-105 rounded-2xl border border-[#EEEEEE] bg-white p-4"
                        >
                          <div className="h-55 w-full animate-pulse rounded-xl bg-gray-200" />
                          <div className="mt-4 h-4 w-1/3 animate-pulse rounded bg-gray-200" />
                          <div className="mt-2 h-5 w-4/5 animate-pulse rounded bg-gray-200" />
                          <div className="mt-4 h-4 w-1/2 animate-pulse rounded bg-gray-200" />
                          <div className="mt-6 h-8 w-2/3 animate-pulse rounded bg-gray-200" />
                        </div>
                      ))
                    : filteredProducts.map((product) => (
                        <ProductCard
                          key={product.id}
                          id={product.id}
                          name={product.name}
                          brand={product.brand}
                          price={product.price}
                          originalPrice={product.originalPrice}
                          image={product.image}
                          rating={product.rating}
                          reviews={product.reviews}
                          discount={product.discount}
                          isNew={product.isNew}
                          isCombo={product.isCombo}
                        />
                      ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
