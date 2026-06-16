/**
 * Shared helper for resolving featured-product handles to live Storefront data.
 *
 * Sanity owns the editorial choice of WHAT to feature (the product handles);
 * Shopify owns the live commerce data (title, price, image). Any route that
 * renders Sanity sections can call this to resolve a featured section's handles
 * into real products, so the logic lives in one place instead of per-route.
 */

type SectionLike = {
  _type: string;
  productHandles?: string[];
};

const FEATURED_PRODUCT_QUERY = `#graphql
  fragment FeaturedProduct on Product {
    id
    title
    handle
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    featuredImage {
      id
      url
      altText
      width
      height
    }
  }
  query FeaturedProduct($handle: String!, $country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      ...FeaturedProduct
    }
  }
` as const;

/**
 * Given the sections of a Sanity page, find the featured section, pull its
 * handles, and resolve each one against the Storefront API in parallel.
 * Returns an array of products (missing/invalid handles are dropped). Never
 * throws — a failed product fetch must not take down the page.
 */
export async function resolveFeaturedProducts(
  storefront: any,
  sections: SectionLike[] | undefined,
): Promise<any[]> {
  const featuredSection = sections?.find(
    (s) => s._type === 'featuredProductsSection',
  );
  const handles: string[] = featuredSection?.productHandles ?? [];

  if (handles.length === 0) return [];

  const results = await Promise.all(
    handles.map((handle) =>
      storefront
        .query(FEATURED_PRODUCT_QUERY, {variables: {handle}})
        .then((res: any) => res?.product ?? null)
        .catch((error: Error) => {
          console.error(`Featured product "${handle}" failed:`, error);
          return null;
        }),
    ),
  );

  return results.filter(Boolean);
}
