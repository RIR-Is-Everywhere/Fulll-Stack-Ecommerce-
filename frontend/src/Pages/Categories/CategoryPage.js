import { useEffect, useMemo, useRef, useState } from "react";
import { FiFilter, FiShoppingBag, FiTruck } from "react-icons/fi";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../../Components/ProductCard";
import ProductQuickView from "../../Components/ProductQuickView";
import { handleImgError, resolveImageSrc } from "../../utils/resolveImage";

const CategoryPage = ({
  title,
  subtitle,
  products,
  accent = "Fresh picks",
  heroImage,
}) => {
  const [activeProduct, setActiveProduct] = useState(null);
  const [activeFilter, setActiveFilter] = useState("All");
  const [highlightedProductId, setHighlightedProductId] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const lastFocusedProductIdRef = useRef(null);

  const filterPills = useMemo(() => {
    const sizes = [...new Set(products.map((product) => product.size).filter(Boolean))].slice(0, 4);
    return ["All", "On sale", ...sizes];
  }, [products]);

  const visibleProducts = useMemo(() => {
    if (activeFilter === "All") {
      return products;
    }

    if (activeFilter === "On sale") {
      return products.filter((product) => product.oldPrice || product.discount);
    }

    return products.filter((product) => product.size === activeFilter);
  }, [activeFilter, products]);

  const leadProduct = products[0];
  const sidebarProducts = products.slice(0, 3);

  useEffect(() => {
    const focusProductId = searchParams.get("item");

    if (!focusProductId || lastFocusedProductIdRef.current === focusProductId) {
      return;
    }

    const matchedProduct = products.find((product) => product.id === focusProductId);

    if (!matchedProduct) {
      return;
    }

    lastFocusedProductIdRef.current = focusProductId;

    const timer = window.setTimeout(() => {
      const targetElement = document.getElementById(`product-${focusProductId}`);

      if (targetElement) {
        targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
        setHighlightedProductId(focusProductId);
      }
    }, 180);

    const clearHighlightTimer = window.setTimeout(() => {
      setHighlightedProductId(null);
      setSearchParams((currentParams) => {
        const nextParams = new URLSearchParams(currentParams);
        nextParams.delete("item");
        return nextParams;
      }, { replace: true });
    }, 2600);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(clearHighlightTimer);
    };
  }, [products, searchParams, setSearchParams]);

  useEffect(() => {
    if (!searchParams.get("item")) {
      lastFocusedProductIdRef.current = null;
    }
  }, [searchParams]);

  return (
    <main className="categoryPage">
      <div className="container">
        <section className="categoryHero">
          <div className="row g-4 align-items-center">
            <div className="col-lg-7">
              <span className="highlightBadge">
                {accent}
              </span>
              <h1>{title}</h1>
              <p className="categoryHeroSubtitle">{subtitle}</p>

              <div className="categoryHeroStats">
                <span>
                  <FiShoppingBag /> {visibleProducts.length} products
                </span>
                <span>
                  <FiTruck /> Same day slots
                </span>
                <span>
                  <FiFilter /> Quick filters
                </span>
              </div>

              <div className="categoryFilterStrap">
                {filterPills.map((pill) => (
                  <button
                    key={pill}
                    type="button"
                    className={activeFilter === pill ? "active" : ""}
                    onClick={() => setActiveFilter(pill)}
                  >
                    {pill}
                  </button>
                ))}
              </div>
            </div>

            <div className="col-lg-5">
              <div className="categoryHeroVisual">
                <img
                  src={resolveImageSrc(heroImage || leadProduct?.image)}
                  onError={handleImgError}
                  alt={title}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="categoryContentSection">
          <div className="row g-4">
            <div className="col-xl-3">
              <aside className="categorySidebar">
                <article className="categoryOfferCard">
                  <span className="sectionEyebrow">Offer strip</span>
                  <h3>Quick view and hover actions are now consistent</h3>
                  <p>
                    Product cards open faster preview details and carry stronger visual
                    hierarchy for shopping.
                  </p>
                </article>

                <div className="categoryMiniList">
                  {sidebarProducts.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      className="categoryMiniItem"
                      onClick={() => setActiveProduct(product)}
                    >
                      <img
                        src={resolveImageSrc(product.image)}
                        onError={handleImgError}
                        alt={product.title}
                      />
                      <div>
                        <strong>{product.title}</strong>
                        <span>{product.price}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </aside>
            </div>

            <div className="col-xl-9">
              <div className="sectionHeaderWrap compact mb-4">
                <div>
                  <span className="sectionEyebrow">Collection</span>
                  <h2>{title} picks</h2>
                </div>
              </div>

              {visibleProducts.length ? (
              <div className="productShowcaseGrid">
                {visibleProducts.map((product) => (
                  <div
                    key={product.id}
                    id={`product-${product.id}`}
                    className={`productSearchTarget ${highlightedProductId === product.id ? "active" : ""}`}
                  >
                    <ProductCard
                      product={product}
                      onQuickView={setActiveProduct}
                    />
                  </div>
                ))}
              </div>
              ) : (
                <p className="listingEmpty">No products match that filter.</p>
              )}
            </div>
          </div>
        </section>
      </div>

      <ProductQuickView product={activeProduct} onClose={() => setActiveProduct(null)} />
    </main>
  );
};

export default CategoryPage;
