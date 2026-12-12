import { useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from '../../assets/images/logo.png';
import CountryDropDown from '../Country DropDown/cd';
import Button from '../UI/Button';
import { FaRegUser } from "react-icons/fa";
import { BsCart4 } from "react-icons/bs";
import { IoIosArrowDown } from "react-icons/io";
import { FiHeart, FiMinus, FiPlus, FiShoppingBag, FiTrash2, FiX } from "react-icons/fi";
import SearchBox from './SearchBox';
import Navigation from './Navigation';
import { MyContext } from '../../App';
import { handleImgError, resolveImageSrc } from '../../utils/resolveImage';

const Header = () => {
    const { cartCount, cartTotal, cartItems, removeFromCart, updateCartQuantity, wishlistIds, goToCheckout, openAuthModal, openOrders, signOut, isAuthenticated, currentUser, orders } = useContext(MyContext);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isAccountOpen, setIsAccountOpen] = useState(false);
    const cartRef = useRef(null);
    const accountRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (cartRef.current && !cartRef.current.contains(event.target)) {
                setIsCartOpen(false);
            }
            if (accountRef.current && !accountRef.current.contains(event.target)) {
                setIsAccountOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    return (
        <>
            <div className="headerWrapper">
                <div className="top-strip bg-maroon">
                    <div className="container">
                        <div className="topStripContent">
                            <p className="mb-0 mt-0">Free delivery for all orders over $50</p>
                            <div className="topStripMeta">
                                <span>Trending products</span>
                                <span>Daily offers</span>
                                <span>English <IoIosArrowDown /></span>
                            </div>
                        </div>
                    </div>
                </div>

                <header className="header">
                    <div className="container">
                        <div className="headerContent">
                            <div className="logoWrapper">
                                <Link to="/">
                                    <img src={Logo} alt="Logo" />
                                    <span className="logoCaption">Online Grocery Shopping Center</span>
                                </Link>
                            </div>
                            <div className='part2'>
                                <CountryDropDown />
                                <SearchBox />
                                <div className='part3'>
                                    {isAuthenticated ? (
                                        <div className="accountMenu" ref={accountRef}>
                                            <Button className='circle userIconBtn' onClick={() => setIsAccountOpen((prev) => !prev)}>
                                                <FaRegUser />
                                            </Button>
                                            <Button className='headerPillBtn' onClick={() => setIsAccountOpen((prev) => !prev)}>
                                                {currentUser?.name || "Account"}
                                            </Button>
                                            {isAccountOpen ? (
                                                <div className="accountDropdown">
                                                    <button type="button" onClick={() => { setIsAccountOpen(false); openOrders(); }}>
                                                        Orders {orders.length ? `(${orders.length})` : ""}
                                                    </button>
                                                    <Link to="/wishlist" onClick={() => setIsAccountOpen(false)}>
                                                        Saved ({wishlistIds.length})
                                                    </Link>
                                                    <button type="button" onClick={() => { setIsAccountOpen(false); signOut(); }}>
                                                        Sign out
                                                    </button>
                                                </div>
                                            ) : null}
                                        </div>
                                    ) : (
                                        <>
                                            <Button className='circle userIconBtn' onClick={() => openAuthModal("signin")}>
                                                <FaRegUser />
                                            </Button>
                                            <Button className='headerPillBtn' onClick={() => openAuthModal("signin")}>
                                                Sign in
                                            </Button>
                                        </>
                                    )}
                                    <Link to="/wishlist" className="wishlistHeaderLink" aria-label="Saved products">
                                        <FiHeart />
                                        {wishlistIds.length ? <span>{wishlistIds.length}</span> : null}
                                    </Link>
                                    <div className='carTab' ref={cartRef}>
                                        <span className='price'>Taka {cartTotal.toFixed(2)}</span>
                                        <div className='position-relative cartIconWrapper'>
                                            <Button className='circle' onClick={() => setIsCartOpen((prev) => !prev)}>
                                                <BsCart4 />
                                            </Button>
                                            <span className='count d-flex align-items-center justify-content-center'>{cartCount}</span>
                                        </div>

                                        {isCartOpen ? (
                                            <div className='cartDropdownPanel'>
                                                <div className='cartDropdownHeader'>
                                                    <div>
                                                        <span className='cartDropdownEyebrow'>Your cart</span>
                                                        <h4>{cartCount} item{cartCount === 1 ? "" : "s"}</h4>
                                                    </div>
                                                    <button
                                                        type='button'
                                                        className='cartCloseBtn'
                                                        onClick={() => setIsCartOpen(false)}
                                                    >
                                                        <FiX />
                                                    </button>
                                                </div>

                                                {cartItems.length ? (
                                                    <>
                                                        <div className='cartDropdownList'>
                                                            {cartItems.map((item) => (
                                                                <article key={item.id} className='cartDropdownItem'>
                                                                    <img
                                                                        src={resolveImageSrc(item.image)}
                                                                        onError={handleImgError}
                                                                        alt={item.title}
                                                                        className='cartDropdownImage'
                                                                    />
                                                                    <div className='cartDropdownContent'>
                                                                        <strong>{item.title}</strong>
                                                                        <span>{item.price}</span>
                                                                        <div className="qtyControl">
                                                                            <button type="button" onClick={() => updateCartQuantity(item.id, item.quantity - 1)} aria-label={`Decrease ${item.title}`}>
                                                                                <FiMinus />
                                                                            </button>
                                                                            <span>{item.quantity}</span>
                                                                            <button type="button" onClick={() => updateCartQuantity(item.id, item.quantity + 1)} aria-label={`Increase ${item.title}`}>
                                                                                <FiPlus />
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                    <button
                                                                        type='button'
                                                                        className='cartRemoveBtn'
                                                                        onClick={() => removeFromCart(item.id)}
                                                                        aria-label={`Remove ${item.title} from cart`}
                                                                    >
                                                                        <FiTrash2 />
                                                                    </button>
                                                                </article>
                                                            ))}
                                                        </div>

                                                        <div className='cartDropdownFooter'>
                                                            <div className='cartDropdownTotal'>
                                                                <span>Total</span>
                                                                <strong>Taka {cartTotal.toFixed(2)}</strong>
                                                            </div>
                                                            <div className='cartActionStack'>
                                                                <Button className='cartCheckoutBtn' onClick={() => {
                                                                    setIsCartOpen(false);
                                                                    goToCheckout();
                                                                }}>
                                                                    <FiShoppingBag /> Checkout
                                                                </Button>
                                                                <Button className='cartSecondaryBtn' onClick={() => setIsCartOpen(false)}>
                                                                    Continue shopping
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    </>
                                                ) : (
                                                    <div className='cartEmptyState'>
                                                        <FiShoppingBag />
                                                        <p>Your cart is empty right now.</p>
                                                    </div>
                                                )}
                                            </div>
                                        ) : null}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>
                <Navigation />
            </div>
        </>
    );
}


export default Header;
