import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [showContact, setShowContact] = useState(false);
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [modalProduct, setModalProduct] = useState(null);
  const [ratings, setRatings] = useState({}); // Guardar calificación por producto

  useEffect(() => {
    fetch('http://localhost:5000/api/products')
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(err => console.error('No pudo traer', err));
  }, []);

  const categories = ['Todos', ...new Set(products.map(p => p.category))];
  const filteredProducts = selectedCategory === 'Todos' 
    ? products 
    : products.filter(p => p.category === selectedCategory);

  const addToCart = (product) => {
    setCart([...cart, product]);
  };

  const handleRating = (productId, value) => {
    setRatings({...ratings, [productId]: value});
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    fetch('http://localhost:5000/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: formData.get('name'),
        email: formData.get('email'),
        message: formData.get('message')
      })
    })
    .then(res => res.json())
    .then(data => {
      alert('¡Mensaje enviado correctamente!');
      e.target.reset();
    })
    .catch(err => console.error('Error:', err));
  };

  const totalPrice = cart.reduce((acc, item) => acc + item.price, 0);

  return (
    <div className="App">
      {/* Header */}
      <header className="header">
        <h1>🌿 EcoVibe</h1>
        <p>Productos ecológicos para un futuro sostenible</p>
        <nav>
          <button onClick={() => { setShowContact(false); setShowCart(false); }}>Productos</button>
          <button onClick={() => { setShowContact(true); setShowCart(false); }}>Contacto</button>
          <button className="cart-button" onClick={() => { setShowCart(true); setShowContact(false); }}>
            🛒 {cart.length}
          </button>
        </nav>
      </header>

      <div className="container">
        {!showContact ? (
          <div className="main-content">
            {/* Categorías */}
            <div className="categories">
              {categories.map(cat => (
                <button
                  key={cat}
                  className={selectedCategory === cat ? 'active' : ''}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat === "Hogar" && "🏠 "}
                  {cat === "Cuidado Personal" && "🧴 "}
                  {cat === "Todos" && "🛍️ "}
                  {cat === "Cocina" && "🍳 "}
                  {cat}
                </button>
              ))}
            </div>

            {/* Grid productos */}
            <div className="products-grid">
              {filteredProducts.map(product => (
                <div key={product.id} className="product-card">
                  <img src={product.image} alt={product.name} />
                  <h3 style={{ fontFamily: 'Berlin Sans FB', fontWeight: 'normal' }}>{product.name}</h3>
                  <p className="price" style={{ fontFamily: 'Britannic Bold' }}>${product.price}</p>
                  <span className="category-badge">
                    {product.category === "Hogar" && "🏠 "}
                    {product.category === "Cuidado Personal" && "🧴 "}
                    {product.category  === "Cocina" && "🍳 "}
                    {product.category}
                  </span>

                  {/* Estrellas */}
                  <div className="stars">
                    {[1,2,3,4,5].map(num => (
                      <span
                        key={num}
                        className={`star ${ratings[product.id] >= num ? 'filled' : ''}`}
                        onClick={() => handleRating(product.id, num)}
                      >
                        ★
                      </span>
                    ))}
                  </div>

                  <div className="product-buttons">
                    <button onClick={() => setModalProduct(product)}>Ver</button>
                    <button onClick={() => addToCart(product)}>🛒</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="contact-form">
            <h2>Contáctanos</h2>
            <form onSubmit={handleContactSubmit}>
              <input type="text" name="name" placeholder="Tu nombre" required />
              <input type="email" name="email" placeholder="Tu email" required />
              <textarea name="message" placeholder="Tu mensaje" rows="5" required></textarea>
              <button type="submit">Enviar Mensaje</button>
            </form>
          </div>
        )}
      </div>

      {/* Modal de producto */}
      {modalProduct && (
        <div className="modal-overlay" onClick={() => setModalProduct(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <img src={modalProduct.image} alt={modalProduct.name} />
            <h2>{modalProduct.name}</h2>

            <span className="category-badge">
              {modalProduct.category === "Hogar" && "🏠 "}
              {modalProduct.category === "Cuidado Personal" && "🧴 "}
              {modalProduct.category === "Cocina" && "🍳 "}
              {modalProduct.category}
            </span>

            {/* Descripción solo en modal */}
            <p className="description" style={{ fontFamily: 'Berlin Sans FB', fontWeight: 'normal' }}>
              {modalProduct.description}
            </p>

            <p className="price" style={{ fontFamily: 'Britannic Bold' }}>${modalProduct.price}</p>

            {/* Estrellas de calificación */}
            <div className="stars">
              {[1,2,3,4,5].map(num => (
                <span
                  key={num}
                  className={`star ${ratings[modalProduct.id] >= num ? 'filled' : ''}`}
                  onClick={() => handleRating(modalProduct.id, num)}
                >
                  ★
                </span>
              ))}
            </div>

            <div className="modal-buttons">
              <button onClick={() => { addToCart(modalProduct); setModalProduct(null); }}>🛒 Agregar al carrito</button>
              <button onClick={() => setModalProduct(null)}>Cerrar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de carrito */}
      {showCart && (
        <div className="modal-overlay" onClick={() => setShowCart(false)}>
          <div className="cart-modal" onClick={e => e.stopPropagation()}>
            <h2>Carrito</h2>
            {cart.length === 0 ? <p>No hay productos</p> : (
              <>
                {cart.map((item, index) => (
                  <div key={index} className="cart-item">
                    <img src={item.image} alt={item.name} />
                    <div>
                      <h4>{item.name}</h4>
                      <p>${item.price}</p>
                    </div>
                  </div>  
                ))}
                <h3>Total: ${totalPrice.toFixed(2)}</h3>
                
                {/* PayPal botón con estilo */}
                <form action="https://www.paypal.com/cgi-bin/webscr" method="post" target="_blank">
                  <input type="hidden" name="cmd" value="_xclick" />
                  <input type="hidden" name="business" value="yaellmendoza31@gmail.com" />
                  <input type="hidden" name="item_name" value="Compra EcoVibe" />
                  <input type="hidden" name="amount" value={totalPrice.toFixed(2)} />
                  <input type="hidden" name="currency_code" value="USD" />
                  <input 
                    type="submit" 
                    value="Pagar con PayPal" 
                    style={{ 
                      width: '100%', 
                      padding: '12px', 
                      backgroundColor: '#ffc439', 
                      border: 'none', 
                      borderRadius: '8px', 
                      fontWeight: '700',
                      cursor: 'pointer',
                      marginTop: '15px'
                    }} 
                    title="Paga tus productos de manera segura con PayPal"
                  />
                </form>
              </>
            )}
            <button onClick={() => setShowCart(false)}>Cerrar</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;