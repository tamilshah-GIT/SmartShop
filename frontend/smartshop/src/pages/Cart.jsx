import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaTrashAlt, FaPlus, FaMinus } from 'react-icons/fa'; // Added Plus/Minus icons

const Cart = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const token = localStorage.getItem('access_token');

    // 1. Fetch Cart Data
    const fetchCart = async () => {
        if (!token) { navigate('/login'); return; }
        setLoading(true);
        try {
            const res = await axios.get('http://127.0.0.1:8000/api/cart/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setItems(res.data);
        } catch (err) {
            console.error("Failed to fetch cart:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    // 2. Handle Quantity Update (+ or -)
    const handleUpdateQuantity = async (itemId, newQuantity) => {
        if (newQuantity <= 0) {
            handleDeleteItem(itemId);
            return;
        }

        try {
            // Send PUT request to update quantity
            await axios.put('http://127.0.0.1:8000/api/cart/', 
                { item_id: itemId, quantity: newQuantity }, 
                { headers: { Authorization: `Bearer ${token}` } }
            );
            
            // Optimistically update the UI while full refresh is pending
            setItems(items.map(item => 
                item.id === itemId ? { ...item, quantity: newQuantity } : item
            ));
            
            // Re-fetch to ensure data integrity
            fetchCart(); 

        } catch (err) {
            alert("Failed to update quantity.");
        }
    };

    // 3. Handle Item Deletion
    const handleDeleteItem = async (itemId) => {
        if (!window.confirm("Are you sure you want to remove this item?")) return;

        try {
            await axios.delete('http://127.0.0.1:8000/api/cart/', {
                headers: { Authorization: `Bearer ${token}` },
                data: { item_id: itemId } 
            });
            fetchCart(); 
        } catch (err) {
            alert("Failed to delete item.");
        }
    };

    // 4. Handle Checkout
    const handleCheckout = async () => {
        try {
            await axios.post('http://127.0.0.1:8000/api/checkout/', {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Purchase Successful! Check your email (or terminal).");
            setItems([]);
            navigate('/profile'); 
        } catch (err) {
            alert("Checkout failed. Cart might be empty.");
        }
    };

    // Calculate Total Price
    const totalAmount = items.reduce((sum, item) => sum + (parseFloat(item.product.price) * item.quantity), 0).toFixed(2);


    if (loading) return <div style={{ padding: '40px' }}>Loading Cart...</div>;

    return (
        <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>
            <h1 style={{ borderBottom: '2px solid #333', paddingBottom: '10px', marginBottom: '30px' }}>Your Cart</h1>
            
            {items.length === 0 ? (
                <p>Your cart is empty. <button onClick={() => navigate('/shop')} style={backBtnStyle}>Start Shopping</button></p>
            ) : (
                <>
                    {/* Item List */}
                    {items.map(item => (
                        <div key={item.id} style={itemStyle}>
                            <h3 style={productTitleStyle}>
                                {item.product.name}
                            </h3>

                            <div style={controlsStyle}>
                                {/* Quantity Controls */}
                                <div style={quantityControlsStyle}>
                                    <button onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)} style={quantityBtnStyle}>
                                        <FaMinus size={12} />
                                    </button>
                                    <span style={quantityTextStyle}>{item.quantity}</span>
                                    <button onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)} style={quantityBtnStyle}>
                                        <FaPlus size={12} />
                                    </button>
                                </div>
                                
                                {/* Subtotal & Delete */}
                                <span style={subtotalTextStyle}>
                                    ${(parseFloat(item.product.price) * item.quantity).toFixed(2)}
                                </span>
                                
                                <button onClick={() => handleDeleteItem(item.id)} style={deleteBtnStyle} title="Remove Item">
                                    <FaTrashAlt size={16} />
                                </button>
                            </div>
                        </div>
                    ))}

                    {/* Total Section */}
                    <div style={totalStyle}>
                        <strong>Subtotal:</strong>
                        <span style={totalAmountStyle}>${totalAmount}</span>
                    </div>

                    {/* Checkout Button */}
                    <button onClick={handleCheckout} style={checkoutBtnStyle}>
                        Checkout
                    </button>
                </>
            )}

            <button onClick={() => navigate('/shop')} style={backBtnStyle}>Back to Shop</button>
        </div>
    );
};

// --- Styles ---
const itemStyle = { 
    borderBottom: '1px solid #ddd', 
    padding: '15px 0', 
    display: 'flex', 
    justifyContent: 'space-between', 
    alignItems: 'center',
};
const productTitleStyle = {
    margin: 0,
    flexGrow: 1,
    fontSize: '1.1rem',
};
const controlsStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '30px',
};
const quantityControlsStyle = {
    display: 'flex',
    alignItems: 'center',
    border: '1px solid #ccc',
    borderRadius: '4px',
    overflow: 'hidden',
};
const quantityBtnStyle = {
    background: '#eee',
    padding: '8px',
    cursor: 'pointer',
    transition: 'background 0.2s',
};
const quantityTextStyle = {
    padding: '0 10px',
    fontWeight: 'bold',
};
const subtotalTextStyle = {
    fontWeight: 'bold', 
    width: '100px', 
    textAlign: 'right'
};

const deleteBtnStyle = { 
    background: 'none', 
    color: '#e74c3c', 
    padding: '5px', 
    borderRadius: '5px', 
    cursor: 'pointer' 
};
const totalStyle = { 
    textAlign: 'right', 
    marginTop: '30px', 
    paddingTop: '15px', 
    borderTop: '2px solid #333', 
    display: 'flex', 
    justifyContent: 'flex-end', 
    gap: '20px', 
    alignItems: 'center' 
};
const totalAmountStyle = {
    fontSize: '1.5rem', 
    color: '#27ae60',
    width: '100px',
    textAlign: 'right',
};
const checkoutBtnStyle = { 
    background: '#27ae60', 
    color: 'white', 
    padding: '15px 0', 
    border: 'none', 
    width: '100%', 
    borderRadius: '5px', 
    marginTop: '15px', 
    fontSize: '1.2rem', 
    cursor: 'pointer' 
};
const backBtnStyle = { 
    marginTop: '20px', 
    padding: '10px 20px', 
    background: '#bdc3c7', 
    borderRadius: '5px', 
    cursor: 'pointer' 
};

export default Cart;