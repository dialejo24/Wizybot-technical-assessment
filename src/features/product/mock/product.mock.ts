import { ProductRecord } from "../interface/product.interface";

// Mock product records simulating CSV data
export const mockRecords: ProductRecord[] = [
  {
    displayTitle: 'iPhone 12',
    embeddingText: 'iPhone 12 Technology technology celulares Color Black Blue',
    url: 'https://store.com/iphone-12',
    imageUrl: 'https://store.com/iphone-12.png',
    productType: 'Technology',
    discount: '1',
    price: '900.0 USD',
    variants: 'Color (Black, Blue)',
    createDate: '2024-04-30',
  },
  {
    displayTitle: 'Apple Watch SE',
    embeddingText: 'Apple Watch SE Technology technology Color Blue White Black',
    url: 'https://store.com/apple-watch',
    imageUrl: 'https://store.com/apple-watch.png',
    productType: 'Technology',
    discount: '0',
    price: '180.0 USD',
    variants: 'Color (Blue, White, Black)',
    createDate: '2024-04-30',
  },
  {
    displayTitle: 'Luv Betsey Dress',
    embeddingText: 'Luv Betsey Dress Clothing fashion Size S M L',
    url: 'https://store.com/dress',
    imageUrl: 'https://store.com/dress.png',
    productType: 'Clothing',
    discount: '1',
    price: '17.0 USD',
    variants: 'Size (S, M, L)',
    createDate: '2024-04-30',
  },
];