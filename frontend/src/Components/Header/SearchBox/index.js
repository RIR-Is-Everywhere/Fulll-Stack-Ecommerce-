import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../UI/Button';
import { IoSearch } from "react-icons/io5";
import { handleImgError, resolveImageSrc } from "../../../utils/resolveImage";
import { searchableProducts } from "../../../Pages/Categories/categoryProducts";

const normalizeSearchValue = (value = "") =>
    value.toLowerCase().replace(/\s+/g, " ").trim();

const SearchBox = () => {
    const [query, setQuery] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const searchRef = useRef(null);
    const navigate = useNavigate();

    const suggestions = useMemo(() => {
        const normalizedQuery = normalizeSearchValue(query);

        if (!normalizedQuery) {
            return [];
        }

        return searchableProducts
            .filter((product) =>
                normalizeSearchValue(product.title).includes(normalizedQuery) ||
                normalizeSearchValue(product.categoryName).includes(normalizedQuery)
            )
            .slice(0, 6);
    }, [query]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleSelectProduct = (product) => {
        setQuery("");
        setIsOpen(false);
        navigate(`${product.categoryPath}?item=${product.id}`);
    };

    const handleSubmit = () => {
        const normalizedQuery = normalizeSearchValue(query);

        if (!normalizedQuery) {
            return;
        }

        setIsOpen(false);

        if (suggestions.length === 1) {
            handleSelectProduct(suggestions[0]);
            return;
        }

        navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    };

    return (
        <div className='headerSearch' ref={searchRef}>
            <input
                type='text'
                placeholder='Search for products...'
                value={query}
                onChange={(event) => {
                    setQuery(event.target.value);
                    setIsOpen(true);
                }}
                onFocus={() => setIsOpen(true)}
                onKeyDown={(event) => {
                    if (event.key === "Enter") {
                        event.preventDefault();
                        handleSubmit();
                    }
                }}
            />
            <Button onClick={handleSubmit}><IoSearch /></Button>

            {isOpen && query.trim() ? (
                <div className="searchSuggestPanel">
                    {suggestions.length ? (
                        suggestions.map((product) => (
                            <button
                                key={product.id}
                                type="button"
                                className="searchSuggestItem"
                                onClick={() => handleSelectProduct(product)}
                            >
                                <img
                                    src={resolveImageSrc(product.image)}
                                    onError={handleImgError}
                                    alt={product.title}
                                    className="searchSuggestImage"
                                />
                                <div className="searchSuggestContent">
                                    <strong>{product.title}</strong>
                                    <span>{product.categoryName}</span>
                                </div>
                            </button>
                        ))
                    ) : (
                        <div className="searchSuggestEmpty">
                            No matching products found
                        </div>
                    )}
                </div>
            ) : null}
        </div>

    )
}

export default SearchBox;
