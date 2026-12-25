import { Account, Client, Functions, ID, Query, Storage, TablesDB } from "appwrite";

const endpoint = import.meta.env.VITE_APPWRITE_ENDPOINT || "https://fra.cloud.appwrite.io/v1";
const projectId = import.meta.env.VITE_APPWRITE_PROJECT_ID || "stride-commerce";

export const appwriteClient = new Client().setEndpoint(endpoint).setProject(projectId);
export const account = new Account(appwriteClient);
export const tables = new TablesDB(appwriteClient);
export const storage = new Storage(appwriteClient);
export const functions = new Functions(appwriteClient);
export const STRIDE_ORDERS_FUNCTION_ID = "stride-orders-api";
export const STRIDE_SUPPORT_FUNCTION_ID = "stride-support-api";
export { ID, Query };

export const STRIDE_DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID || "stride_store";
export const STRIDE_PRODUCTS_TABLE = "products";
export const STRIDE_CATEGORIES_TABLE = "categories";
export const STRIDE_ORDERS_TABLE = "orders";
export const STRIDE_SETTINGS_TABLE = "store_settings";
export const STRIDE_PRODUCT_BUCKET = import.meta.env.VITE_APPWRITE_PRODUCT_BUCKET || "product-images";

export function productImageUrl(fileId: string) {
  return storage.getFileView(STRIDE_PRODUCT_BUCKET, fileId);
}
