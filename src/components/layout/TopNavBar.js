import { Link, useNavigate } from 'react-router-dom';
import classes from './TopNavBar.module.scss';
import { searchBy } from '../../utility/Consts';
import useInput from '../../hooks/Use-Input';
import { useState, useEffect, useRef, useCallback } from 'react';
import CustomSelect from '../ui/CustomSelect';
import { useDispatch } from 'react-redux';
import { getTagsReq, getAllModelsReq, getCategoriesReq } from '../../lib/loaders';
import { uiActions } from '../../store/UI-slice';
import { getRecentSearches, saveRecentSearch } from '../../utility/recentSearches';
import GlobalWrapper from './GlobalWrapper';
import useScrollDirection from '../../hooks/useScrollDirection';

//------------------------------------
function TopNavBar({ getSearch }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const searchWrapRef = useRef(null);
  const debounceRef = useRef(null);
  const tagsScrollRef = useRef(null);
  const { hasError: categoryIsInvalid, value: searchByVal,
    valueChangeHandler: categoryChangeHandler } = useInput(value => value.trim() !== '' && value.trim() !== "--Search By--");

  const { hasError: searchIsInvalid, value: searchVal,
    valueChangeHandler: searchChangeHandler, inputBlurHandler: searchBlurHandler, reset } = useInput(value => value.trim() !== '' && value.trim() !== "");

  const [dynamicTags, setDynamicTags] = useState([]);
  const [hasCategories, setHasCategories] = useState(null);
  const [recentSearches, setRecentSearches] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const { isVisible } = useScrollDirection({ isLocked: mobileSearchOpen });

  useEffect(() => {
    getTagsReq('', 1000)
      .then((res) => setDynamicTags(res.data?.data?.tags || []))
      .catch(() => { });

    getCategoriesReq('?limit=1')
      .then((res) => {
        const cats = res.data?.data?.categories || [];
        setHasCategories(cats.length > 0);
      })
      .catch(() => setHasCategories(false));
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const runSearch = useCallback((fieldName, keyword) => {
    const match = searchBy.find((item) => item.name === fieldName || item.field === fieldName);
    const field = match?.field || fieldName;
    if (!field || !keyword?.trim()) return;

    saveRecentSearch(field, keyword.trim());
    setRecentSearches(getRecentSearches());
    navigate(`/models?${field}=${encodeURIComponent(keyword.trim())}`);
    getSearch?.(match?.name || fieldName, keyword);
    reset();
    setShowDropdown(false);
    setSuggestions([]);
    setMobileSearchOpen(false);
  }, [getSearch, navigate, reset]);

  const handleClick = (e) => {
    if (!searchVal || searchIsInvalid) {
      e.preventDefault();
      dispatch(uiActions.notificationDataChanged({ status: 'error', message: 'Please Enter Any Search Keyword', title: 'Invalid Search' }));
      dispatch(uiActions.showNotification(true));
      return;
    }

    // Default to 'Search Any' if no category is selected
    const selectedCategory = (categoryIsInvalid || !searchByVal || searchByVal === "--Please Choose An Option--")
      ? "Search Any"
      : searchByVal;

    const match = searchBy.find((item) => item.name === selectedCategory);
    runSearch(match?.name || selectedCategory, searchVal);
  };

  const handleSearchFocus = () => {
    setRecentSearches(getRecentSearches());
    setShowDropdown(true);
  };

  const handleSearchInput = (e) => {
    searchChangeHandler(e);
    const value = e.target.value;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!value.trim()) {
      setSuggestions([]);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await getAllModelsReq(`?search=${encodeURIComponent(value.trim())}&limit=5`);
        const models = res.data?.data?.models || res.data?.data || [];
        setSuggestions(models.map((model) => ({
          id: model.id,
          title: model.title,
          query: value.trim(),
        })));
      } catch {
        setSuggestions([]);
      }
    }, 300);
  };

  const scrollTags = (direction) => {
    if (tagsScrollRef.current) {
      const scrollAmount = 250;
      tagsScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className={`${classes["header-main"]} ${!isVisible ? classes["header-hidden"] : ""}`}>
      <GlobalWrapper>
        <div className={classes["topnavbar-flex"]}>
          <div className={classes["mobile-top-row"]}>
            <Link to='/' className="brand-logo-text">
              {/* <img src={logo} alt="ModelLink's logo" width='200'/> */}
              Model<span>Link</span>
            </Link>
            <button
              type="button"
              className={classes["mobile-search-trigger"]}
              onClick={() => setMobileSearchOpen(true)}
              aria-label="Open search"
            >
              <ion-icon name="search-outline"></ion-icon>
            </button>
          </div>
          <div className={`${classes["search_container"]} ${mobileSearchOpen ? classes["mobile-search-open"] : ""}`} ref={searchWrapRef}>
            {mobileSearchOpen && (
              <div className={classes["mobile-search-header"]}>
                <span>Search</span>
                <button
                  type="button"
                  className={classes["mobile-search-close"]}
                  onClick={() => setMobileSearchOpen(false)}
                  aria-label="Close search"
                >
                  <ion-icon name="close-outline"></ion-icon>
                </button>
              </div>
            )}

            {/* ======================================================= */}
            {/* <p htmlFor="category" >Search By</p> */}
            <div className={classes["select_container"]}>
              <CustomSelect
                options={searchBy.map(item => ({ label: item.name, value: item.name }))}
                value={searchByVal}
                onChange={(val) => categoryChangeHandler({ target: { value: val } })}
                placeholder="--Please Choose An Option--"
                isWeb={true}
                flatRight={true}
              />
            </div>
            {/* ======================================================= */}
            <div className={classes["header-search-container"]}>
              <input
                type="search"
                name="search"
                className={classes["search-field"]}
                placeholder={searchByVal?.startsWith('Exact') ? `Enter ${searchByVal.toLowerCase()}...` : "Search for any service or keyword..."}
                onChange={handleSearchInput}
                onFocus={handleSearchFocus}
                onBlur={searchBlurHandler}
                value={searchVal}
              />
              <button type="button" className={classes["search-btn"]} onClick={handleClick}>
                <ion-icon name="search-outline"></ion-icon>
              </button>
              {showDropdown && (recentSearches.length > 0 || suggestions.length > 0) && (
                <div className={classes.searchDropdown}>
                  {recentSearches.length > 0 && (
                    <div className={classes.searchDropdownHeader}>
                      Recent searches
                    </div>
                  )}
                  {recentSearches.map((item, index) => (
                    <button
                      key={`recent-${index}`}
                      type="button"
                      onMouseDown={() => runSearch(item.field, item.value)}
                      className={classes.searchDropdownItem}
                    >
                      {item.value}
                    </button>
                  ))}
                  {suggestions.length > 0 && (
                    <div className={classes.searchDropdownHeader}>
                      Suggestions
                    </div>
                  )}
                  {suggestions.map((item) => (
                    <button
                      key={`suggest-${item.id}`}
                      type="button"
                      onMouseDown={() => navigate(`/models/view/${item.id}`)}
                      className={classes.searchDropdownItem}
                    >
                      {item.title}
                    </button>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      </GlobalWrapper>
      <div className={classes.trendingBar}>
        <GlobalWrapper>
          <div className={classes.trendingInner}>
            <span className={classes.trendingLabel}>TRENDING: 🔥</span>

            <button type="button" className={classes.scrollBtn} onClick={() => scrollTags('left')}>
              <ion-icon name="chevron-back-outline"></ion-icon>
            </button>

            <div className={classes.trendingTagsScroll} ref={tagsScrollRef}>
              {dynamicTags.length === 0 && hasCategories === null && <span className={classes.trendingPlaceholder}>Loading tags...</span>}
              {dynamicTags.length === 0 && hasCategories === false && <span className={classes.trendingPlaceholder} style={{ color: 'var(--color-danger)', marginBottom: '3.25px', marginTop: '3.25px' }}>Waiting for data to be seeded...</span>}
              {dynamicTags.length === 0 && hasCategories === true && <span className={classes.trendingPlaceholder} style={{ marginBottom: '3.25px', marginTop: '3.25px' }}>No tags available yet.</span>}
              {dynamicTags.map((tag, i) => (
                <Link to={`/models?tags=${encodeURIComponent(tag)}`} key={i} className={classes.trendingLink}>
                  {tag}
                </Link>
              ))}
            </div>

            <button type="button" className={classes.scrollBtn} onClick={() => scrollTags('right')}>
              <ion-icon name="chevron-forward-outline"></ion-icon>
            </button>
          </div>
        </GlobalWrapper>
      </div>
    </div>
  )
}

export default TopNavBar
