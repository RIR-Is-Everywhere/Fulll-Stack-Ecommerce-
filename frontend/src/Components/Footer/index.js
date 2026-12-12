import { useState } from "react";
import { Link } from "react-router-dom";
import { requestJson } from "../../utils/api";
import { HiOutlineEnvelope } from "react-icons/hi2";
import Button from "../UI/Button";
import { handleImgError, resolveImageSrc } from "../../utils/resolveImage";

const footerColumns = [
  {
    title: "Fruit & Vegetables",
    path: "/category/fruits-vegetables",
    items: [
      "Fresh Vegetables",
      "Herbs & Seasonings",
      "Fresh Fruits",
      "Cuts & Sprouts",
      "Exotic Produce",
    ],
  },
  {
    title: "Breakfast & Dairy",
    path: "/category/breakfast-dairy",
    items: ["Milk", "Butter", "Cheese", "Eggs", "Yogurt"],
  },
  {
    title: "Meat & Seafood",
    path: "/category/meats-seafood",
    items: ["Chicken", "Beef", "Fish", "Shrimp", "Frozen Items"],
  },
  {
    title: "Beverages",
    path: "/category/beverages",
    items: ["Water", "Soft Drinks", "Tea", "Coffee", "Juice"],
  },
  {
    title: "Breads & Bakery",
    path: "/category/breads-bakery",
    items: ["Bread", "Toast", "Cookies", "Cake", "Croissant"],
  },
];

const Footer = () => {
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubscribe = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setNote("");

    try {
      const response = await requestJson("/api/newsletter", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setNote(response.message || "Subscribed.");
      setEmail("");
    } catch (error) {
      setNote(error.message || "Could not subscribe.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer className="siteFooter">
      <div className="footerNewsletter">
        <div className="container">
          <div className="newsletterLayout">
            <div className="newsletterContent">
              <span>$20 discount for your first order</span>
              <h3>Join our newsletter and get updates every week.</h3>
              <p>Get weekly promotions, product drops, and coupon updates in one place.</p>
              <form className="newsletterForm" onSubmit={handleSubscribe}>
                <div className="newsletterInputWrap">
                  <HiOutlineEnvelope />
                  <input
                    type="email"
                    placeholder="Your email address"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </div>
                <Button className="newsletterBtn" type="submit">
                  {isSubmitting ? "Saving..." : "Subscribe"}
                </Button>
              </form>
              {note ? <p className="newsletterNote">{note}</p> : null}
            </div>

            <img
              src={resolveImageSrc("https://klbtheme.com/bacola/wp-content/uploads/2021/04/coupon.png")}
              onError={handleImgError}
              alt="Newsletter coupon"
              className="newsletterCoupon"
            />
          </div>
        </div>
      </div>

      <div className="footerLinksSection">
        <div className="container">
          <div className="footerBenefits">
            <span>Everyday fresh products</span>
            <span>Free delivery for order over $70</span>
            <span>Daily mega discounts</span>
            <span>Best price on the market</span>
          </div>

          <div className="footerLinksGrid">
            {footerColumns.map((column) => (
              <div key={column.title} className="footerColumn">
                <h4>
                  <Link to={column.path} className="footerTitleLink">
                    {column.title}
                  </Link>
                </h4>
                <ul>
                  {column.items.map((item) => (
                    <li key={item}>
                      <Link to={column.path} className="footerItemLink">
                        {item}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="footerCopyright">
        <div className="container">
          <p>&copy; 2026 Robyetul Islam. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
