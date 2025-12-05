import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// Removed: import Navbar from '../components/Navbar'; <-- App.jsx renders this globally

const Favorites = ({ favItems }) => { // Receiving favItems as prop now
    const [favorites, setFavorites] = useState(favItems);
    const navigate = useNavigate();

    // Sync state if prop changes (not strictly necessary since we use prop for initial state, 
    // but useful if App.jsx decides to manage state refresh centrally)
    useEffect(() => {
        setFavorites(favItems);
    }, [favItems]);


    const removeFavorite = (id) => {
        // Find the product object to pass to the global toggle function (if implemented)
        // For now, we only update local storage to reflect removal
        const newFavs = favorites.filter(f => f.id !== id);
        
        // This relies on App.jsx listening to localStorage change and updating its state.
        // A better approach is to pass the toggleFavorite function down from App.jsx, but for simplicity:
        localStorage.setItem('favorites', JSON.stringify(newFavs));
        setFavorites(newFavs);
        // Force app update (optional, but good for demo)
        window.location.reload(); 
    };

    return (
        <div style={{ backgroundColor: '#f4f6f8', minHeight: '100vh', padding: '40px' }}>
            {/* REMOVED: <Navbar /> */}
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                <h1>My Favorites ({favorites.length})</h1>
                
                {favorites.length === 0 ? <p>No favorites yet.</p> : (
                    <div style={{ display: 'grid', gap: '20px', marginTop: '20px' }}>
                        {favorites.map(p => (
                            <div key={p.id} style={{ display: 'flex', background: 'white', padding: '15px', borderRadius: '10px', alignItems: 'center', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                                <img src={p.image_url} alt={p.name} style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '5px' }} />
                                <div style={{ flex: 1, marginLeft: '20px' }}>
                                    <h3>{p.name}</h3>
                                    <p style={{ color: 'green', fontWeight: 'bold' }}>${p.price}</p>
                                </div>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button onClick={() => navigate(`/product/${p.id}`)} style={{ padding: '8px 15px', background: '#3498db', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>View</button>
                                    <button onClick={() => removeFavorite(p.id)} style={{ padding: '8px 15px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Remove</button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Favorites;