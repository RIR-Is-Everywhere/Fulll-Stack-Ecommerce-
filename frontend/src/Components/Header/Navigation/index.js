import { useEffect, useRef, useState } from 'react';
import Button from '../../UI/Button';
import { IoIosMenu } from "react-icons/io";
import { FaAngleDown, FaAngleRight } from "react-icons/fa6";
import { Link } from 'react-router-dom';
import { PiFishLight, PiCoffeeLight } from "react-icons/pi";
import { GiBread, GiFruitBowl, GiShoppingCart } from "react-icons/gi";
import { MdOutlineLocalOffer } from "react-icons/md";
import { totalCategoryProducts } from "../../../Pages/Categories/categoryProducts";

const categoryMenu = [
    {
        label: "Fruits & Vegetables",
        path: "/category/fruits-vegetables",
        items: ["Fresh fruits", "Leafy greens", "Potatoes", "Organic produce", "Salads"]
    },
    {
        label: "Meats & Seafood",
        path: "/category/meats-seafood",
        items: ["Chicken", "Beef", "Sea fish", "Shrimp", "Frozen seafood"]
    },
    {
        label: "Breakfast & Dairy",
        path: "/category/breakfast-dairy",
        items: ["Milk", "Cheese", "Eggs", "Butter", "Yogurt"]
    },
    {
        label: "Beverages",
        path: "/category/beverages",
        items: ["Soft drinks", "Tea", "Coffee", "Juice", "Mineral water"]
    },
    {
        label: "Breads & Bakery",
        path: "/category/breads-bakery",
        items: ["Bread", "Toast", "Cookies", "Cake", "Croissant"]
    },
    {
        label: "Grocery",
        path: "/category/grocery",
        items: ["Rice", "Oil", "Spices", "Sauce", "Pasta"]
    }
];

const navLinks = [
    { label: "Home", icon: <GiShoppingCart />, hasBadge: true, path: "/" },
    { label: "Shop", icon: null, path: "/category/grocery" },
    { label: "Meats & Seafood", icon: <PiFishLight />, path: "/category/meats-seafood" },
    { label: "Bakery", icon: <GiBread />, path: "/category/breads-bakery" },
    { label: "Beverages", icon: <PiCoffeeLight />, path: "/category/beverages" },
    { label: "Fruits", icon: <GiFruitBowl />, path: "/category/fruits-vegetables" },
    { label: "Offers", icon: <MdOutlineLocalOffer />, path: "/offers" }
];

const Navigation = () => {
    const [isCategoryOpen, setIsCategoryOpen] = useState(false);
    const [activeCategory, setActiveCategory] = useState(categoryMenu[0]);
    const categoryRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (categoryRef.current && !categoryRef.current.contains(event.target)) {
                setIsCategoryOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <nav className="siteNav">
            <div className='container'>
                <div className='navRow'>
                    <div className='navPart1'>
                        <div className='catWrapper' ref={categoryRef}>
                            <Button
                                className={`allCatTab align-items-center d-flex ${isCategoryOpen ? 'active' : ''}`}
                                onClick={() => setIsCategoryOpen((prev) => !prev)}
                                aria-expanded={isCategoryOpen}
                            >
                                <span className='icon1'><IoIosMenu /></span>
                                <span className="text">All Categories</span>
                                <span className='icon2'><FaAngleDown /></span>
                            </Button>
                            <span className='categoryHint'>Total {totalCategoryProducts} products</span>

                            <div className={`sidebarNav ${isCategoryOpen ? 'open' : ''}`}>
                                <div className='categoryPanel'>
                                    <ul className='categoryList'>
                                        {categoryMenu.map((category) => (
                                            <li
                                                key={category.label}
                                                className={activeCategory.label === category.label ? 'active' : ''}
                                                onMouseEnter={() => setActiveCategory(category)}
                                            >
                                                <Button onClick={() => setActiveCategory(category)}>
                                                    <span>{category.label}</span>
                                                    <FaAngleRight />
                                                </Button>
                                            </li>
                                        ))}
                                    </ul>
                                    <div className='categoryContent'>
                                        <Link to={activeCategory.path}>
                                            <Button>View all {activeCategory.label}</Button>
                                        </Link>
                                        {activeCategory.items.map((item) => (
                                            <Link to={activeCategory.path} key={`${activeCategory.label}-${item}`}>
                                                <Button>{item}</Button>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className='navPart2'>
                        <ul className='list list-inline navLinks'>
                            {navLinks.map((item) => (
                                <li key={item.label} className='list-inline-item'>
                                    <Link to={item.path}>
                                        <Button className={`navLinkBtn ${item.hasBadge ? 'active' : ''}`}>
                                            {item.icon ? <span className='navLinkIcon'>{item.icon}</span> : null}
                                            <span>{item.label}</span>
                                            {item.label === "Home" || item.label === "Shop" ? <FaAngleDown /> : null}
                                        </Button>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navigation;
