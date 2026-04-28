const CART_KEY = 'hospital_shopping_cart'

export const getCart = () => {
  const cart = localStorage.getItem(CART_KEY)
  return cart ? JSON.parse(cart) : []
}

export const saveCart = (cart) => {
  localStorage.setItem(CART_KEY, JSON.stringify(cart))
}

export const clearCart = () => {
  localStorage.removeItem(CART_KEY)
}

export const addToCart = (product, quantity = 1) => {
  const cart = getCart()
  const existingItem = cart.find(item => item.productId === product.id)
  
  if (existingItem) {
    existingItem.quantity += quantity
  } else {
    cart.push({
      productId: product.id,
      productName: product.name,
      specification: product.specification,
      price: product.price,
      quantity: quantity,
      image: product.image
    })
  }
  
  saveCart(cart)
  return cart
}

export const removeFromCart = (productId) => {
  const cart = getCart()
  const index = cart.findIndex(item => item.productId === productId)
  
  if (index !== -1) {
    cart.splice(index, 1)
    saveCart(cart)
  }
  
  return cart
}

export const updateCartQuantity = (productId, quantity) => {
  const cart = getCart()
  const item = cart.find(item => item.productId === productId)
  
  if (item) {
    if (quantity <= 0) {
      return removeFromCart(productId)
    }
    item.quantity = quantity
    saveCart(cart)
  }
  
  return cart
}

export const getCartCount = () => {
  const cart = getCart()
  return cart.reduce((total, item) => total + item.quantity, 0)
}

export const getCartTotal = () => {
  const cart = getCart()
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0)
}
