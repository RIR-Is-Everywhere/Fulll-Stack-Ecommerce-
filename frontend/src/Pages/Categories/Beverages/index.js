import React from "react";
import CategoryPage from "../CategoryPage";
import { beveragesProducts } from "../categoryProducts";

const Beverages = () => {
  return (
    <CategoryPage
      title="Beverages"
      subtitle="Tea, coffee, and cold drinks with cleaner cards and quicker product discovery."
      products={beveragesProducts}
      accent="Sip worthy"
      heroImage="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=1200&auto=format&fit=crop"
    />
  );
};

export default Beverages;
