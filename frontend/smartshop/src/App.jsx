import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Routes, Route } from 'react-router-dom';
import MainLayout from './components/MainLayout'; // Use the Layout for protected routes
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Shop from './pages/Shop';
import Cart from './pages/Cart';
import Profile from './pages/Profile';
import ProductDetail from './pages/ProductDetail';
import Favorites from './pages/Favorites';

function App() {
  // 1. CENTRAL STATE FOR SEARCH TERM (NEW)
  const [searchTerm, setSearchTerm] = useState('');
  
  // 2. Global State for Navbar Counts
  const [favorites, setFavorites] = useState(() => JSON.parse(localStorage.getItem('favorites') || "[]"));
  const [cart, setCart] = useState([]);
  
  const token = localStorage.getItem('access_token');

  // 3. Fetch Real Cart from Database on Component Load/Token Change
  const fetchCart = async () => {
      if (token) {
        try {
          const res = await axios.get('http://127.0.0.1:8000/api/cart/', {
             headers: { Authorization: `Bearer ${token}` } 
          });
          setCart(res.data);
        } catch (err) { console.error("Error fetching cart", err); }
      } else {
          setCart([]); // Clear cart if logged out
      }
    };

  useEffect(() => {
    fetchCart();
  }, [token]);

  // 4. Sync Favorites to LocalStorage
  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  // --- ACTIONS ---

  // Add to Cart (Updates DB + Navbar)
  const addToCart = async (product) => {
    if (!token) { alert("Please login first!"); return; }

    try {
      await axios.post('http://127.0.0.1:8000/api/cart/', { product_id: product.id }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Re-fetch cart data to update the count accurately
      await fetchCart();
      alert("Added to Cart!");
    } catch (err) {
      alert("Failed to add to cart.");
    }
  };

  // Toggle Favorite (Updates Navbar + Button Color)
  const toggleFavorite = (product) => {
    const exists = favorites.find(f => f.id === product.id);
    if (exists) {
      setFavorites(favorites.filter(f => f.id !== product.id)); // Remove
    } else {
      setFavorites([...favorites, product]); // Add
    }
  };
  
  // Calculate counts for the Navbar
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const favCount = favorites.length;

  return (
    <Routes>
      {/* PUBLIC ROUTES (No Navbar/Layout) */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* PROTECTED ROUTES (Use MainLayout to render Navbar and share state) */}
      <Route 
        element={
          <MainLayout 
            cartCount={cartCount} 
            favCount={favCount} 
              // NEW: Pass search state and setter
              searchTerm={searchTerm} 
              onSearchChange={setSearchTerm} 
          />
        }
      >
        <Route 
          path="/shop" 
          element={
            <Shop 
              favorites={favorites} 
              onToggleFavorite={toggleFavorite} 
              // NEW: Pass search value to Shop
              searchTerm={searchTerm}
            />
          } 
        />
        
        {/* Pass functions to Product Detail */}
        <Route 
          path="/product/:id" 
          element={<ProductDetail onAddToCart={addToCart} />} 
        />
        
        <Route path="/cart" element={<Cart fetchCart={fetchCart} />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/favorites" element={<Favorites favItems={favorites} />} />
      </Route>
    </Routes>
  );
}

export default App;