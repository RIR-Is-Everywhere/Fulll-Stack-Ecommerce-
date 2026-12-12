import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiClock,
  FiGift,
  FiShield,
  FiTruck,
} from "react-icons/fi";
import { PiSparkleFill } from "react-icons/pi";
import HomeBanner from "../../Components/HomeBanner";
import Button from "../../Components/UI/Button";
import ProductCard from "../../Components/ProductCard";
import ProductQuickView from "../../Components/ProductQuickView";
import {
  allCategoryProducts,
  beveragesProducts,
  breadsBakeryProducts,
  breakfastDairyProducts,
  fruitsVegetablesProducts,
  groceryProducts,
  meatsSeafoodProducts,
} from "../Categories/categoryProducts";
import { handleImgError, resolveImageSrc } from "../../utils/resolveImage";

const categoryStraps = [
  "Farm fresh vegetables",
  "Flash meat deals",
  "Breakfast essentials",
  "Bakery every morning",
  "Cold drinks and tea",
];

const promiseCards = [
  {
    icon: <FiTruck />,
    title: "Fast delivery",
    text: "Same-day delivery zones with smoother checkout.",
  },
  {
    icon: <FiGift />,
    title: "Weekly promos",
    text: "High-contrast offer strips that feel more alive.",
  },
  {
    icon: <FiShield />,
    title: "Trusted quality",
    text: "Fresh stock callouts and clearer product actions.",
  },
  {
    icon: <FiClock />,
    title: "Quick view shopping",
    text: "Customers can preview products without losing context.",
  },
];

const highlightPromos = [
  {
    title: "Fresh kitchen picks",
    text: "Seasonal produce, breakfast staples, and pantry basics in one polished view.",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1200&auto=format&fit=crop",
    label: "Editor selection",
    path: "/category/fruits-vegetables",
  },
  {
    title: "Weekend bakery mood",
    text: "Soft gradients, warm photography, and layered straps give the page more energy.",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=1200&auto=format&fit=crop",
    label: "Limited drop",
    path: "/category/breads-bakery",
  },
];

const categoryHighlights = [
  {
    title: "Vegetables",
    text: "Daily essentials from the market.",
    stat: "15+ items",
    image: fruitsVegetablesProducts[0]?.image,
    path: "/category/fruits-vegetables",
  },
  {
    title: "Meats",
    text: "Fresh cuts and seafood choices.",
    stat: "12 curated deals",
    image: meatsSeafoodProducts[0]?.image,
    path: "/category/meats-seafood",
  },
  {
    title: "Breakfast",
    text: "Milk, eggs, honey, and more.",
    stat: "10 breakfast picks",
    image: breakfastDairyProducts[0]?.image,
    path: "/category/breakfast-dairy",
  },
  {
    title: "Grocery",
    text: "Rice, oil, dal, and pantry winners.",
    stat: "8 staples",
    image: groceryProducts[0]?.image,
    path: "/category/grocery",
  },
];

const Home = () => {
  const [activeProduct, setActiveProduct] = useState(null);

  const featuredProducts = useMemo(
    () => allCategoryProducts.slice(0, 8),
    []
  );
  const newArrivals = useMemo(
    () =>
      [
        ...beveragesProducts.slice(0, 2),
        ...breadsBakeryProducts.slice(0, 2),
        ...groceryProducts.slice(0, 2),
        ...breakfastDairyProducts.slice(0, 2),
      ].slice(0, 8),
    []
  );

  return (
    <>
      <HomeBanner />

      <section className="shopStrapBand">
        <div className="container">
          <div className="shopStrapScroller">
            {categoryStraps.map((strap) => (
              <span key={strap} className="shopStrapItem">
                <PiSparkleFill />
                {strap}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="storePromiseSection py-5">
        <div className="container">
          <div className="row g-4">
            {promiseCards.map((card) => (
              <div key={card.title} className="col-md-6 col-xl-3">
                <article className="promiseCard h-100">
                  <span className="promiseIcon">{card.icon}</span>
                  <h3>{card.title}</h3>
                  <p>{card.text}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="highlightPromoSection pb-4">
        <div className="container">
          <div className="row g-4">
            {highlightPromos.map((promo) => (
              <div key={promo.title} className="col-lg-6">
                <article className="highlightPromoCard">
                  <img
                    src={resolveImageSrc(promo.image)}
                    onError={handleImgError}
                    alt={promo.title}
                  />
                  <div className="highlightPromoContent">
                    <span className="highlightBadge">
                      {promo.label}
                    </span>
                    <h3>{promo.title}</h3>
                    <p>{promo.text}</p>
                    <Link to={promo.path}>
                      <Button className="softActionBtn">
                      Shop collection <FiArrowRight />
                      </Button>
                    </Link>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="featuredShelfSection py-4">
        <div className="container">
          <div className="sectionHeaderWrap">
            <div>
              <span className="sectionEyebrow">Popular right now</span>
              <h2>Featured shelves with stronger hover actions</h2>
              <p>
                Cleaner cards, quicker product previews, and more visual hierarchy
                across the shopping experience.
              </p>
            </div>
            <Link to="/category/grocery">
              <Button className="softActionBtn">
              Browse all <FiArrowRight />
              </Button>
            </Link>
          </div>

          <div className="row g-4 align-items-stretch">
            <div className="col-lg-4 col-xl-3">
              <aside className="featureShowcaseCard h-100">
                <span className="sectionEyebrow">Store upgrade</span>
                <h3>Shop products faster</h3>
                <p>
                  Brighter cards, quick view, and clearer actions make browsing
                  feel easier and cleaner.
                </p>
                <div className="featureShowcaseStats">
                  <div>
                    <strong>40+</strong>
                    <span>items visible</span>
                  </div>
                  <div>
                    <strong>Quick</strong>
                    <span>product preview</span>
                  </div>
                </div>
              </aside>
            </div>

            <div className="col-lg-8 col-xl-9">
              <div className="productShowcaseGrid">
                {featuredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onQuickView={setActiveProduct}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="categorySpotlightSection py-4">
        <div className="container">
          <div className="sectionHeaderWrap compact">
            <div>
              <span className="sectionEyebrow">Shop by mood</span>
              <h2>Category straps across the whole view</h2>
            </div>
          </div>

          <div className="row g-4">
            {categoryHighlights.map((item) => (
              <div key={item.title} className="col-sm-6 col-xl-3">
                <Link to={item.path} className="categorySpotlightCard h-100">
                  <div className="categorySpotlightMedia">
                    <img
                      src={resolveImageSrc(item.image)}
                      onError={handleImgError}
                      alt={item.title}
                    />
                  </div>
                  <div className="categorySpotlightContent">
                    <span>{item.stat}</span>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="newArrivalSection py-5">
        <div className="container">
          <div className="sectionHeaderWrap">
            <div>
              <span className="sectionEyebrow">New arrivals</span>
              <h2>Fresh cards with quick view built in</h2>
              <p>These compact tiles keep the page lively while staying easy to scan.</p>
            </div>
          </div>

          <div className="productShowcaseGrid compactGrid">
            {newArrivals.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setActiveProduct}
                variant="compact"
              />
            ))}
          </div>
        </div>
      </section>

      <ProductQuickView product={activeProduct} onClose={() => setActiveProduct(null)} />
    </>
  );
};

export default Home;
