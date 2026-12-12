import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";
import { BrowserRouter, Route, Routes, useNavigate } from "react-router-dom";
import { createContext, useEffect, useMemo, useRef, useState } from "react";
import Home from "./Pages/Home";
import Checkout from "./Pages/Checkout";
import Offers from "./Pages/Offers";
import SearchResults from "./Pages/Search";
import Wishlist from "./Pages/Wishlist";
import Header from "./Components/Header";
import Footer from "./Components/Footer";
import ScrollToTop from "./Components/ScrollToTop";
import AuthModal from "./Components/AuthModal";
import OrdersModal from "./Components/OrdersModal";
import { requestJson } from "./utils/api";
import FruitsVegetables from "./Pages/Categories/FruitsVegetables";
import MeatsSeafood from "./Pages/Categories/MeatsSeafood";
import BreakfastDairy from "./Pages/Categories/BreakfastDairy";
import Beverages from "./Pages/Categories/Beverages";
import BreadsBakery from "./Pages/Categories/BreadsBakery";
import Grocery from "./Pages/Categories/Grocery";

const MyContext = createContext();
const SESSION_STORAGE_KEY = "fullstack-ecommerce-user";
const CART_STORAGE_KEY = "fullstack-ecommerce-cart";
const WISHLIST_STORAGE_KEY = "fullstack-ecommerce-wishlist";

const parsePriceValue = (priceLabel = "") => {
  const bengaliDigits = {
    "০": "0",
    "১": "1",
    "২": "2",
    "৩": "3",
    "৪": "4",
    "৫": "5",
    "৬": "6",
    "৭": "7",
    "৮": "8",
    "৯": "9",
  };

  const normalized = String(priceLabel)
    .split("")
    .map((character) => bengaliDigits[character] ?? character)
    .join("");

  const numericValue = Number.parseFloat(normalized.replace(/[^\d.]/g, ""));
  return Number.isFinite(numericValue) ? numericValue : 0;
};

const readStoredJson = (key, fallback) => {
  try {
    const savedValue = window.localStorage.getItem(key);
    return savedValue ? JSON.parse(savedValue) : fallback;
  } catch (error) {
    return fallback;
  }
};

const formatOrderRecord = (order) => ({
  ...order,
  total: Number(order?.total) || 0,
  dateLabel: order?.createdAt ? new Date(order.createdAt).toLocaleString() : "",
});

function App() {
  return (
    <BrowserRouter>
      <ShopApp />
    </BrowserRouter>
  );
}

function ShopApp() {
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;
  const [countryList, setCountryList] = useState([]);
  const [cartItems, setCartItems] = useState(() => readStoredJson(CART_STORAGE_KEY, []));
  const [wishlistIds, setWishlistIds] = useState(() => readStoredJson(WISHLIST_STORAGE_KEY, []));
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [authMode, setAuthMode] = useState("signin");
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [pendingAction, setPendingAction] = useState(null);
  const [appMessage, setAppMessage] = useState("");

  useEffect(() => {
    try {
      const savedUser = window.localStorage.getItem(SESSION_STORAGE_KEY);

      if (!savedUser) {
        return;
      }

      const parsedUser = JSON.parse(savedUser);

      if (parsedUser?.id && parsedUser?.email) {
        setCurrentUser(parsedUser);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error("Failed to restore saved user session:", error);
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    if (currentUser?.id && isAuthenticated) {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(currentUser));
      return;
    }

    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  }, [currentUser, isAuthenticated]);

  useEffect(() => {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  useEffect(() => {
    const getCountry = async () => {
      try {
        const response = await fetch("https://countriesnow.space/api/v0.1/countries/");

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const data = await response.json();
        const countries = (data?.data || [])
          .filter((item) => item?.country)
          .map((item) => item.country);

        setCountryList(countries);
      } catch (error) {
        console.error("Failed to fetch countries:", error);
      }
    };

    getCountry();
  }, []);

  useEffect(() => {
    if (!currentUser?.id) {
      setOrders([]);
      return;
    }

    let isActive = true;

    const loadOrders = async () => {
      try {
        const response = await requestJson(`/api/orders?userId=${currentUser.id}`);

        if (isActive) {
          setOrders((response.orders || []).map(formatOrderRecord));
        }
      } catch (error) {
        console.error("Failed to load orders:", error);

        if (isActive) {
          setAppMessage("Could not load saved orders.");
        }
      }
    };

    loadOrders();

    return () => {
      isActive = false;
    };
  }, [currentUser?.id]);

  useEffect(() => {
    if (!appMessage) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setAppMessage("");
    }, 2400);

    return () => window.clearTimeout(timer);
  }, [appMessage]);

  const addItemToCart = (product) => {
    if (!product?.id) {
      return;
    }

    setCartItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.id === product.id);

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
              }
            : item
        );
      }

      return [
        ...currentItems,
        {
          ...product,
          quantity: 1,
          numericPrice: parsePriceValue(product.price),
        },
      ];
    });
  };

  const addToCart = (product) => {
    if (!isAuthenticated) {
      setAuthMode("signin");
      setPendingAction({ type: "addToCart", product });
      setIsAuthModalOpen(true);
      return;
    }

    addItemToCart(product);
    setAppMessage(`${product.title} added to cart.`);
  };

  const removeFromCart = (productId) => {
    setCartItems((currentItems) => currentItems.filter((item) => item.id !== productId));
  };

  const updateCartQuantity = (productId, quantity) => {
    const nextQuantity = Number(quantity);
    if (!Number.isFinite(nextQuantity) || nextQuantity < 1) {
      removeFromCart(productId);
      return;
    }

    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item.id === productId ? { ...item, quantity: nextQuantity } : item
      )
    );
  };

  const toggleWishlist = (product) => {
    if (!product?.id) {
      return;
    }

    const alreadySaved = wishlistIds.includes(product.id);
    setWishlistIds((currentIds) =>
      alreadySaved ? currentIds.filter((id) => id !== product.id) : [...currentIds, product.id]
    );
    setAppMessage(
      alreadySaved ? `${product.title} removed from saved items.` : `${product.title} saved.`
    );
  };

  const placeOrder = async ({ delivery, paymentMethod, userOverride = null }) => {
    const activeUser = userOverride || currentUser;

    if (!cartItems.length) {
      setAppMessage("Your cart is empty.");
      return null;
    }

    if (!activeUser?.id) {
      setAppMessage("Please sign in before placing an order.");
      return null;
    }

    try {
      const response = await requestJson("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          userId: activeUser.id,
          items: cartItems,
          total: cartTotal,
          delivery,
          paymentMethod,
        }),
      });

      const order = formatOrderRecord(response.order);
      setOrders((currentOrders) => [order, ...currentOrders]);
      setCartItems([]);
      setAppMessage(response.message || "Order placed successfully.");
      return order;
    } catch (error) {
      console.error("Failed to place order:", error);
      setAppMessage(error.message || "Could not place the order.");
      return null;
    }
  };

  const goToCheckout = () => {
    if (!cartItems.length) {
      setAppMessage("Your cart is empty.");
      return;
    }

    if (!isAuthenticated) {
      setAuthMode("signin");
      setPendingAction({ type: "checkout" });
      setIsAuthModalOpen(true);
      return;
    }

    navigateRef.current("/checkout");
  };

  const signOut = () => {
    setCurrentUser(null);
    setIsAuthenticated(false);
    setOrders([]);
    setIsOrdersOpen(false);
    setAppMessage("Signed out.");
  };

  const openAuthModal = (mode = "signin") => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  const handleAuthSubmit = async (formValues, mode) => {
    try {
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/signin";
      const response = await requestJson(endpoint, {
        method: "POST",
        body: JSON.stringify(formValues),
      });

      setCurrentUser(response.user);
      setIsAuthenticated(true);
      setIsAuthModalOpen(false);
      setAuthMode("signin");
      setAppMessage(response.message || (mode === "register" ? "Registration complete." : "Signed in successfully."));

      if (pendingAction?.type === "addToCart" && pendingAction.product) {
        addItemToCart(pendingAction.product);
        setAppMessage(`${pendingAction.product.title} added to cart.`);
      }

      if (pendingAction?.type === "checkout") {
        window.setTimeout(() => {
          navigateRef.current("/checkout");
        }, 0);
      }

      setPendingAction(null);
    } catch (error) {
      console.error("Authentication failed:", error);
      setAppMessage(error.message || "Could not complete authentication.");
    }
  };

  const cartCount = useMemo(
    () => cartItems.reduce((total, item) => total + item.quantity, 0),
    [cartItems]
  );

  const cartTotal = useMemo(
    () => cartItems.reduce((total, item) => total + item.numericPrice * item.quantity, 0),
    [cartItems]
  );

  const values = {
    countryList,
    cartCount,
    cartTotal,
    cartItems,
    isAuthenticated,
    currentUser,
    orders,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    wishlistIds,
    toggleWishlist,
    goToCheckout,
    placeOrder,
    signOut,
    openAuthModal,
    openOrders: () => setIsOrdersOpen(true),
  };

  return (
    <>
      <ScrollToTop />
      <MyContext.Provider value={values}>
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/offers" element={<Offers />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/category/fruits-vegetables" element={<FruitsVegetables />} />
          <Route path="/category/meats-seafood" element={<MeatsSeafood />} />
          <Route path="/category/breakfast-dairy" element={<BreakfastDairy />} />
          <Route path="/category/beverages" element={<Beverages />} />
          <Route path="/category/breads-bakery" element={<BreadsBakery />} />
          <Route path="/category/grocery" element={<Grocery />} />
        </Routes>
        <Footer />
        <AuthModal
          isOpen={isAuthModalOpen}
          mode={authMode}
          onClose={() => {
            setIsAuthModalOpen(false);
            setPendingAction(null);
          }}
          onSubmit={handleAuthSubmit}
          onModeChange={setAuthMode}
        />
        <OrdersModal
          isOpen={isOrdersOpen}
          orders={orders}
          onClose={() => setIsOrdersOpen(false)}
        />
        {appMessage ? <div className="appToastMessage">{appMessage}</div> : null}
      </MyContext.Provider>
    </>
  );
}

export default App;
export { MyContext };
