import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { FaHeart } from 'react-icons/fa'; // Import FaHeart for the toggle

// Base URL of the Django backend, necessary to resolve media files
const DJANGO_BASE_URL = 'http://127.0.0.1:8000'; 

// MODIFIED: Accepts searchTerm prop for filtering
const Shop = ({ favorites, onToggleFavorite, searchTerm }) => { 
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const token = localStorage.getItem('access_token'); // Get token

    // 1. Fetch Products
    const fetchProducts = async () => {
        setLoading(true);
        
        // Removed forced login check. Products are public now.
        
        // Conditionally set the Authorization header
        const headers = token ? { Authorization: `Bearer ${token}` } : {}; 
        
        try {
            // Fetch ALL products from the public endpoint
            const res = await axios.get(`${DJANGO_BASE_URL}/api/products/`, {
                headers: headers // Use conditional headers
            });
            
            setProducts(res.data);
            console.log("Products Fetched:", res.data.length); 
        } catch (err) {
            console.error("Product Fetch Error:", err);
        } finally {
            setLoading(false);
        }
    };

    // Products are fetched only once when the component mounts
    useEffect(() => {
        fetchProducts(); 
    }, [navigate]);

    // 2. Filtering Logic (Uses the received 'searchTerm' prop for real-time filtering)
    const filteredProducts = products.filter(p => {
        // If searchTerm is null, undefined, or an empty string, show ALL products.
        if (!searchTerm || searchTerm.trim() === '') return true; 

        const term = searchTerm.toLowerCase().trim();
        
        // Filter by name OR description
        return (
            (p.name && p.name.toLowerCase().includes(term)) || 
            (p.description && p.description.toLowerCase().includes(term))
        );
    });
    
    // We check loading state here, AFTER defining filteredProducts
    if (loading) return <div style={styles.loading}>Loading Products...</div>;

    // --- Image Utility ---
    const getProductImageUrl = (imagePath) => {
        if (!imagePath) {
            // Fallback to a local placeholder if no path exists
            return "/placeholder-product.png";
        }
        
        // If the path is relative (like /media/products/...), prepend the Django URL
        if (imagePath.startsWith('/')) {
            return `${DJANGO_BASE_URL}${imagePath}`;
        }
        
        return imagePath;
    };

    return (
        <div style={styles.container}>
            <h2 style={styles.header}>Our Products</h2>
            
            {/* Display message if filtering results in no products */}
            {filteredProducts.length === 0 ? (
                <div style={styles.noProductsMessage}>
                    <p>No products found matching your search.</p>
                    <p>Try searching for something else or ensure products exist in the Admin panel.</p>
                </div>
            ) : (
                <div style={styles.productGrid}>
                    {filteredProducts.map(product => (
                        <div key={product.id} style={styles.productCard}>
                            
                            {/* Image and Favorite Button */}
                            <div style={styles.imageWrapper}>
                                <img 
                                    src={getProductImageUrl(product.image)} 
                                    alt={product.name} 
                                    style={styles.productImage} 
                                    // Fallback handler for broken image URLs
                                    onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/300x200/EEEEEE/333333?text=Image+Error"; }}
                                />
                                <button 
                                    onClick={() => onToggleFavorite(product)} 
                                    style={styles.favoriteBtn}
                                >
                                    <FaHeart 
                                        size={20} 
                                        style={{ color: favorites.some(f => f.id === product.id) ? '#e74c3c' : 'white' }} 
                                    />
                                </button>
                            </div>

                            {/* Details */}
                            <h3 style={styles.productName}>{product.name}</h3>
                            <p style={styles.productPrice}>${product.price}</p>
                            
                            <Link to={`/product/${product.id}`} style={styles.detailsBtn}>
                                View Details
                            </Link>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

// --- Styles ---
const styles = {
    container: { flex: 1, padding: '40px', maxWidth: '1400px', margin: '0 auto', width: '100%', fontFamily: 'Arial, sans-serif' },
    loading: { textAlign: 'center', padding: '50px', fontSize: '1.2rem' },
    header: { color: '#333', marginBottom: '20px', fontSize: '1.8rem', borderBottom: '1px solid #ccc', paddingBottom: '10px' },
    noProductsMessage: { textAlign: 'center', marginTop: '50px', color: '#777', padding: '20px', border: '1px solid #eee', borderRadius: '8px', background: '#fff' },
    productGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '30px',
    },
    productCard: {
        background: 'white',
        borderRadius: '10px',
        boxShadow: '0 4px 10px rgba(0, 0, 0, 0.05)',
        overflow: 'hidden',
        textAlign: 'center',
        paddingBottom: '20px'
    },
    imageWrapper: {
        position: 'relative',
        height: '250px',
        overflow: 'hidden',
        marginBottom: '15px'
    },
    productImage: {
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        transition: 'transform 0.3s'
    },
    favoriteBtn: {
        position: 'absolute',
        top: '10px',
        right: '10px',
        background: 'rgba(0,0,0,0.3)',
        border: 'none',
        borderRadius: '50%',
        padding: '8px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
    },
    productName: {
        fontSize: '1.2rem',
        margin: '0 10px 5px',
        color: '#2c3e50',
    },
    productPrice: {
        fontSize: '1.4rem',
        fontWeight: 'bold',
        color: '#27ae60',
        marginBottom: '15px'
    },
    detailsBtn: {
        display: 'block',
        width: '80%',
        margin: '0 auto',
        padding: '10px',
        background: '#3498db',
        color: 'white',
        borderRadius: '5px',
        textDecoration: 'none',
        transition: 'background 0.3s'
    }
};

export default Shop;