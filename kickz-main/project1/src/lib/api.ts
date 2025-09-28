export interface Shoe {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand: string;
  category: string;
  thumbnail: string;
  images: string[];
}

export async function fetchAllShoes(): Promise<Shoe[]> {
  const categories = ["mens-shoes", "womens-shoes", "mens-shirts", "tops", "womens-bags", "sunglasses"];
  let allProducts: Shoe[] = [];

  for (const cat of categories) {
    const res = await fetch(`https://dummyjson.com/products/category/${cat}`);
    if (!res.ok) {
      console.error(`Failed to fetch category: ${cat}, Status: ${res.status}`);
      continue;
    }
    const data = await res.json();
    allProducts = allProducts.concat(data.products);
  }

  return allProducts;
}

export async function fetchShoeDetails(id: number): Promise<Shoe> {
  const res = await fetch(`https://dummyjson.com/products/${id}`);
  if (!res.ok) {
    throw new Error("Failed to fetch shoe details");
  }
  const data = await res.json();
  return data;
}