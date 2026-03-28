// Shared types reference (JSDoc style for JS project)
// These are just for documentation — actual usage is plain JS objects

/**
 * @typedef {Object} Shop
 * @property {number} id
 * @property {string} name
 * @property {string|null} owner_name
 * @property {string|null} phone
 * @property {string|null} area
 * @property {string|null} pincode
 * @property {string|null} category
 * @property {boolean} is_active
 * @property {string} created_at
 */

/**
 * @typedef {Object} Product
 * @property {number} id
 * @property {number} shop_id
 * @property {string} name
 * @property {string|null} description
 * @property {number} price
 * @property {string|null} image_url
 * @property {string|null} category
 * @property {boolean} is_available
 * @property {{name: string, area: string|null}} [shops]
 */

/**
 * @typedef {Object} Order
 * @property {number} id
 * @property {string} customer_name
 * @property {string} customer_phone
 * @property {string} delivery_address
 * @property {string|null} pincode
 * @property {number} total_amount
 * @property {string} payment_method
 * @property {string} status
 * @property {string} created_at
 * @property {OrderItem[]} [order_items]
 */

/**
 * @typedef {Object} OrderItem
 * @property {number} id
 * @property {number} order_id
 * @property {number} product_id
 * @property {number} shop_id
 * @property {number} quantity
 * @property {number} price_at_order
 * @property {{name: string}} [products]
 */

/**
 * @typedef {Object} CartItem
 * @property {number} product_id
 * @property {number} shop_id
 * @property {string} name
 * @property {number} price
 * @property {number} quantity
 */

export {}
