import { useContext, useEffect, useState } from 'react';
import Button from '../UI/Button';
import { FaAngleDown } from "react-icons/fa6";
import { IoClose, IoSearch } from "react-icons/io5";
import { MyContext } from '../../App';

const CountryDropDown = () => {
    const { countryList = [] } = useContext(MyContext);
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [selectedCountry, setSelectedCountry] = useState('');

    useEffect(() => {
        if (countryList.length === 0) {
            return;
        }

        setSelectedCountry((currentCountry) => currentCountry || countryList[0]);
    }, [countryList]);

    const filteredCountries = countryList.filter((country) =>
        country.toLowerCase().includes(query.toLowerCase())
    );

    return (
        <>
            <Button className='countryDrop' onClick={() => setOpen(true)}>
                <div className='info d-flex flex-column text-start'>
                    <span className='label'> Your Location </span>
                    <span className='name'>{selectedCountry}</span>
                </div>
                <span className='ml-auto'><FaAngleDown /></span>
            </Button>

            {open ? (
                <div className='locationModalOverlay' onClick={() => setOpen(false)}>
                    <div className='locationModalPanel' onClick={(event) => event.stopPropagation()}>
                        <div className='locationModalContent'>
                            <div className='locationModalTop'>
                                <div className='locationModalHeader'>
                                    <div>
                                        <h4>Choose your Delivery Location</h4>
                                        <p>Search your area first, then pick the correct location from the list.</p>
                                    </div>
                                    <button type='button' className='closeModalBtn' onClick={() => setOpen(false)}>
                                        <IoClose />
                                    </button>
                                </div>

                                <div className='locationSearch'>
                                    <input
                                        type='text'
                                        placeholder='Search your area'
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                    />
                                    <Button><IoSearch /></Button>
                                </div>

                                <div className='locationListHeader'>
                                    <span>Select a Location</span>
                                    <Button className='clearAllBtn' onClick={() => setQuery('')}>Clear All</Button>
                                </div>
                            </div>

                            <div className='locationList'>
                                {filteredCountries.length === 0 && (
                                    <div className='locationEmptyState'>No country found.</div>
                                )}
                                {filteredCountries.map((country) => (
                                    <button
                                        type='button'
                                        key={country}
                                        className={`locationItem${selectedCountry === country ? ' active' : ''}`}
                                        onClick={() => {
                                            setSelectedCountry(country);
                                            setOpen(false);
                                        }}
                                    >
                                        <span>{country}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            ) : null}
        </>
    );
};

export default CountryDropDown;
