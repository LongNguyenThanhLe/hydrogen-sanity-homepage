import {Link} from 'react-router';
import {urlForImage} from '~/lib/image';
import {PortableTextRenderer} from '~/components/PortableTextRenderer';

/**
 * Renders an array of Sanity page sections. Single source of truth for the
 * section-type -> component mapping, shared by every route rendering Sanity
 * page content (home + dynamic pages).
 */

type Section = {
  _type: string;
  _key: string;
  heading?: string;
  subheading?: string;
  ctaLabel?: string;
  ctaHref?: string;
  body?: any;
  productHandles?: string[];
  backgroundImage?: any;
};

type FeaturedProduct = {
  id: string;
  title: string;
  handle: string;
  priceRange?: {
    minVariantPrice?: {amount?: string; currencyCode?: string};
  };
  featuredImage?: {url?: string; altText?: string | null};
};

function HeroSection({section}: {section: Section}) {
  // urlForImage builds an optimized CDN URL from the Sanity image reference.
  // We request a fixed width and auto format so the CDN serves an appropriately
  // sized, modern-format image rather than the original upload. Hotspot/crop
  // chosen by the editor are respected automatically.
  const bgUrl = section.backgroundImage
    ? urlForImage(section.backgroundImage).width(1600).auto('format').url()
    : null;

  return (
    <section
      className="section-hero"
      style={
        bgUrl
          ? {
              backgroundImage: `linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.35)), url(${bgUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              color: 'white',
              padding: '4rem 2rem',
              minHeight: '60vh',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }
          : undefined
      }
    >
      <h2>{section.heading}</h2>
      {section.subheading ? <p>{section.subheading}</p> : null}
      {section.ctaLabel ? (
        <Link
          to={section.ctaHref || '#'}
          style={{
            display: 'inline-block',
            marginTop: '1rem',
            padding: '0.75rem 1.5rem',
            background: 'transparent',
            border: '1px solid white',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '4px',
            fontWeight: 600,
            width: 'fit-content',
          }}
        >
          {section.ctaLabel}
        </Link>
      ) : null}
    </section>
  );
}

function RichTextSection({section}: {section: Section}) {
  return (
    <section className="section-richtext">
      {section.heading ? <h2>{section.heading}</h2> : null}
      <PortableTextRenderer value={section.body} />
    </section>
  );
}

function FeaturedProductsSection({
  section,
  products,
}: {
  section: Section;
  products: FeaturedProduct[];
}) {
  return (
    <section className="section-featured" style={{padding: '2rem'}}>
      {section.heading ? <h2>{section.heading}</h2> : null}
      {products.length === 0 ? (
        <p>No products to show.</p>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: '1.5rem',
            marginTop: '1rem',
          }}
        >
          {products.map((product) => (
            <Link
              key={product.id}
              to={`/products/${product.handle}`}
              style={{textDecoration: 'none', color: 'inherit'}}
            >
              {product.featuredImage?.url ? (
                <img
                  src={product.featuredImage.url}
                  alt={product.featuredImage.altText || product.title}
                  style={{
                    width: '100%',
                    aspectRatio: '1 / 1',
                    objectFit: 'cover',
                    borderRadius: '8px',
                  }}
                />
              ) : null}
              <h3 style={{margin: '0.75rem 0 0.25rem'}}>{product.title}</h3>
              {product.priceRange?.minVariantPrice ? (
                <p style={{margin: 0, opacity: 0.8}}>
                  {product.priceRange.minVariantPrice.amount}{' '}
                  {product.priceRange.minVariantPrice.currencyCode}
                </p>
              ) : null}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export function SectionRenderer({
  sections,
  featuredProducts = [],
}: {
  sections?: Section[];
  featuredProducts?: FeaturedProduct[];
}) {
  if (!sections?.length) {
    return <p>No content yet.</p>;
  }

  return (
    <div className="sections">
      {sections.map((section) => {
        switch (section._type) {
          case 'heroSection':
            return <HeroSection key={section._key} section={section} />;
          case 'richTextSection':
            return <RichTextSection key={section._key} section={section} />;
          case 'featuredProductsSection':
            return (
              <FeaturedProductsSection
                key={section._key}
                section={section}
                products={featuredProducts}
              />
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
