import { useContext, useMemo } from "react";
import { MyContext } from "../../App";
import ShopListing from "../ShopListing";
import { searchableProducts } from "../Categories/categoryProducts";

const Wishlist = () => {
  const { wishlistIds } = useContext(MyContext);
  const products = useMemo(
    () => searchableProducts.filter((product) => wishlistIds.includes(product.id)),
    [wishlistIds]
  );

  return (
    <ShopListing
      eyebrow="Saved"
      title="Your saved products"
      subtitle="Items you marked with the heart stay on this device."
      products={products}
      emptyText="Save a product with the heart icon and it will show up here."
    />
  );
};

export default Wishlist;
