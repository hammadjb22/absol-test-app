import React from 'react';
import {
    Dimensions,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

// Types for props
interface ItemCardProps {
  /** Unique identifier for the item */
  id: string;
  /** Name of the item */
  name: string;
  /** Price of the item */
  price: number;
  /** URL of the item image */
  imageUrl: string;
  /** Optional: Currency symbol (default: $) */
  currency?: string;
  /** Optional: Function called when card is pressed */
  onPress?: (id: string) => void;
  /** Optional: Width of the card */
  width?: number;
  /** Optional: Height of the card */
  height?: number;
  /** Optional: Test ID for testing */
  testID?: string;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const ItemCard: React.FC<ItemCardProps> = ({
  id,
  name,
  price,
  imageUrl,
  currency = '$',
  onPress,
  width = (SCREEN_WIDTH - 32) / 2, // Default: half screen minus padding
  height = 200,
  testID,
}) => {
  // Handle press event
  const handlePress = () => {
    if (onPress) {
      onPress(id);
    }
  };

  // Format price with currency
  const formattedPrice = `${currency}${price.toFixed(2)}`;

  return (
    <TouchableOpacity
      style={[styles.container, { width, height }]}
      onPress={handlePress}
      activeOpacity={0.8}
      testID={testID}
      accessible={true}
      accessibilityLabel={`${name}, price ${formattedPrice}`}
      accessibilityRole="button"
    >
      {/* Image Container */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: imageUrl }}
          style={styles.image}
          resizeMode="cover"
          accessibilityLabel={`Image of ${name}`}
          testID={`${testID}-image`}
        />
        
        {/* Optional: Fallback if image fails to load */}
        <View style={styles.imageFallback}>
          <Text style={styles.fallbackText}>No Image</Text>
        </View>
      </View>

      {/* Content Container */}
      <View style={styles.contentContainer}>
        {/* Item Name */}
        <Text 
          style={styles.name} 
          numberOfLines={2}
          ellipsizeMode="tail"
          testID={`${testID}-name`}
        >
          {name}
        </Text>

        {/* Item Price */}
        <Text 
          style={styles.price}
          testID={`${testID}-price`}
        >
          {formattedPrice}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

// Styles
const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    margin: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  imageContainer: {
    flex: 3,
    backgroundColor: '#F5F5F5',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fallbackText: {
    color: '#757575',
    fontSize: 14,
    fontWeight: '500',
  },
  contentContainer: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 4,
    flexShrink: 1,
  },
  price: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2196F3',
  },
});

export default ItemCard;