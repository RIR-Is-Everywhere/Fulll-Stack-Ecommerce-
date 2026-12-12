import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { FiMinus, FiPlus, FiTrash2 } from "react-icons/fi";
import { MyContext } from "../../App";
import Button from "../../Components/UI/Button";
import { handleImgError, resolveImageSrc } from "../../utils/resolveImage";

const Checkout = () => {
  const {
    cartItems,
    cartTotal,
    currentUser,
    isAuthenticated,
    openAuthModal,
    placeOrder,
    removeFromCart,
    updateCartQuantity,
  } = useContext(MyContext);
  const [formValues, setFormValues] = useState({
    name: currentUser?.name || "",
    phone: "",
    address: "",
    city: "Dhaka",
    note: "",
    paymentMethod: "Cash on delivery",
    reference: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  const updateField = (field) => (event) => {
    setFormValues((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isAuthenticated) {
      openAuthModal("signin");
      return;
    }

    setIsSubmitting(true);
    const order = await placeOrder({
      delivery: {
        name: formValues.name,
        phone: formValues.phone,
        address: formValues.address,
        city: formValues.city,
        note: formValues.note,
        reference: formValues.reference,
      },
      paymentMethod: formValues.paymentMethod,
    });
    setIsSubmitting(false);

    if (order) {
      setPlacedOrder(order);
    }
  };

  if (placedOrder) {
    return (
      <main className="checkoutPage">
        <div className="container">
          <section className="checkoutCard checkoutSuccess">
            <span className="sectionEyebrow">Order {placedOrder.id}</span>
            <h1>Order placed</h1>
            <p>
              {placedOrder.paymentMethod} for Taka {Number(placedOrder.total).toFixed(2)}. We will
              deliver to {placedOrder.delivery?.address}, {placedOrder.delivery?.city}.
            </p>
            <Link to="/">
              <Button className="cartCheckoutBtn">Continue shopping</Button>
            </Link>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="checkoutPage">
      <div className="container">
        <section className="categoryHero">
          <span className="highlightBadge">Checkout</span>
          <h1>Delivery and payment</h1>
          <p className="categoryHeroSubtitle">
            Confirm where the order should go, then pay with cash on delivery or bKash.
          </p>
        </section>

        {!cartItems.length ? (
          <div className="listingEmpty">
            <p>Your cart is empty.</p>
            <Link to="/">
              <Button className="softActionBtn">Browse products</Button>
            </Link>
          </div>
        ) : (
          <form className="checkoutLayout" onSubmit={handleSubmit}>
            <div className="checkoutCard">
              <h2>Delivery details</h2>
              <div className="checkoutFields">
                <label className="authField">
                  <span>Full name</span>
                  <input value={formValues.name} onChange={updateField("name")} required />
                </label>
                <label className="authField">
                  <span>Phone</span>
                  <input value={formValues.phone} onChange={updateField("phone")} required />
                </label>
                <label className="authField">
                  <span>Address</span>
                  <input value={formValues.address} onChange={updateField("address")} required />
                </label>
                <label className="authField">
                  <span>City</span>
                  <input value={formValues.city} onChange={updateField("city")} required />
                </label>
                <label className="authField">
                  <span>Note</span>
                  <input
                    value={formValues.note}
                    onChange={updateField("note")}
                    placeholder="Gate, floor, or delivery note"
                  />
                </label>
              </div>

              <h2>Payment</h2>
              <div className="paymentChoices">
                {["Cash on delivery", "bKash"].map((method) => (
                  <label key={method}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method}
                      checked={formValues.paymentMethod === method}
                      onChange={updateField("paymentMethod")}
                    />
                    <span>{method}</span>
                  </label>
                ))}
              </div>
              {formValues.paymentMethod === "bKash" ? (
                <label className="authField">
                  <span>bKash reference</span>
                  <input
                    value={formValues.reference}
                    onChange={updateField("reference")}
                    placeholder="Transaction ID"
                    required
                  />
                </label>
              ) : null}
            </div>

            <aside className="checkoutCard">
              <h2>Your cart</h2>
              <div className="checkoutItems">
                {cartItems.map((item) => (
                  <article key={item.id} className="checkoutItem">
                    <img
                      src={resolveImageSrc(item.image)}
                      onError={handleImgError}
                      alt={item.title}
                    />
                    <div>
                      <strong>{item.title}</strong>
                      <span>{item.price}</span>
                      <div className="qtyControl">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                          aria-label={`Decrease ${item.title}`}
                        >
                          <FiMinus />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          aria-label={`Increase ${item.title}`}
                        >
                          <FiPlus />
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="cartRemoveBtn"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.title}`}
                    >
                      <FiTrash2 />
                    </button>
                  </article>
                ))}
              </div>
              <div className="cartDropdownTotal">
                <span>Total</span>
                <strong>Taka {cartTotal.toFixed(2)}</strong>
              </div>
              {!isAuthenticated ? (
                <Button className="cartCheckoutBtn" type="button" onClick={() => openAuthModal("signin")}>
                  Sign in to place order
                </Button>
              ) : (
                <Button className="cartCheckoutBtn" type="submit">
                  {isSubmitting ? "Placing order..." : "Place order"}
                </Button>
              )}
            </aside>
          </form>
        )}
      </div>
    </main>
  );
};

export default Checkout;
