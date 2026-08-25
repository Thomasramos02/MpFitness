"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
  useEffect,
} from "react";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import {
  addProductToWishlist,
  fetchCustomerWishlist,
  removeProductFromWishlist,
} from "@/services/wishlist-service";

interface WishlistItem {
  id: string;
  name: string;
  price: number;
  image: string;
}

interface WishlistContextType {
  wishlistItems: WishlistItem[];
  isSyncing: boolean;
  addToWishlist: (item: WishlistItem) => void;
  removeFromWishlist: (id: string) => void;
  isInWishlist: (id: string) => boolean;
  wishlistCount: number;
}

const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined,
);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, token, user } = useAuth();
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  const isRemoteEnabled =
    isAuthenticated && !!token && typeof user?.id === "number";

  const syncRemoteWishlist = useCallback(async () => {
    if (!isRemoteEnabled || !token) {
      return;
    }

    try {
      setIsSyncing(true);
      const wishlist = await fetchCustomerWishlist(token);
      setWishlistItems(wishlist);
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 404)) {
        console.error("Falha ao sincronizar wishlist", error);
      }
    } finally {
      setIsSyncing(false);
    }
  }, [isRemoteEnabled, token]);

  useEffect(() => {
    if (!isRemoteEnabled) {
      return;
    }

    void syncRemoteWishlist();
  }, [isRemoteEnabled, syncRemoteWishlist]);

  const addToWishlist = useCallback(
    (item: WishlistItem) => {
      if (isRemoteEnabled && token) {
        const productId = Number(item.id);
        if (!Number.isNaN(productId)) {
          void addProductToWishlist(productId, token)
            .then((snapshot) => {
              setWishlistItems(snapshot);
            })
            .catch((error) => {
              console.error(
                "Falha ao adicionar produto na wishlist remota",
                error,
              );
              setWishlistItems((prev) => {
                if (prev.find((current) => current.id === item.id)) {
                  return prev;
                }

                return [...prev, item];
              });
            });

          return;
        }
      }

      setWishlistItems((prev) => {
        if (prev.find((i) => i.id === item.id)) return prev;
        return [...prev, item];
      });
    },
    [isRemoteEnabled, token],
  );

  const removeFromWishlist = useCallback(
    (id: string) => {
      if (isRemoteEnabled && token) {
        const productId = Number(id);
        if (!Number.isNaN(productId)) {
          void removeProductFromWishlist(productId, token)
            .then((snapshot) => {
              setWishlistItems(snapshot);
            })
            .catch((error) => {
              console.error(
                "Falha ao remover produto da wishlist remota",
                error,
              );
              setWishlistItems((prev) => prev.filter((item) => item.id !== id));
            });

          return;
        }
      }

      setWishlistItems((prev) => prev.filter((item) => item.id !== id));
    },
    [isRemoteEnabled, token],
  );

  const isInWishlist = useCallback(
    (id: string) => {
      return wishlistItems.some((item) => item.id === id);
    },
    [wishlistItems],
  );

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        isSyncing,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
        wishlistCount: wishlistItems.length,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
