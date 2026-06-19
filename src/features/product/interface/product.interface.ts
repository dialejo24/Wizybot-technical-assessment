/**
 * Represents the raw structure of a product row from the CSV file.
 */
export interface ProductRecord {
  displayTitle: string;
  embeddingText: string;
  url: string;
  imageUrl: string;
  productType: string;
  discount: string;
  price: string;
  variants: string;
  createDate: string;
  [key: string]: string;
}

/**
 * Represents a product after being processed and returned to the chatbot.
 */
export interface Product {
  title: string;
  price: string;
  productType: string;
  variants: string;
  url: string;
  discount: boolean;
}