import React from "react";
import CategoryPage from "../CategoryPage";
import { groceryProducts } from "../categoryProducts";

const Grocery = () => {
  return (
    <CategoryPage
      title="Grocery"
      subtitle="Daily pantry staples now displayed with bolder offer strips and more polished product cards."
      products={groceryProducts}
      accent="Pantry hero"
      heroImage="https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?q=80&w=1200&auto=format&fit=crop"
    />
  );
};

export default Grocery;
