import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "./SearchBar.css";

function SearchBar() {
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const inputRef = useRef(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Load the search value from the URL.
  useEffect(() => {
    const searchValue = searchParams.get("search") || "";

    setSearch(searchValue);

    if (searchValue) {
      setIsOpen(true);
    }
  }, [searchParams]);

  // Focus the input after it opens.
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  // Toggle the input open or closed when the icon is clicked.
  function handleToggle() {
    setIsOpen((open) => !open);
  }

  // Update the product list as the user types.
  function handleChange(event) {
    const value = event.target.value;
    setSearch(value);

    const params = new URLSearchParams(searchParams);
    const searchValue = value.trim();

    if (searchValue) {
      params.set("search", searchValue);
    } else {
      params.delete("search");
    }

    const query = params.toString();
    navigate(query ? `/products?${query}` : "/products", { replace: true });
  }

  // Keep Enter submission available for keyboard users.
  function handleSubmit(event) {
    event.preventDefault();
  }

  return (
    <form
      className={`global-search ${isOpen ? "active" : ""}`}
      onSubmit={handleSubmit}
      role="search"
    >
      <input
        ref={inputRef}
        className="search-input"
        type="search"
        placeholder="Search products..."
        value={search}
        onChange={handleChange}
        disabled={!isOpen}
        tabIndex={isOpen ? 0 : -1}
        aria-label="Search products"
      />

      <button
        className="search-button"
        type="button"
        onClick={handleToggle}
        aria-label={isOpen ? "Close search" : "Open search"}
        aria-expanded={isOpen}
      >
        <svg
          className="search-icon"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <line x1="16.5" y1="16.5" x2="21" y2="21" />
        </svg>
      </button>
    </form>
  );
}

export default SearchBar;