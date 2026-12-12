import { useState } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../../Components/ProductCard";
import ProductQuickView from "../../Components/ProductQuickView";
import Button from "../../Components/UI/Button";

const ShopListing = ({
  eyebrow = "Shop",
  title,
  subtitle,
  products,
  emptyText = "Nothing to show here yet.",
}) => {
  const [activeProduct, setActiveProduct] = useState(null);

  return (
    <main className="categoryPage">
      <div className="container">
        <section className="categoryHero">
          <span className="highlightBadge">{eyebrow}</span>
          <h1>{title}</h1>
          {subtitle ? <p className="categoryHeroSubtitle">{subtitle}</p> : null}
        </section>

        {products.length ? (
          <section className="categoryContentSection">
            <div className="productShowcaseGrid">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={setActiveProduct}
                />
              ))}
            </div>
          </section>
        ) : (
          <div className="listingEmpty">
            <p>{emptyText}</p>
            <Link to="/">
              <Button className="softActionBtn">Back to the shop</Button>
            </Link>
          </div>
        )}
      </div>
      <ProductQuickView product={activeProduct} onClose={() => setActiveProduct(null)} />
    </main>
  );
};

export default ShopListing;
