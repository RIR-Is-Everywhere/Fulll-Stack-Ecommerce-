import { useContext } from "react";
import { FiEye, FiHeart } from "react-icons/fi";
import { IoMdStar, IoMdStarHalf } from "react-icons/io";
import Button from "../UI/Button";
import { handleImgError, resolveImageSrc } from "../../utils/resolveImage";
import { MyContext } from "../../App";

const ProductCard = ({
  product,
  onQuickView,
  variant = "grid",
  showQuickViewButton = true,
}) => {
  const { addToCart, toggleWishlist, wishlistIds } = useContext(MyContext);
  const isSaved = wishlistIds.includes(product.id);

  return (
    <article className={`shopProductCard ${variant === "compact" ? "compact" : ""}`}>
      <div className="productHoverActions">
        <button
          type="button"
          className="productIconBtn"
          onClick={() => onQuickView?.(product)}
          aria-label={`Quick view ${product.title}`}
        >
          <FiEye />
        </button>
        <button
          type="button"
          className={`productIconBtn ${isSaved ? "saved" : ""}`}
          onClick={() => toggleWishlist(product)}
          aria-label={`${isSaved ? "Remove" : "Save"} ${product.title}`}
        >
          <FiHeart />
        </button>
      </div>

      <div className="productBadgeGroup">
        {product.discount ? <span className="discountBadge">{product.discount}</span> : null}
        {product.tag ? <span className="typeBadge">{product.tag}</span> : null}
      </div>

      <div className="productImageWrap">
        <img
          src={resolveImageSrc(product.image)}
          loading="lazy"
          decoding="async"
          onError={handleImgError}
          alt={product.title}
          className="productImage"
        />
      </div>

      <p className="productMetaLine">{product.size || product.stock || "Fresh stock"}</p>
      <h4 className="productTitle">{product.title}</h4>

      <div className="productRating">
        <IoMdStar />
        <IoMdStar />
        <IoMdStar />
        <IoMdStar />
        <IoMdStarHalf />
        <span>4.8</span>
      </div>

      <div className="productPriceRow">
        {product.oldPrice ? <span className="oldPrice">{product.oldPrice}</span> : null}
        {product.price ? <span className="currentPrice">{product.price}</span> : null}
      </div>

      <div className="gridProductActions">
        {showQuickViewButton ? (
          <Button className="productQuickViewBtn" onClick={() => onQuickView?.(product)}>
            Quick view
          </Button>
        ) : null}
        <Button className="productActionBtn" onClick={() => addToCart(product)}>
          Add to cart
        </Button>
      </div>
    </article>
  );
};

export default ProductCard;
