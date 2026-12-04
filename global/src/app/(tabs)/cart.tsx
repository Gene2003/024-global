import { View, Text, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { TouchableOpacity } from 'react-native'
import React from 'react'
import { useCart } from '../../../context/CartContext'
import { router, useRouter } from 'expo-router'
import Header from '../../../components/Header'
import CartItem from '../../../components/CartItem'

export default function Cart() {
  const {cartItems, cartTotal, removeFromCart, updateQuantity} = useCart()
  const router = useRouter()
  const SHIPPING: number = 0

  return (
    <SafeAreaView className='flex-1 bg-surface' edges={['top']}>
      <Header title="My Cart" showBackButton/>

      {cartItems.length > 0 ? (
        <>
        <ScrollView className='flex-1 px-4 mt-4' showsVerticalScrollIndicator={false}>
          {cartItems.map((item, index) => (
            <CartItem key={item.id}
            item={item}
            onRemove={() => removeFromCart(item.id)}
            onUpdateQuantity={(quantity) => updateQuantity(item.id, quantity)}
            />
          ))}
          </ScrollView>
          {/* Order summary */}
          <View className="p-4 bg-white rounded-t-3xl" style={{ elevation: 8 }}>
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-sm text-gray-500">Subtotal</Text>
              <Text className="text-base font-medium text-gray-900">Ksh {cartTotal.toLocaleString()}</Text>
            </View>
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-sm text-gray-500">Shipping</Text>
              <Text className="text-base font-medium text-gray-900">
                {SHIPPING === 0 ? 'Free' : `Ksh ${SHIPPING.toLocaleString()}`}
              </Text>
            </View>
            <View className="flex-row justify-between items-center mb-4 pt-3 border-t border-gray-100">
              <Text className="text-base font-bold text-gray-900">Total</Text>
              <Text className="text-xl font-bold text-primary">Ksh {(cartTotal + SHIPPING).toLocaleString()}</Text>
            </View>
            <View className="bg-primary rounded-full">
              <TouchableOpacity
                style={{ paddingVertical: 16, alignItems: 'center' }}
                onPress={() => router.push('/checkout' as any)}
              >
                <Text className="text-white font-bold text-base">Checkout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </>
      ) : (
        <View className='flex-1 items-center justify-center'>
          <Text className='text-secondary text-lg'>Your cart is empty</Text>
          <TouchableOpacity onPress={()=>router.push('/')}
            className='mt-4'>
            <Text className='text-primary font-bold'>Start Shopping</Text>
          </TouchableOpacity>

        </View>
      )}
    </SafeAreaView>
  )
}