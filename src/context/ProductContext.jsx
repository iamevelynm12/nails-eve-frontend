import { createContext, useContext, useState, useMemo } from 'react';

const ProductContext = createContext();

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts debe ser usado dentro de un ProductProvider');
  }
  return context;
};

export const ProductProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  // Agregar producto al carrito o incrementar su cantidad si ya existe
  const addToCart = (product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item._id === product._id || item.id === product.id);
      
      const stockAvailable = product.stock || product.quantity || 10; // Ajusta según tu base de datos (stock)

      if (existingItem) {
        // Si ya está en el carrito, validamos que no rebase el stock
        if (existingItem.toSell < stockAvailable) {
          return prevCart.map((item) =>
            (item._id === product._id || item.id === product.id)
              ? { ...item, toSell: item.toSell + 1 }
              : item
          );
        }
        return prevCart; // Si alcanza el stock, no hace nada
      } else {
        // Si es nuevo, lo agregamos con cantidad inicial 1
        return [...prevCart, { ...product, toSell: 1 }];
      }
    });
  };

  // Incrementar cantidad de un producto en el carrito
  const incProduct = (id) => {
    setCart((prevCart) =>
      prevCart.map((item) => {
        const itemId = item._id || item.id;
        const stockAvailable = item.stock || item.quantity || 10;
        if (itemId === id && item.toSell < stockAvailable) {
          return { ...item, toSell: item.toSell + 1 };
        }
        return item;
      })
    );
  };

  // Decrementar cantidad de un producto (si llega a 0, se elimina)
  const decProduct = (id) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          const itemId = item._id || item.id;
          if (itemId === id) {
            return { ...item, toSell: item.toSell - 1 };
          }
          return item;
        })
        .filter((item) => item.toSell > 0)
    );
  };

  // Eliminar un producto por completo del carrito
  const removeProduct = (id) => {
    setCart((prevCart) => prevCart.filter((item) => (item._id || item.id) !== id));
  };

  // Vaciar todo el carrito
  const clearCart = () => {
    setCart([]);
  };

  // Calcular la cantidad total de artículos para mostrar en el Badge del Navbar
  const getTotalProducts = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.toSell, 0);
  }, [cart]);

  // Calcular el Subtotal
  const calculateSubtotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.price * item.toSell, 0);
  }, [cart]);

  // Calcular el Total general (puedes agregar impuestos si aplica en Nails Eve)
  const calculateTotal = useMemo(() => {
    return calculateSubtotal; 
  }, [calculateSubtotal]);

  return (
    <ProductContext.Provider
      value={{
        cart,
        addToCart,
        incProduct,
        decProduct,
        removeProduct,
        clearCart,
        getTotalProducts,
        calculateSubtotal,
        calculateTotal,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};