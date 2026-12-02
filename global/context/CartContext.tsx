import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { Product } from '../types'


type WishlistContextType = {
    wishlist: any[]
    loading: boolean
    toggleWishlist: (product: any) => void
    isInWishlist: (productId: string) => boolean
}

export type CartItem = {
    id: string
    product_id: string
    product: Product;
    price: number
    quantity: number
}
type CartContextType = {
    cartItems: CartItem[],
    addToCart: (product: Product, quantity?: number) => void
    removeFromCart: (id: string) => void
    updateQuantity: (id: string, quantity: number) => void
    clearCart: () => void
    cartTotal: number
    itemCount: number
    isLoading: boolean
}
const CartContext = createContext<CartContextType | undefined>(undefined)
const round = (n: number) => Math.round(n * 100) / 100

export function CartProvider({ children }: { children: ReactNode }) {

    const [cartItems, setCartItems] = useState<CartItem[]>([])
    const [isLoading, setIsLoading] = useState(false)

    const fetchCartItems = async () => {
        setIsLoading(true)
        const serverCart: CartItem[] = []
        const mappedItems: CartItem[] = serverCart.map((item) => ({
            id: item.product._id,
            product_id: item.product_id,
            product: item.product,
            price: item.price,
            quantity: item.quantity
        }))
        setCartItems(mappedItems)
        setIsLoading(false)
    }

  const addToCart = (product: Product, quantity: number = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product._id)
      const stock = product.stock ?? Infinity

      // already in cart → add to the existing amount (but not more than stock)
      if (existing) {
        return prev.map((item) =>
          item.id === product._id
            ? { ...item, quantity: round(Math.min(item.quantity + quantity, stock)) }
            : item
        )
      }

      // new item
      return [
        ...prev,
        {
          id: product._id,
          product_id: product._id,
          product,
          price: product.price ?? 0,
          quantity: round(Math.min(quantity, stock)),
        },
      ]
    })
  }

  const removeFromCart = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id))
  }

  const updateQuantity = (id: string, quantity: number) => {
    // 0 or less → remove the item
    if (quantity <= 0) {
      removeFromCart(id)
      return
    }
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item
        const stock = item.product.stock ?? Infinity
        return { ...item, quantity: round(Math.min(quantity, stock)) }
      })
    )
  }

  const clearCart = () => setCartItems([])

  // recalculated automatically whenever the cart changes
  const cartTotal = useMemo(
    () => round(cartItems.reduce((total, item) => total + item.price * item.quantity, 0)),
    [cartItems]
  )

  // number of different products (so 2.5 kg of beans counts as 1 on the badge)
  const itemCount = cartItems.length

  return (
    <CartContext.Provider
      value={{ cartItems, addToCart, removeFromCart, updateQuantity, clearCart, cartTotal, itemCount, isLoading }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}