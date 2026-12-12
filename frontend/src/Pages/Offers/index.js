import ShopListing from "../ShopListing";
import { searchableProducts } from "../Categories/categoryProducts";

const offerProducts = searchableProducts.filter(
  (product) => product.oldPrice || product.discount || product.tag
);

const Offers = () => (
  <ShopListing
    eyebrow="Offers"
    title="This week’s deals"
    subtitle="Sale prices, fresh tags, and popular pantry picks in one place."
    products={offerProducts}
    emptyText="No offers are listed right now."
  />
);

export default Offers;
