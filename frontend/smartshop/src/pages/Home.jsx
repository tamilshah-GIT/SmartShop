import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
    // Styles are defined correctly here
    const btnStyle = { padding: '12px 25px', fontSize: '16px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', textDecoration: 'none' };
    const outlineBtnStyle = { ...btnStyle, backgroundColor: 'transparent', border: '2px solid #007bff', color: '#007bff' };

    return (
        <div style={{ textAlign: 'center', padding: '50px', fontFamily: 'Arial, sans-serif' }}>
            <h1 style={{ fontSize: '3rem', color: '#333' }}>Welcome to SmartShop Startup</h1>
            <p style={{ fontSize: '1.2rem', color: '#666' }}>
                Your one-stop destination for premium smart gadgets.
            </p>
            
            <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'center', gap: '20px' }}>
                <Link to="/login" style={btnStyle}>Login to Shop</Link>
                {/* FIX: Changed outlineBtnBtnStyle to outlineBtnStyle */}
                <Link to="/register" style={outlineBtnStyle}>Create Account</Link>
            </div>

            <img 
                src="https://images.unsplash.com/photo-1472851294608-4151713425a5?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
                alt="Shopping" 
                style={{ width: '100%', maxWidth: '800px', marginTop: '40px', borderRadius: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}
            />
        </div>
    );
};

export default Home;