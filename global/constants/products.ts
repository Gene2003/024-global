
import { Product } from '../types'

export const DUMMY_PRODUCTS: Product[] = [
  { _id: '1', name: 'Fresh Beans',     description: 'Locally grown fresh beans', category: 'Vegetables', price: 3.99, unit: 'kg', stock: 50, images: [require('../assets/home/products/beans.jpg')] },
  { _id: '2', name: 'Organic Carrots', description: 'Crunchy organic carrots',   category: 'Vegetables', price: 2.49, unit: 'kg', stock: 50, images: [require('../assets/home/products/potato.jpg')] },
  { _id: '3', name: 'Capsicum',    description: 'High-quality capsicum',  category: 'Vegetables',     price: 1.99, unit: 'kg', stock: 50, images: [require('../assets/home/products/capsicum.jpg')] },
  { _id: '4', name: 'Tomato',   description: 'Sweet ripe tomato',        category: 'Fruits',     price: 1.29, unit: 'kg', stock: 50, images: [require('../assets/home/products/tomato.jpg')] },
]