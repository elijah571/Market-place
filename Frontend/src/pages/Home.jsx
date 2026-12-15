import React, { useMemo } from 'react';
import '../pageStyles/Home.css';
import PageTitle from '../components/PageTitle';
import Product from '../components/Product';
import ProductSkeletonGrid from '../components/ProductSkeletonGrid';
import { Link } from 'react-router-dom';
import {
  ArrowForward,
  CheckroomOutlined,
  HeadphonesOutlined,
  ShoppingBagOutlined,
  WatchOutlined,
  HomeOutlined,
  SmartphoneOutlined,
} from '@mui/icons-material';
import { pickRandomBackground } from '../utils/backgrounds';
import { useHomeCollections } from '../features/catalog/catalogQueries';

const CATEGORY_ICONS = [
  CheckroomOutlined,
  HeadphonesOutlined,
  ShoppingBagOutlined,
  HomeOutlined,
  WatchOutlined,
  SmartphoneOutlined,
];

const CATEGORY_BLURBS = [
  'Everyday staples, refined',
  'Sound, smart devices and audio',
  'Totes, backpacks and travel',
  'Lighting and small rituals',
  'Watches and personal tech',
  'Phones and accessories',
];

const Home = () => {
  const heroBackground = useMemo(() => pickRandomBackground(), []);
  const { data, isLoading } = useHomeCollections();

  const categories = (data?.meta?.categories || []).slice(0, 6);
  const curated = useMemo(() => {
    const seen = new Set();
    return [...(data?.mostViewed || []), ...(data?.topRated || [])]
      .filter((item) => {
        if (!item?._id || seen.has(item._id)) return false;
        seen.add(item._id);
        return true;
      })
      .slice(0, 5);
  }, [data]);

  return (
    <>
      <PageTitle title="Home" />
      <div className="home-page page-stack">
        {/* HERO */}
        <section className="nova-section">
          <div className="nova-hero">
            <div className="nova-hero-copy">
              <p className="nova-eyebrow">The edit / New season</p>
              <h1>
                Find something
                <span className="nova-accent">worth keeping.</span>
              </h1>
              <p>
                A considered marketplace of design-led essentials — fresh drops,
                dependable quality, and a checkout that respects your time.
              </p>
              <div className="nova-hero-actions">
                <Link to="/products" className="nova-btn">
                  Shop the edit
                </Link>
                <Link to="/favorites" className="nova-btn nova-btn--ghost">
                  Your favorites
                </Link>
              </div>
            </div>
            <div
              className="nova-hero-visual"
              style={{ '--hero-image': `url(${heroBackground})` }}
              aria-hidden="true"
            />
          </div>
        </section>

        {/* SHOP BY CATEGORY */}
        <section className="nova-section">
          <div className="nova-section-head">
            <div>
              <p className="nova-eyebrow">Browse</p>
              <h2 className="nova-section-title">Shop by category</h2>
            </div>
            <Link to="/products" className="nova-link">
              View all <ArrowForward fontSize="small" />
            </Link>
          </div>

          <div className="nova-tile-grid">
            {(categories.length
              ? categories
              : CATEGORY_BLURBS.map((label) => ({ label }))
            ).map((category, index) => {
              const Icon = CATEGORY_ICONS[index % CATEGORY_ICONS.length];
              const label = category.label || category.name || 'Collection';
              return (
                <Link
                  key={label}
                  to={`/products?category=${encodeURIComponent(label)}`}
                  className="nova-tile"
                >
                  <span className="nova-tile-icon">
                    <Icon fontSize="large" />
                  </span>
                  <div>
                    <h3>{label}</h3>
                    <p>{CATEGORY_BLURBS[index % CATEGORY_BLURBS.length]}</p>
                    <span className="nova-link">
                      Explore <ArrowForward fontSize="small" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* CHOSEN FOR YOU */}
        <section className="nova-section">
          <div className="nova-section-head">
            <div>
              <p className="nova-eyebrow">Curated</p>
              <h2 className="nova-section-title">Chosen for you</h2>
              <p className="nova-section-sub">
                A rotating selection of pieces our shoppers keep coming back to.
              </p>
            </div>
            <Link to="/products?sort=rating" className="nova-link">
              See more <ArrowForward fontSize="small" />
            </Link>
          </div>

          {isLoading && !curated.length ? (
            <ProductSkeletonGrid count={5} />
          ) : curated.length ? (
            <div className="nova-product-grid">
              {curated.map((product) => (
                <Product key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <div className="nova-card nova-card--pad home-empty">
              <p>New arrivals are landing soon. Explore the full catalog in the meantime.</p>
              <Link to="/products" className="nova-btn nova-btn--sm">
                Browse products
              </Link>
            </div>
          )}
        </section>

        {/* PROMISE STRIP */}
        <section className="nova-section">
          <div className="nova-ink-panel home-promise">
            <div>
              <p className="nova-eyebrow nova-accent">Why shop with us</p>
              <h2>Thoughtful commerce, end to end.</h2>
              <p>
                Complimentary delivery, a 30-day return window, and secure,
                server-verified checkout on every order.
              </p>
            </div>
            <Link to="/products" className="nova-btn nova-btn--dark home-promise-btn">
              Start shopping
            </Link>
          </div>
        </section>
      </div>
    </>
  );
};

export default Home;
