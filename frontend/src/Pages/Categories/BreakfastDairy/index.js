import React from "react";
import CategoryPage from "../CategoryPage";
import { breakfastDairyProducts } from "../categoryProducts";

const BreakfastDairy = () => {
  return (
    <CategoryPage
      title="Breakfast & Dairy"
      subtitle="Milk, eggs, honey, and morning essentials in a softer, more attractive shelf layout."
      products={breakfastDairyProducts}
      accent="Morning table"
      heroImage="https://images.unsplash.com/photo-1517448931760-9bf4414148c5?q=80&w=1200&auto=format&fit=crop"
    />
  );
};

export default BreakfastDairy;
