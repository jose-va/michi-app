import { ProductFormValues } from "@/common/types/product-form.types";
import { Product, Page } from "@/common/types/product.types";
import {
  buildFeaturedQuery,
  parseFeaturedResponse,
} from "@/common/utils/product-featured";
import { cookies } from "next/headers";

type ReadOverrides = {
  fetcher?: typeof fetch;
  baseUrl?: string;
  headers?: HeadersInit;
};

export class ProductService {
  private static baseUrl = process.env.BACKEND_URL;
  private static async authHeader(): Promise<HeadersInit> {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    return {
      "Content-Type": "application/json",
      ...(token && { Cookie: `token=${token}` }),
    };
  }

  /**
   * Lecturas de la carta: el backend filtra los productos inactivos según la
   * sesión (cookie `token` → `User-Role`; solo `ROLE_ADMIN` los ve), así que se
   * reenvía la cookie y la respuesta no se guarda en la caché de Next.
   * Con overrides (tests) no se leen las cookies: se usan `headers` o ninguna.
   */
  private static async readRequest(
    overrides?: ReadOverrides,
  ): Promise<{ fetcher: typeof fetch; baseUrl?: string; init: RequestInit }> {
    const headers = overrides
      ? (overrides.headers ?? {})
      : await this.authHeader();
    return {
      fetcher: overrides?.fetcher ?? fetch,
      baseUrl: overrides?.baseUrl ?? this.baseUrl,
      init: { method: "GET", headers, cache: "no-store" },
    };
  }

  static async all(overrides?: ReadOverrides): Promise<Product[]> {
    try {
      const { fetcher, baseUrl, init } = await this.readRequest(overrides);
      const response = await fetcher(`${baseUrl}/products/all`, init);

      if (!response.ok) throw new Error(`${response.status}`);
      return response.json();
    } catch (error) {
      console.error("No se encontraron productos: " + error);
      return [];
    }
  }

  static async getProduct(id: string): Promise<Product | undefined> {
    try {
      const response = await fetch(`${this.baseUrl}/products/${id}`, {
        method: "GET",
      });

      if (!response.ok) throw new Error(`${response.status}`);
      return response.json();
    } catch (error) {
      console.error(`No se ha encontrado al producto ${id}:`, error);
      return undefined;
    }
  }

  static async getProducts(
    page: number,
    overrides?: ReadOverrides,
  ): Promise<Page<Product> | undefined> {
    try {
      const { fetcher, baseUrl, init } = await this.readRequest(overrides);
      const response = await fetcher(`${baseUrl}/products?page=${page}`, init);

      if (!response.ok) throw new Error(`${response.status}`);
      return response.json();
    } catch (error) {
      console.error("No se encontraron productos: " + error);
      return undefined;
    }
  }

  static async searchProducts(
    params?: {
      name?: string;
      category?: string;
      allergens?: string[];
    },
    overrides?: ReadOverrides,
  ): Promise<Product[]> {
    try {
      const { fetcher, baseUrl, init } = await this.readRequest(overrides);
      const searchParams = new URLSearchParams();

      if (params?.name) searchParams.set("name", params.name);
      if (params?.category) searchParams.set("category", params.category);
      if (params?.allergens) {
        params.allergens.forEach((a) => searchParams.append("allergens", a));
      }

      const url = `${baseUrl}/products/search?${searchParams.toString()}`;

      const response = await fetcher(url, init);

      if (!response.ok) return [];
      return await response.json();
    } catch (error) {
      console.error("Error en la búsqueda de productos:", error);
      return [];
    }
  }

  static async getFeaturedProducts(
    params?: { name?: string; allergens?: string[] },
    overrides?: ReadOverrides,
  ): Promise<Product[]> {
    try {
      const { fetcher, baseUrl, init } = await this.readRequest(overrides);
      const query = buildFeaturedQuery(params ?? {});
      const url = `${baseUrl}/products/featured${query ? `?${query}` : ""}`;
      const response = await fetcher(url, init);

      if (!response.ok) {
        console.error(
          `Error al obtener productos destacados: ${response.status}`,
        );
        return [];
      }
      return parseFeaturedResponse(await response.json());
    } catch (error) {
      console.error("Error al obtener productos destacados:", error);
      return [];
    }
  }

  static async getVeganProducts(
    params?: { name?: string; allergens?: string[] },
    overrides?: ReadOverrides,
  ): Promise<Product[]> {
    try {
      const { fetcher, baseUrl, init } = await this.readRequest(overrides);
      const query = buildFeaturedQuery(params ?? {});
      const url = `${baseUrl}/products/vegan${query ? `?${query}` : ""}`;
      const response = await fetcher(url, init);

      if (!response.ok) {
        console.error(`Error al obtener productos veganos: ${response.status}`);
        return [];
      }
      return parseFeaturedResponse(await response.json());
    } catch (error) {
      console.error("Error al obtener productos veganos:", error);
      return [];
    }
  }

  static async create(
    data: ProductFormValues,
    overrides?: {
      fetcher?: typeof fetch;
      baseUrl?: string;
      headers?: HeadersInit;
    },
  ): Promise<Product> {
    const fetcher = overrides?.fetcher ?? fetch;
    const baseUrl = overrides?.baseUrl ?? this.baseUrl;
    const response = await fetcher(`${baseUrl}/products`, {
      method: "POST",
      headers: overrides?.headers ?? (await this.authHeader()),
      body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error("No se ha podido crear el producto");
    return await response.json();
  }

  static async update(
    id: string,
    product: Product,
    overrides?: {
      fetcher?: typeof fetch;
      baseUrl?: string;
      headers?: HeadersInit;
    },
  ): Promise<Product> {
    const fetcher = overrides?.fetcher ?? fetch;
    const baseUrl = overrides?.baseUrl ?? this.baseUrl;
    const response = await fetcher(`${baseUrl}/products/${id}`, {
      method: "PUT",
      headers: overrides?.headers ?? (await this.authHeader()),
      body: JSON.stringify(product),
    });

    if (!response.ok) throw new Error("No se ha podido actualizar el producto");
    return response.json();
  }

  static async delete(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/products/${id}`, {
      method: "DELETE",
      headers: await this.authHeader(),
    });

    if (!response.ok) throw new Error("No se ha podido eliminar el producto");
  }

  static async deactivate(id: string): Promise<Product> {
    const response = await fetch(`${this.baseUrl}/products/${id}/deactivate`, {
      method: "PATCH",
      headers: await this.authHeader(),
    });

    if (!response.ok) throw new Error("No se ha podido desactivar el producto");
    return response.json();
  }

  static async activate(id: string): Promise<Product> {
    const response = await fetch(`${this.baseUrl}/products/${id}/activate`, {
      method: "PATCH",
      headers: await this.authHeader(),
    });

    if (!response.ok) throw new Error("No se ha podido activar el producto");
    return response.json();
  }

  static async activateAll(): Promise<Product[]> {
    const response = await fetch(`${this.baseUrl}/products`, {
      method: "PATCH",
      headers: await this.authHeader(),
    });

    if (!response.ok) throw new Error("No se han podido activar los productos");
    return response.json();
  }

  static async sync(): Promise<boolean> {
    const response = await fetch(`${this.baseUrl}/products/uber`, {
      method: "POST",
      headers: await this.authHeader(),
    });

    if (!response.ok)
      throw new Error("No se ha podido sincronizar con Uber Eats");
    return true;
  }
}
