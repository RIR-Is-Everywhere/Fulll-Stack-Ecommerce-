import { useContext } from "react";
import { FiHeart, FiTruck, FiX } from "react-icons/fi";
import { IoMdStar, IoMdStarHalf } from "react-icons/io";
import Button from "../UI/Button";
import { handleImgError, resolveImageSrc } from "../../utils/resolveImage";
import { MyContext } from "../../App";

const ProductQuickView = ({ product, onClose }) => {
  const { addToCart, toggleWishlist, wishlistIds } = useContext(MyContext);

  if (!product || !product.id) {
    return null;
  }

  const isSaved = wishlistIds.includes(product.id);

  return (
    <div className="productQuickViewOverlay" onClick={onClose}>
      <div
        className="productQuickViewModal"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="quickViewCloseBtn" onClick={onClose}>
          <FiX />
        </button>

        <div className="quickViewLayout">
          <div className="quickViewVisual">
            <div className="quickViewImageWrap">
              <img
                src={resolveImageSrc(product.image)}
                onError={handleImgError}
                alt={product.title}
                className="quickViewImage"
              />
            </div>

            <div className="quickViewBenefitStrip">
              <span>
                <FiTruck /> Fast delivery
              </span>
              <span>Fresh stock daily</span>
            </div>
          </div>

          <div className="quickViewContent">
            <div className="productBadgeGroup quickViewBadges">
              {product.discount ? (
                <span className="discountBadge">{product.discount}</span>
              ) : null}
              {product.tag ? <span className="typeBadge">{product.tag}</span> : null}
            </div>

            <h3>{product.title}</h3>
            <p className="quickViewStock">{product.size || product.stock || "In stock"}</p>

            <div className="productRating quickViewRating">
              <IoMdStar />
              <IoMdStar />
              <IoMdStar />
              <IoMdStar />
              <IoMdStarHalf />
              <span>4.8 rating</span>
            </div>

            <div className="quickViewPriceRow">
              {product.oldPrice ? <span className="oldPrice">{product.oldPrice}</span> : null}
              <strong>{product.price}</strong>
            </div>

            <p className="quickViewDescription">
              Hand-picked for quality and packed for quick delivery. This quick view
              keeps the most important details visible so customers can shop faster.
            </p>

            <div className="quickViewActions">
              <Button
                className="productActionBtn"
                onClick={() => {
                  addToCart(product);
                  onClose?.();
                }}
              >
                Add to cart
              </Button>
              <button
                type="button"
                className={`productIconBtn quickViewWishBtn ${isSaved ? "saved" : ""}`}
                onClick={() => toggleWishlist(product)}
                aria-label={`${isSaved ? "Remove" : "Save"} ${product.title}`}
              >
                <FiHeart />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductQuickView;
