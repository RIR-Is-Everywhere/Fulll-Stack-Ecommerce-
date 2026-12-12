import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import { FaAngleRight } from "react-icons/fa6";
import { Link } from "react-router-dom";
import { PiBowlFoodLight, PiCoffeeLight, PiFishLight, PiSnowflakeLight } from "react-icons/pi";
import { CiApple } from "react-icons/ci";
import { GiWrappedSweet, GiShoppingBag } from "react-icons/gi";
import Button from "../UI/Button";
import { handleImgError, resolveImageSrc } from "../../utils/resolveImage";

const banners = [
    {
        src: "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1600&auto=format&fit=crop",
        alt: "Fresh grocery offer banner",
        eyebrow: "Exclusive Offer",
        badge: "-20% off",
        title: "Specialist in the grocery store",
        description: "Only this week. Don't miss the freshness your kitchen has been waiting for.",
        priceLabel: "from",
        price: "$7.99",
        path: "/category/fruits-vegetables"
    },
    {
        src: "https://images.unsplash.com/photo-1547592180-85f173990554?q=80&w=1600&auto=format&fit=crop",
        alt: "Healthy snacks banner",
        eyebrow: "Weekend Deals",
        badge: "Fresh picks",
        title: "Healthy bites for every busy day",
        description: "Snack smarter with pantry staples, fresh fruit, and ready-to-cook favorites.",
        priceLabel: "save up to",
        price: "$14.50",
        path: "/category/grocery"
    },
    {
        src: "https://images.unsplash.com/photo-1573246123716-6b1782bfc499?q=80&w=1600&auto=format&fit=crop",
        alt: "Bakery and breakfast banner",
        eyebrow: "Morning Table",
        badge: "Daily value",
        title: "Bakery and breakfast made easy",
        description: "Warm bread, dairy essentials, and quick breakfast bundles in one stop.",
        priceLabel: "starting at",
        price: "$5.25",
        path: "/category/breads-bakery"
    }
];

const categoryLinks = [
    { icon: <CiApple />, label: "Fruits & Vegetables" },
    { icon: <PiFishLight />, label: "Meats & Seafood" },
    { icon: <PiBowlFoodLight />, label: "Breakfast & Dairy" },
    { icon: <PiCoffeeLight />, label: "Beverages" },
    { icon: <GiShoppingBag />, label: "Grocery & Staples" },
    { icon: <PiSnowflakeLight />, label: "Frozen Foods" },
    { icon: <GiWrappedSweet />, label: "Biscuits & Snacks" }
];

const miniPromos = [
    {
        title: "Weekend discount",
        text: "Feed the family for less this week.",
        image: "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?q=80&w=800&auto=format&fit=crop",
        path: "/category/grocery"
    },
    {
        title: "Organic pantry",
        text: "Natural picks for everyday cooking.",
        image: "https://images.unsplash.com/photo-1506617564039-2f3b650b7010?q=80&w=800&auto=format&fit=crop",
        path: "/category/fruits-vegetables"
    }
];

const HomeBanner = () => {
    return (
        <section className="homeBannerSection">
            <div className="container">
                <div className="heroShell">
                    <aside className="heroCategories">
                        <ul className="heroCategoryList">
                            {categoryLinks.map((category) => (
                                <li key={category.label}>
                                    <Button className="heroCategoryBtn">
                                        <span className="heroCategoryIcon">{category.icon}</span>
                                        <span>{category.label}</span>
                                        <FaAngleRight />
                                    </Button>
                                </li>
                            ))}
                        </ul>
                        <div className="heroCategoryFooter">
                            <span>Value of the day</span>
                            <span>Top 100 offers</span>
                            <span>New arrivals</span>
                        </div>
                    </aside>

                    <div className="heroMain">
                        <Swiper
                            modules={[Navigation, Autoplay]}
                            slidesPerView={1}
                            loop={true}
                            navigation={true}
                            autoplay={{
                                delay: 3000,
                                disableOnInteraction: false
                            }}
                        >
                            {banners.map((banner) => (
                                <SwiperSlide key={banner.src} className="homeBannerItem">
                                    <img
                                        src={resolveImageSrc(banner.src)}
                                        onError={handleImgError}
                                        alt={banner.alt}
                                    />
                                    <div className="heroContent">
                                        <div className="heroTopline">
                                            <span>{banner.eyebrow}</span>
                                            <strong>{banner.badge}</strong>
                                        </div>
                                        <h1>{banner.title}</h1>
                                        <p>{banner.description}</p>
                                        <div className="heroPrice">
                                            <span>{banner.priceLabel}</span>
                                            <strong>{banner.price}</strong>
                                        </div>
                                        <Link to={banner.path}>
                                            <Button className="heroCta">Shop now</Button>
                                        </Link>
                                    </div>
                                </SwiperSlide>
                            ))}
                        </Swiper>

                        <div className="miniPromoGrid">
                            {miniPromos.map((promo) => (
                                <Link key={promo.title} to={promo.path} className="miniPromoCard">
                                    <img
                                        src={resolveImageSrc(promo.image)}
                                        onError={handleImgError}
                                        alt={promo.title}
                                    />
                                    <div className="miniPromoContent">
                                        <span>Only this week</span>
                                        <h3>{promo.title}</h3>
                                        <p>{promo.text}</p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HomeBanner;
