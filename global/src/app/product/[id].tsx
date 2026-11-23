import { View, Text, ActivityIndicator, ScrollView, Image, Dimensions, TouchableOpacity, TextInput } from 'react-native'
import type { ImageSourcePropType } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import React, { useEffect, useState } from 'react'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useCart } from '../../../context/CartContext'
import { useWishlist } from '../../../context/WishlistContext'
import { DUMMY_PRODUCTS } from '../../../constants/products'
import { COLORS } from '../../../constants'
import type { Product } from '../../../types'

const { width } = Dimensions.get('window')
const IMAGE_HEIGHT = width * 0.8

const toSource = (img: string | number): ImageSourcePropType =>
  typeof img === 'number' ? img : { uri: img }

export default function ProductDetails() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { addToCart, itemCount } = useCart()
  const { toggleWishlist, isInWishlist } = useWishlist()

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [quantityText, setQuantityText] = useState('1')

  const fetchProduct = async () => {
    const found = DUMMY_PRODUCTS.find((p) => p._id === id) ?? null // TODO: fetch from API
    setProduct(found)
    setQuantity(1)
    setQuantityText('1')
    setLoading(false)
  }

  useEffect(() => {
    fetchProduct()
  }, [id])

  if (loading) {
    return (
      <SafeAreaView className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#007AFF" />
      </SafeAreaView>
    )
  }

  if (!product) {
    return (
      <SafeAreaView className="flex-1 justify-center items-center bg-white">
        <Text className="text-gray-500 mb-4">Product not found</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-primary font-bold">Go back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    )
  }

  // ---- quantity / stock logic ----
  const unit = product.unit ?? 'item'
  const stock = product.stock ?? 0
  const price = product.price ?? 0
  const step = unit === 'kg' ? 0.5 : 1          // kg can be bought in half-kg steps
  const inStock = stock >= step
  const total = price * quantity

  const round = (n: number) => Math.round(n * 100) / 100
  const clamp = (n: number) => Math.min(Math.max(round(n), 0.1), stock)

const updateQuantity = (n: number) => {
  const value = clamp(n)
  setQuantity(value)
  setQuantityText(String(value))
}
  const increase = () => updateQuantity(quantity + step) 
  const decrease = () => updateQuantity(quantity - step)

  const handleTyping = (text: string) => {
  const cleaned = text.replace(',', '.').replace(/[^0-9.]/g, '')
  if ((cleaned.match(/\./g) || []).length > 1) return
  setQuantityText(cleaned)

  const n = parseFloat(cleaned)
  if (!isNaN(n) && n > 0) setQuantity(Math.min(round(n), stock)) // updates total live
}

// when the user leaves the field: fix empty / too-big values
const handleDoneTyping = () => {
  const n = parseFloat(quantityText)
  updateQuantity(isNaN(n) || n <= 0 ? step : n)
}

  const isLiked = isInWishlist(product._id)

  const handleAddToCart = () => {
    if (!inStock) return
    addToCart(product, quantity)
  }

  return (
    <View className="flex-1 bg-white">
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Image carousel */}
        <View className="relative bg-gray-100 mb-4" style={{ height: IMAGE_HEIGHT}}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={16}
            onScroll={(e) => setActiveImageIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
          >
            {product.images?.map((img, index) => (
              <Image key={index} source={toSource(img)} style={{ width, height: IMAGE_HEIGHT }} resizeMode="cover" />
            ))}
          </ScrollView>

          {(product.images?.length ?? 0) > 1 && (
            <View className="absolute bottom-4 w-full flex-row justify-center gap-2">
              {product.images!.map((_, i) => (
                <View
                  key={i}
                  className={`h-2 rounded-full ${i === activeImageIndex ? 'w-6 bg-white' : 'w-2 bg-white/50'}`}
                />
              ))}
            </View>
          )}
        </View>

        {/* Product info */}
        <View className="px-5">
          {/* Title & rating */}
          <View className="flex-row justify-between items-start mb-2">
            <Text className="text-2xl font-bold text-primary flex-1 mr-4">{product.name}</Text>
            <View className="flex-row items-center">
              <Ionicons name="star" size={14} color="#F59E0B" />
              <Text className="text-sm font-bold ml-1">4.6</Text>
              <Text className="text-xs text-secondary ml-1">(85)</Text>
            </View>
          </View>

          {/* Price */}
          <Text className="text-2xl font-bold text-primary mb-2">
            Ksh {price}
            <Text className="text-base font-normal text-gray-500"> per {unit}</Text>
          </Text>

          {/* Stock */}
          <View className="flex-row items-center mb-6">
            <View className={`w-2 h-2 rounded-full mr-2 ${inStock ? 'bg-green-500' : 'bg-red-500'}`} />
            <Text className={`text-sm font-medium ${inStock ? 'text-green-600' : 'text-red-500'}`}>
              {inStock ? `${stock} ${unit} in stock` : 'Out of stock'}
            </Text>
          </View>

          {/* Quantity selector */}
          {inStock && (
            <View className="mb-6">
              <Text className="text-base font-bold text-primary mb-3">Quantity ({unit})</Text>
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center bg-gray-100 rounded-full">
                  <TouchableOpacity
                    onPress={decrease}
                    disabled={quantity <= 0.1}
                    className="w-11 h-11 items-center justify-center"
                  >
                    <Ionicons name="remove" size={20} color={quantity <= 0.1 ? '#9CA3AF' : '#111'} />
                  </TouchableOpacity>

                  <View className="flex-row items-center justify-center w-24">
                    <TextInput
                    value={quantityText}
                    onChangeText={handleTyping}
                    onBlur={handleDoneTyping}
                    onSubmitEditing={handleDoneTyping}
                    keyboardType='decimal-pad'
                    returnKeyType='done'
                    selectTextOnFocus
                    maxLength={6}
                    className="text-lg font-bold text-center min-w[40px] py-1 border-gray-300"
                    />
                    <Text className="text-lg font-bold ml-1">{unit}</Text>
                    </View>

                  <TouchableOpacity
                    onPress={increase}
                    disabled={quantity >= stock}
                    className="w-11 h-11 items-center justify-center"
                  >
                    <Ionicons name="add" size={20} color={quantity >= stock ? '#9CA3AF' : '#111'} />
                  </TouchableOpacity>
                </View>

                <View className="items-end">
                  <Text className="text-xs text-gray-500">Total</Text>
                  <Text className="text-xl font-bold text-primary">Ksh {round(total).toLocaleString()}</Text>
                </View>
              </View>

              {quantity >= stock && (
                <Text className="text-xs text-orange-500 mt-2">
                  That's all we have in stock right now.
                </Text>
              )}
            </View>
          )}

          {/* Description */}
          <Text className="text-base font-bold text-primary mb-2">Description</Text>
          <Text className="text-base text-secondary leading-6 mb-6">{product.description}</Text>
        </View>
      </ScrollView>

      {/* Header actions */}
      <View className="absolute top-12 left-4 right-4 flex-row justify-between items-center z-10">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 bg-white/80 rounded-full items-center justify-center"
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => toggleWishlist(product)}
          className="w-10 h-10 bg-white/80 rounded-full items-center justify-center"
        >
          <Ionicons name={isLiked ? 'heart' : 'heart-outline'} size={22} color={isLiked ? '#EF4444' : COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 flex-row items-center">
        {/* shadow lives on a plain View, not the TouchableOpacity */}
        <View
          className={`flex-1 rounded-full ${inStock ? 'bg-primary' : 'bg-gray-300'}`}
          style={{ elevation: 4 }}
        >
          <TouchableOpacity
            onPress={handleAddToCart}
            disabled={!inStock}
            className="py-4 rounded-full flex-row items-center justify-center"
          >
            <Ionicons name="bag-outline" size={20} color="white" />
            <Text className="text-white font-bold text-base ml-2">
              {inStock ? `Add ${quantity} ${unit} · Ksh ${round(total).toLocaleString()}` : 'Out of stock'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => router.push('/(tabs)/cart')} className="w-14 h-12 ml-3 items-center justify-center">
          <Ionicons name="cart-outline" size={26} color="#111" />
          {itemCount > 0 && (
            <View className="absolute top-0 right-1 min-w-[16px] h-4 px-1 bg-black rounded-full items-center justify-center">
              <Text className="text-white text-[9px] font-bold">{itemCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  )
}