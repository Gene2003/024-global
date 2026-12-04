import { View, Text, TextInput, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import React, { useEffect, useMemo, useState } from 'react'
import { DUMMY_PRODUCTS } from '../../constants/products'
import { SafeAreaView } from 'react-native-safe-area-context'
import Header from '../../components/Header'
import ProductCard from '../../components/ProductCard'
import { COLORS } from '../../constants'
import { Touchable } from 'react-native-gesture-handler'
import type { Product } from '../../types'

export default function Shop() {

    const [products, setProducts] = useState<Product[]>([])
    const [loading, setLoading] = useState(true)
    const [loadingMore, setLoadingMore] = useState(false)
    const [page, setPage] = useState(1)
    const [hasMore, setHasMore] = useState(true);

    const fetchProducts = async (pageNumber = 1) =>{
        if(pageNumber ===1){
            setLoading(true)
        }else{
            setLoadingMore(true)
        }
        try {
            const start = (pageNumber - 1) * 10;
            const end = start + 10;
            const paginatedData = DUMMY_PRODUCTS.slice(start, end)
            if (pageNumber === 1){
                setProducts(paginatedData)
            }else{
                setProducts(prev=> [...prev, ...paginatedData])
            }

            setHasMore(end< DUMMY_PRODUCTS.length)
            setPage(pageNumber)

        } catch (error) {
            console.error("pagination error:", error)
        }finally{
            setLoading(false)
            setLoadingMore(false)
        }

    }

    const loadMore = ()=>{
        if(!loadingMore && !loading && hasMore){
            fetchProducts(page + 1)
        }
    }
    useEffect(()=>{
        fetchProducts(1)
    },[])
    
  return (
   <SafeAreaView className='flex-1 bg-surface' edges={['top']}>
    <Header title='shop' showBackButton showCart />
    <View className='flex-row gap-2 mb-3 mx-4 my-2'>
        <View className='flex-1 flex-row items-center bg-white rounded-xl border border-grey-100'>
            <Ionicons name='search' className="ml-4" size={20}
            color='#64748B'/>
            <TextInput className='flex-1 ml-2 text-primary px-4 py-3' placeholder='Search products...'
            returnKeyType='search'/>
        </View>
        {/*filter icon*/}
        <TouchableOpacity className='bg-gray-800 w-12 h-12 items-center justify-center rounded-xl'>
            <Ionicons name='options-outline' size={24}
            color='white'/>
        </TouchableOpacity>
    </View>

    {loading ? (
        <View>
            <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
    ) : (
        <FlatList data={products} keyExtractor={(item)=>
            item._id} numColumns={2} contentContainerStyle=
            {{padding: 16, paddingBottom: 100}}
            columnWrapperStyle={{ justifyContent:
                'space-between' }} renderItem={({item})=>(
                    <ProductCard product={item}/>
                )} 
                
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={
                    loadingMore ? (
                        <View>
                           <ActivityIndicator size="small" color={COLORS.primary} /> 
                        </View>
                    ) : null
                }
                ListEmptyComponent={
                    !loading && (
                        <View className='flex-1 items-center justify-center py-20'>
                            <Text className='text-secondary'>No
                                products found
                            </Text>

                        </View>
                    )
                }
                
                />

    )}
   </SafeAreaView>
  )
}

