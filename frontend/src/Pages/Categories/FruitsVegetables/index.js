import React from "react";
import CategoryPage from "../CategoryPage";
import { fruitsVegetablesProducts } from "../categoryProducts";

const FruitsVegetables = () => {
  return (
    <CategoryPage
      title="Fruits & Vegetables"
      subtitle="Farm-fresh produce with brighter cards, faster previews, and a cleaner market feel."
      products={fruitsVegetablesProducts}
      accent="Garden fresh"
      heroImage="https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=1200&auto=format&fit=crop"
    />
  );
};

export default FruitsVegetables;
