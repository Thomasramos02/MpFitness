"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import { useSonnerToast } from "@/hooks/use-sonner-toast";
import {
  addProductToCustomerCart,
  fetchCustomerCart,
  removeProductFromCustomerCart,
  updateCustomerCartItemQuantity,
} from "@/services/cart-service";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  quantity: number;
  size?: string;
  color?: string;
}

interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  isSyncing: boolean;
  setIsOpen: (open: boolean) => void;
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, token, user } = useAuth();
  const { toastSuccess, toastError } = useSonnerToast();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const customerId = user?.id;

  const isRemoteEnabled =
    isAuthenticated && !!token && typeof customerId === "number";

  const applyLocalAdd = useCallback((newItem: Omit<CartItem, "quantity">) => {
    setItems((current) => {
      const existingItem = current.find((item) => item.id === newItem.id);
      if (existingItem) {
        return current.map((item) =>
          item.id === newItem.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [...current, { ...newItem, quantity: 1 }];
    });
  }, []);

  const applyLocalRemove = useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const applyLocalQuantity = useCallback(
    (id: string, quantity: number) => {
      if (quantity < 1) {
        applyLocalRemove(id);
        return;
      }

      setItems((current) =>
        current.map((item) => (item.id === id ? { ...item, quantity } : item)),
      );
    },
    [applyLocalRemove],
  );

  const syncRemoteCart = useCallback(async () => {
    if (!isRemoteEnabled || !token || typeof customerId !== "number") {
      return;
    }

    try {
      setIsSyncing(true);
      const snapshot = await fetchCustomerCart(customerId, token);
      setItems(snapshot.items);
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 404)) {
        console.error("Falha ao sincronizar carrinho", error);
      }
      setItems([]);
    } finally {
      setIsSyncing(false);
    }
  }, [customerId, isRemoteEnabled, token]);

  useEffect(() => {
    if (!isRemoteEnabled) {
      return;
    }

    void syncRemoteCart();
  }, [isRemoteEnabled, syncRemoteCart]);

  useEffect(() => {
    if (!isAuthenticated) {
      setItems([]);
    }
  }, [isAuthenticated]);

  const addItem = useCallback(
    (newItem: Omit<CartItem, "quantity">) => {
      if (isRemoteEnabled && token && typeof customerId === "number") {
        const produtoId = Number(newItem.id);
        if (Number.isNaN(produtoId)) {
          applyLocalAdd(newItem);
          toastSuccess(newItem.name, "Adicionado ao carrinho");
        } else {
          void addProductToCustomerCart(customerId, produtoId, 1, token)
            .then((snapshot) => {
              setItems(snapshot.items);
              toastSuccess(newItem.name, "Adicionado ao carrinho");
            })
            .catch((error) => {
              console.error(
                "Falha ao adicionar item no carrinho remoto",
                error,
              );
              applyLocalAdd(newItem);
              toastError("Erro", "Falha ao adicionar ao carrinho");
            });
        }
      } else {
        applyLocalAdd(newItem);
        toastSuccess(newItem.name, "Adicionado ao carrinho");
      }

      setIsOpen(true);
    },
    [
      applyLocalAdd,
      customerId,
      isRemoteEnabled,
      token,
      toastSuccess,
      toastError,
    ],
  );

  const removeItem = useCallback(
    (id: string) => {
      if (isRemoteEnabled && token && typeof customerId === "number") {
        const produtoId = Number(id);
        if (!Number.isNaN(produtoId)) {
          void removeProductFromCustomerCart(customerId, produtoId, token)
            .then((snapshot) => {
              setItems(snapshot.items);
              toastSuccess("Removido", "Item removido do carrinho");
            })
            .catch((error) => {
              console.error("Falha ao remover item do carrinho remoto", error);
              applyLocalRemove(id);
              toastError("Erro", "Falha ao remover do carrinho");
            });
          return;
        }
      }

      applyLocalRemove(id);
    },
    [
      applyLocalRemove,
      customerId,
      isRemoteEnabled,
      token,
      toastSuccess,
      toastError,
    ],
  );

  const updateQuantity = useCallback(
    (id: string, quantity: number) => {
      if (quantity < 1) {
        removeItem(id);
        return;
      }

      if (isRemoteEnabled && token && typeof customerId === "number") {
        const produtoId = Number(id);
        if (!Number.isNaN(produtoId)) {
          void updateCustomerCartItemQuantity(
            customerId,
            produtoId,
            quantity,
            token,
          )
            .then((snapshot) => {
              setItems(snapshot.items);
            })
            .catch((error) => {
              console.error(
                "Falha ao atualizar quantidade no carrinho remoto",
                error,
              );
              applyLocalQuantity(id, quantity);
            });
          return;
        }
      }

      applyLocalQuantity(id, quantity);
    },
    [applyLocalQuantity, customerId, isRemoteEnabled, removeItem, token],
  );

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );
  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        isSyncing,
        setIsOpen,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
