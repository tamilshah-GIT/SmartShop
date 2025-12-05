import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

// Receive onAddToCart from App.jsx
const ProductDetail = ({ onAddToCart }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);

    useEffect(() => {
        const fetchProduct = async () => {
            // NOTE: The Detail endpoint still requires authentication (IsAuthenticated)
            const token = localStorage.getItem('access_token');
            const res = await axios.get(`http://127.0.0.1:8000/api/products/${id}/`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setProduct(res.data);
        };
        fetchProduct();
    }, [id]);

    if (!product) return <div>Loading...</div>;

    return (
        <div style={{ padding: '40px', textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
            {/* MODIFIED: Use product.image instead of product.image_url */}
            <img src={product.image} alt={product.name} style={{ width: '100%', maxWidth: '400px', borderRadius: '10px' }} />
            <h1 style={{ fontSize: '2rem', margin: '20px 0' }}>{product.name}</h1>
            <p style={{ fontSize: '1.1rem', color: '#555' }}>{product.description}</p>
            <h2 style={{ color: '#27ae60', fontSize: '2rem', margin: '20px 0' }}>${product.price}</h2>
            
            <div style={{ display: 'flex', justifyContent: 'center', gap: '15px' }}>
                <button 
                    onClick={() => onAddToCart(product)} // Use the App.jsx function
                    style={{ padding: '15px 30px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1.2rem', cursor: 'pointer' }}
                >
                    Add to Cart
                </button>
                <button 
                    onClick={() => navigate('/shop')} 
                    style={{ padding: '15px 30px', background: '#bdc3c7', color: 'black', border: 'none', borderRadius: '8px', fontSize: '1.2rem', cursor: 'pointer' }}
                >
                    Back
                </button>
            </div>
        </div>
    );
};

export default ProductDetail;