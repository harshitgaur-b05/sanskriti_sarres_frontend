/** Shared by the admin forms, the product filters and the homepage wedding cards. */
export const WEDDING_EVENTS = ["Engagement", "Cocktail", "Reception", "Sangeet", "Mehendi"];

// Add a type here and it appears in the admin form; shoppers see it once a product uses it.
export const PRODUCT_TYPES = ["Saree", "Lehenga", "Suit", "Gown"];

/** Products saved before types existed are all sarees. */
export const productTypeOf = (p: { productType?: string }) => p.productType?.trim() || "Saree";
