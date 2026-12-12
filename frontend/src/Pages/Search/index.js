import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import ShopListing from "../ShopListing";
import { searchableProducts } from "../Categories/categoryProducts";

const normalize = (value = "") => value.toLowerCase().replace(/\s+/g, " ").trim();

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";

  const products = useMemo(() => {
    const normalizedQuery = normalize(query);
    if (!normalizedQuery) {
      return [];
    }

    return searchableProducts.filter((product) =>
      [product.title, product.categoryName, product.size, product.tag]
        .filter(Boolean)
        .some((field) => normalize(field).includes(normalizedQuery))
    );
  }, [query]);

  return (
    <ShopListing
      eyebrow="Search"
      title={query ? `Results for “${query}”` : "Search products"}
      subtitle={
        query
          ? `${products.length} match${products.length === 1 ? "" : "es"} across the catalog.`
          : "Type a product or category in the header search."
      }
      products={products}
      emptyText="No products matched that search."
    />
  );
};

export default SearchResults;
