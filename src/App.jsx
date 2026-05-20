import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:8080/api";

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadProducts();
  }, []);

  function loadProducts() {
    fetch(`${API_URL}/products`)
      .then((response) => response.json())
      .then((data) => setProducts(data))
      .catch(() => setMessage("Could not load products from backend"));
  }

  function addToCart(product) {
    const existingItem = cart.find((item) => item.product.id === product.id);

    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }

    setMessage(`${product.name} added to cart`);
  }

  function removeFromCart(productId) {
    setCart(cart.filter((item) => item.product.id !== productId));
  }

  function getTotalPrice() {
    return cart
      .reduce((total, item) => total + item.product.price * item.quantity, 0)
      .toFixed(2);
  }

  function placeOrder() {
    if (!customerName || !customerEmail) {
      setMessage("Please enter your name and email before placing order");
      return;
    }

    if (cart.length === 0) {
      setMessage("Cart is empty");
      return;
    }

    const orderData = {
      customerName,
      customerEmail,
      items: cart.map((item) => ({
        quantity: item.quantity,
        product: {
          id: item.product.id,
        },
      })),
    };

    fetch(`${API_URL}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(orderData),
    })
      .then((response) => response.json())
      .then(() => {
        setMessage("Order placed successfully!");
        setCart([]);
        setCustomerName("");
        setCustomerEmail("");
      })
      .catch(() => setMessage("Could not place order"));
  }

  function startEdit(product) {
    setEditingProduct({ ...product });
  }

  function saveProduct() {
    fetch(`${API_URL}/products/${editingProduct.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(editingProduct),
    })
      .then((response) => response.json())
      .then(() => {
        setMessage("Product updated successfully");
        setEditingProduct(null);
        loadProducts();
      })
      .catch(() => setMessage("Could not update product"));
  }

  return (
    <div className="app">
      <header className="hero">
        <h1>Food Ordering System</h1>
        <p>
          A simple full-stack web application using React, Spring Boot,
          PostgreSQL and Docker.
        </p>
      </header>

      {message && <div className="message">{message}</div>}

      <main className="layout">
        <section className="products-section">
          <h2>Offered Food Items</h2>

          <div className="products-grid">
            {products.map((product) => (
              <div className="product-card" key={product.id}>
                <img src={product.imageUrl} alt={product.name} />

                <div className="product-info">
                  <span className="category">{product.category?.name}</span>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <strong>€{product.price}</strong>

                  <div className="button-row">
                    <button onClick={() => addToCart(product)}>
                      Add to Cart
                    </button>
                    <button
                      className="secondary"
                      onClick={() => startEdit(product)}
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="cart-section">
          <h2>Shopping Cart</h2>

          {cart.length === 0 ? (
            <p>Your cart is empty.</p>
          ) : (
            <>
              {cart.map((item) => (
                <div className="cart-item" key={item.product.id}>
                  <div>
                    <strong>{item.product.name}</strong>
                    <p>
                      Quantity: {item.quantity} × €{item.product.price}
                    </p>
                  </div>

                  <button
                    className="danger"
                    onClick={() => removeFromCart(item.product.id)}
                  >
                    Remove
                  </button>
                </div>
              ))}

              <h3>Total: €{getTotalPrice()}</h3>
            </>
          )}

          <div className="order-form">
            <h3>Customer Details</h3>

            <input
              type="text"
              placeholder="Customer name"
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
            />

            <input
              type="email"
              placeholder="Customer email"
              value={customerEmail}
              onChange={(event) => setCustomerEmail(event.target.value)}
            />

            <button onClick={placeOrder}>Place Order</button>
          </div>
        </aside>
      </main>

      {editingProduct && (
        <section className="edit-section">
          <h2>Edit Product</h2>

          <input
            type="text"
            value={editingProduct.name}
            onChange={(event) =>
              setEditingProduct({
                ...editingProduct,
                name: event.target.value,
              })
            }
          />

          <input
            type="text"
            value={editingProduct.description}
            onChange={(event) =>
              setEditingProduct({
                ...editingProduct,
                description: event.target.value,
              })
            }
          />

          <input
            type="number"
            value={editingProduct.price}
            onChange={(event) =>
              setEditingProduct({
                ...editingProduct,
                price: event.target.value,
              })
            }
          />

          <input
            type="text"
            value={editingProduct.imageUrl}
            onChange={(event) =>
              setEditingProduct({
                ...editingProduct,
                imageUrl: event.target.value,
              })
            }
          />

          <div className="button-row">
            <button onClick={saveProduct}>Save Changes</button>
            <button className="secondary" onClick={() => setEditingProduct(null)}>
              Cancel
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

export default App;