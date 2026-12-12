import React from "react";
import CategoryPage from "../CategoryPage";
import { meatsSeafoodProducts } from "../categoryProducts";

const MeatsSeafood = () => {
  return (
    <CategoryPage
      title="Meats & Seafood"
      subtitle="Fresh cuts and seafood deals presented with stronger hover actions and quick product previews."
      products={meatsSeafoodProducts}
      accent="Chef ready"
      heroImage="https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?q=80&w=1200&auto=format&fit=crop"
    />
  );
};

export default MeatsSeafood;
