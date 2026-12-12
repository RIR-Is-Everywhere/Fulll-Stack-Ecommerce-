import React from "react";
import CategoryPage from "../CategoryPage";
import { breadsBakeryProducts } from "../categoryProducts";

const BreadsBakery = () => {
  return (
    <CategoryPage
      title="Breads & Bakery"
      subtitle="Warm bakery visuals, richer hover details, and better product focus for every shelf."
      products={breadsBakeryProducts}
      accent="Fresh baked"
      heroImage="https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=1200&auto=format&fit=crop"
    />
  );
};

export default BreadsBakery;
