import { View, Text, Image, TouchableOpacity } from 'react-native'
import React from 'react'
import { Ionicons } from '@expo/vector-icons'
import type { CartItem as CartItemType } from '../context/CartContext'

type CartItemProps = {
  item: CartItemType
  onRemove: () => void
  onUpdateQuantity: (quantity: number) => void
}

export default function CartItem({ item, onRemove, onUpdateQuantity }: CartItemProps) {
  const img = item.product.images?.[0]
  // require() images are numbers → pass directly; web URLs are strings → wrap in { uri }
  const imageSource = typeof img === 'number' ? img : { uri: img }

  const unit = item.product.unit ?? 'item'
  const step = unit === 'kg' ? 0.5 : 1
  const lineTotal = Math.round(item.price * item.quantity * 100) / 100

  return (
    <View className="flex-row mb-4 bg-white p-3 rounded-xl">
      {/* Image: needs a fixed size */}
      <View className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 mr-3">
        {img ? (
          <Image source={imageSource} className="w-full h-full" resizeMode="cover" />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Ionicons name="image-outline" size={24} color="#9CA3AF" />
          </View>
        )}
      </View>

      <View className="flex-1 justify-between">
        {/* Product details */}
        <View className="flex-row justify-between items-start">
          <View className="flex-1 mr-2">
            <Text className="text-primary font-medium text-sm mb-1" numberOfLines={2}>
              {item.product.name}
            </Text>
            <Text className="text-secondary text-xs">Ksh {item.price} per {unit}</Text>
          </View>
          <TouchableOpacity onPress={onRemove}>
            <Ionicons name="close-circle-outline" size={20} color="#FF4C38" />
          </TouchableOpacity>
        </View>

        {/* Quantity + line total */}
        <View className="flex-row justify-between items-center mt-2">
          <View className="flex-row items-center bg-gray-100 rounded-full">
            <TouchableOpacity
              onPress={() => onUpdateQuantity(item.quantity - step)}
              className="w-8 h-8 items-center justify-center"
            >
              <Ionicons name="remove" size={16} color="#111" />
            </TouchableOpacity>
            <Text className="text-sm font-bold mx-1">
              {item.quantity} {unit}
            </Text>
            <TouchableOpacity
              onPress={() => onUpdateQuantity(item.quantity + step)}
              className="w-8 h-8 items-center justify-center"
            >
              <Ionicons name="add" size={16} color="#111" />
            </TouchableOpacity>
          </View>
          <Text className="text-base font-bold text-primary">Ksh {lineTotal.toLocaleString()}</Text>
        </View>
      </View>
    </View>
  )
}