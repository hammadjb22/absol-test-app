import axios from 'axios';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ItemCard from '../components/ItemCard';

// Types
interface Product {
    id: string;
    name: string;
    price: number;
    image_url: string;
    description?: string;
    category?: string;
}

interface ApiResponse {
    products: Product[];
    total: number;
    skip: number;
    limit: number;
}

const { width } = Dimensions.get('window');
const NUM_COLUMNS = 1;
const CARD_MARGIN = 12; 
const CARD_WIDTH = (width - CARD_MARGIN * (NUM_COLUMNS + 1)) / NUM_COLUMNS;

const Home = () => {

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState<number>(1);
    const [hasMore, setHasMore] = useState<boolean>(true);

    
    const hardcodedData: Product[] = [
        {
            id: '1',
            name: "Macbook Pro Laptop",
            price: 1200,
            image_url: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop",
            description: "Apple Macbook Pro with M2 chip",
            category: "Electronics"
        },
        {
            id: '2',
            name: "Smart Watch R3",
            price: 299.99,
            image_url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w-500&auto=format&fit=crop",
            description: "Latest smart watch with health tracking",
            category: "Wearables"
        },
        {
            id: '3',
            name: "Sparx Running Shoes",
            price: 89.99,
            image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop",
            description: "Comfortable running shoes for daily use",
            category: "Footwear"
        },
        {
            id: '4',
            name: "Wireless Headphones",
            price: 149.99,
            image_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop",
            description: "Noise cancelling wireless headphones",
            category: "Audio"
        },
        {
            id: '5',
            name: "Smartphone X12",
            price: 899.99,
            image_url: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&auto=format&fit=crop",
            description: "Latest smartphone with triple camera",
            category: "Electronics"
        },
        {
            id: '6',
            name: "Gaming Keyboard",
            price: 129.99,
            image_url: "https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=500&auto=format&fit=crop",
            description: "Mechanical RGB gaming keyboard",
            category: "Gaming"
        }
    ];

    const API_CONFIG = {
        baseURL: 'https://dummyjson.com', 
        endpoints: {
            products: '/products',
            search: '/products/search',
        },
    };

    // Custom hook for API calls
    const useProductsAPI = () => {
        const fetchProducts = useCallback(async (pageNum: number = 1, limit: number = 10) => {
            try {
                const skip = (pageNum - 1) * limit;
                const response = await axios.get<ApiResponse>(
                    `${API_CONFIG.baseURL}${API_CONFIG.endpoints.products}`,
                    {
                        params: {
                            limit,
                            skip,
                            select: 'id,title,price,thumbnail,category,description'
                        }
                    }
                );

                // Transform API data to match our Product interface
                const transformedProducts: Product[] = response.data.products.map((product: any) => ({
                    id: product.id.toString(),
                    name: product.title,
                    price: product.price,
                    image_url: product.thumbnail,
                    description: product.description,
                    category: product.category,
                }));

                return {
                    products: transformedProducts,
                    total: response.data.total,
                    hasMore: skip + limit < response.data.total,
                };
            } catch (err) {
                console.error('API Error:', err);
                throw err;
            }
        }, []);

        return { fetchProducts };
    };

    const { fetchProducts } = useProductsAPI();

    
    const loadProducts = useCallback(async (isRefreshing: boolean = false) => {
        try {
            if (isRefreshing) {
                setRefreshing(true);
                setPage(1);
            } else {
                setLoading(true);
            }

            setError(null);

            // Try API first
            const result = await fetchProducts(isRefreshing ? 1 : page);

            if (isRefreshing || page === 1) {
                setProducts(result.products);
            } else {
                setProducts(prev => [...prev, ...result.products]);
            }

            setHasMore(result.hasMore);

            // If API returns empty and we're on first page, use hardcoded data
            if (result.products.length === 0 && (isRefreshing || page === 1)) {
                setProducts(hardcodedData);
                console.log('Using hardcoded data');
            }
        } catch (err) {
            console.log('API failed, using hardcoded data');
            // Fallback to hardcoded data
            if (isRefreshing || page === 1) {
                setProducts(hardcodedData);
            }
            setError('Unable to load new products. Showing cached data.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [page, fetchProducts]);


    useEffect(() => {
        loadProducts();
    }, []);


    const loadMore = useCallback(() => {
        if (!loading && hasMore && !error) {
            setPage(prev => prev + 1);
        }
    }, [loading, hasMore, error]);


    const onRefresh = useCallback(() => {
        loadProducts(true);
    }, [loadProducts]);


    const handleProductPress = useCallback((id: string) => {
        const product = products.find(p => p.id === id);
        Alert.alert(
            product?.name || 'Product',
            `Price: $${product?.price.toFixed(2)}`,
            [{ text: 'OK' }]
        );
    }, [products]);


    const renderProductItem = useCallback(({ item }: { item: Product }) => (
        <ItemCard
            id={item.id}
            name={item.name}
            price={item.price}
            imageUrl={item.image_url}
            onPress={handleProductPress}
            width={CARD_WIDTH}
            height={CARD_WIDTH * 1.3} // Maintain aspect ratio
            testID={`product-${item.id}`}
        />
    ), [handleProductPress]);


    const renderFooter = useCallback(() => {
        if (!loading || !hasMore) return null;
        return (
            <View style={styles.footer}>
                <ActivityIndicator size="small" color="#2196F3" />
            </View>
        );
    }, [loading, hasMore]);


    const renderEmpty = useCallback(() => (
        <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No products found</Text>
            <Text style={styles.emptySubText}>Pull down to refresh</Text>
        </View>
    ), []);

    // Render error state
    const renderError = useCallback(() => (
        <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <Text style={styles.retryText}>Pull down to retry</Text>
        </View>
    ), [error]);

    // Key extractor
    const keyExtractor = useCallback((item: Product) => item.id, []);

    return (
        <SafeAreaView style={styles.container}>

            <View style={styles.header}>
                <Text style={styles.headerTitle}>Products</Text>
                <Text style={styles.productCount}>{products.length} items</Text>
            </View>

        
            <FlatList
                data={products}
                renderItem={renderProductItem}
                keyExtractor={keyExtractor}
                numColumns={NUM_COLUMNS}
                contentContainerStyle={styles.listContainer}
                // columnWrapperStyle={styles.columnWrapper}
                ListHeaderComponent={error ? renderError : null}
                ListEmptyComponent={!loading && products.length === 0 ? renderEmpty : null}
                ListFooterComponent={renderFooter}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={['#2196F3']}
                        tintColor="#2196F3"
                    />
                }
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            />

            {/* Loading overlay for initial load */}
            {loading && page === 1 && (
                <View style={styles.initialLoading}>
                    <ActivityIndicator size="large" color="#2196F3" />
                    <Text style={styles.loadingText}>Loading products...</Text>
                </View>
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
    },
    header: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#f8f9fa',
        borderBottomWidth: 1,
        borderBottomColor: '#e9ecef',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#212121',
    },
    productCount: {
        fontSize: 14,
        color: '#757575',
        marginTop: 4,
    },
    listContainer: {
        padding: CARD_MARGIN,
        paddingBottom: CARD_MARGIN * 2,
    },
    columnWrapper: {
        justifyContent: 'space-between',
        marginBottom: CARD_MARGIN,
    },
    footer: {
        paddingVertical: 20,
        alignItems: 'center',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 50,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#757575',
        marginBottom: 8,
    },
    emptySubText: {
        fontSize: 14,
        color: '#9e9e9e',
    },
    errorContainer: {
        backgroundColor: '#ffebee',
        padding: 16,
        marginHorizontal: CARD_MARGIN,
        marginTop: CARD_MARGIN,
        borderRadius: 8,
        alignItems: 'center',
    },
    errorText: {
        fontSize: 14,
        color: '#d32f2f',
        textAlign: 'center',
    },
    retryText: {
        fontSize: 12,
        color: '#f44336',
        marginTop: 4,
    },
    initialLoading: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#2196F3',
    },
});

export default Home;