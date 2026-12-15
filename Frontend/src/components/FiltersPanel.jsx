import React from 'react';
import '../componentStyles/Filters.css';

const FiltersPanel = ({
  categories = [],
  selectedCategory,
  onCategoryChange,
  subcategories = [],
  selectedSubcategory,
  onSubcategoryChange,
  maxPrice = 5000,
  selectedPrice,
  onPriceChange,
  selectedRating,
  onRatingChange,
  selectedSort,
  onSortChange,
  selectedLimit,
  onLimitChange,
  activeFilters = [],
  onClear,
}) => {
  const priceValue = selectedPrice ?? maxPrice;

  return (
    <div className="filter-bar" role="region" aria-label="Catalog filters">
      <div className="filter-bar-controls">
        <label className="filter-control">
          <span className="filter-control-label">Category</span>
          <select
            value={selectedCategory || ''}
            onChange={(event) => onCategoryChange(event.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((category) => {
              const label = typeof category === 'string' ? category : category.label;
              const count = typeof category === 'string' ? null : category.count;
              return (
                <option key={label} value={label}>
                  {count ? `${label} (${count})` : label}
                </option>
              );
            })}
          </select>
        </label>

        {subcategories.length > 0 ? (
          <label className="filter-control">
            <span className="filter-control-label">Type</span>
            <select
              value={selectedSubcategory || ''}
              onChange={(event) => onSubcategoryChange(event.target.value)}
            >
              <option value="">All types</option>
              {subcategories.map((subcategory) => {
                const label =
                  typeof subcategory === 'string' ? subcategory : subcategory.label;
                const count =
                  typeof subcategory === 'string' ? null : subcategory.count;
                return (
                  <option key={label} value={label}>
                    {count ? `${label} (${count})` : label}
                  </option>
                );
              })}
            </select>
          </label>
        ) : null}

        <label className="filter-control filter-control--price">
          <span className="filter-control-label">
            Max price <strong>${priceValue}</strong>
          </span>
          <input
            type="range"
            min="0"
            max={maxPrice}
            value={priceValue}
            onChange={(event) => onPriceChange(event.target.value)}
          />
        </label>

        <label className="filter-control">
          <span className="filter-control-label">Rating</span>
          <select
            value={selectedRating || ''}
            onChange={(event) => onRatingChange(event.target.value)}
          >
            <option value="">Any rating</option>
            <option value="4">4 stars &amp; up</option>
            <option value="3">3 stars &amp; up</option>
            <option value="2">2 stars &amp; up</option>
          </select>
        </label>

        <label className="filter-control">
          <span className="filter-control-label">Show</span>
          <select
            value={selectedLimit || 12}
            onChange={(event) => onLimitChange(event.target.value)}
          >
            <option value="8">8 per page</option>
            <option value="12">12 per page</option>
            <option value="24">24 per page</option>
          </select>
        </label>

        <label className="filter-control">
          <span className="filter-control-label">Sort</span>
          <select
            value={selectedSort || 'newest'}
            onChange={(event) => onSortChange(event.target.value)}
          >
            <option value="newest">Newest</option>
            <option value="popular">Most popular</option>
            <option value="ratingDesc">Top rated</option>
            <option value="priceAsc">Price: low to high</option>
            <option value="priceDesc">Price: high to low</option>
          </select>
        </label>

        <button type="button" className="nova-btn nova-btn--ghost nova-btn--sm filter-clear-btn" onClick={onClear}>
          Reset
        </button>
      </div>

      {activeFilters.length > 0 ? (
        <div className="filter-active-list" aria-label="Applied catalog filters">
          {activeFilters.map((filter) => (
            <span key={filter.label} className="nova-chip nova-chip--muted">
              {filter.label}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default FiltersPanel;
