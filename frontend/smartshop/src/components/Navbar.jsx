import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom'; // *** ADDED useNavigate ***
import { FaShoppingCart, FaSearch, FaUserCircle, FaHeart, FaSignOutAlt } from 'react-icons/fa'; // *** ADDED FaSignOutAlt ***

// Component that renders the professional search input
const SearchBar = ({ searchTerm, onSearchChange }) => {
    return (
        <div style={styles.searchContainer}>
            <FaSearch style={styles.searchIcon} />
            <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                style={styles.searchInput}
            />
        </div>
    );
};

const Navbar = ({ cartCount, favCount, searchTerm, onSearchChange }) => {
    const location = useLocation();
    const navigate = useNavigate(); // *** INITIALIZE useNavigate ***
    const isLoggedIn = localStorage.getItem('access_token') !== null;
    const userName = isLoggedIn ? "User" : "Guest"; 

    // Show the search bar only on the shop page
    const showSearchBar = location.pathname === '/shop';

    // *** NEW LOGOUT FUNCTION ***
    const handleLogout = () => {
        localStorage.clear(); // Clears access_token and any other stored items (like favorites)
        alert("Logged out successfully.");
        navigate('/'); // Redirect to the homepage
        // Force a page refresh to update state in parent components (optional but ensures clean state)
        window.location.reload(); 
    };
    // ***************************


    return (
        <header style={styles.header}>
            <div style={styles.left}>
                <Link to="/shop" style={styles.logo}>SmartShop</Link>
            </div>

            <div style={styles.center}>
                {/* 🔍 PROFESSIONAL SEARCH BAR INTEGRATION */}
                {showSearchBar && (
                    <SearchBar 
                        searchTerm={searchTerm} 
                        onSearchChange={onSearchChange} 
                    />
                )}
            </div>

            <div style={styles.right}>
                <Link to="/favorites" style={styles.navLink} title="Favorites">
                    <FaHeart size={20} />
                    {favCount > 0 && <span style={styles.favCountBadge}>{favCount}</span>}
                </Link>
                <Link to="/cart" style={styles.navLink} title="Cart">
                    <FaShoppingCart size={20} />
                    {cartCount > 0 && <span style={styles.cartCountBadge}>{cartCount}</span>}
                </Link>
                
                <span style={styles.userText}>{userName}</span>
                
                {isLoggedIn ? (
                    // *** RENDER LOGOUT BUTTON IF LOGGED IN ***
                    <>
                        <Link to="/profile" style={styles.profileBtn} title="View Profile">
                            <FaUserCircle size={20} />
                        </Link>
                        <button onClick={handleLogout} style={styles.logoutBtn} title="Logout">
                            <FaSignOutAlt size={20} />
                        </button>
                    </>
                ) : (
                    // *** RENDER LOGIN BUTTON IF LOGGED OUT ***
                    <Link to="/login" style={styles.profileBtn} title="Login">
                        <FaUserCircle size={20} />
                    </Link>
                )}
            </div>
        </header>
    );
};

const styles = {
    header: {
        background: '#2c3e50', 
        padding: '15px 30px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        color: 'white',
        position: 'sticky',
        top: 0,
        zIndex: 1000,
    },
    logo: {
        color: 'white',
        fontSize: '1.5rem',
        fontWeight: 'bold',
        textDecoration: 'none',
    },
    left: { flex: 1 },
    center: { flex: 2, display: 'flex', justifyContent: 'center' },
    right: { 
        flex: 1, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'flex-end',
        gap: '20px'
    },
    navLink: {
        color: 'white',
        textDecoration: 'none',
        position: 'relative',
    },
    cartCountBadge: {
        position: 'absolute',
        top: '-8px',
        right: '-10px',
        background: '#e74c3c', 
        borderRadius: '50%',
        padding: '2px 6px',
        fontSize: '0.7rem',
        lineHeight: '1',
    },
    favCountBadge: {
        position: 'absolute',
        top: '-8px',
        right: '-10px',
        background: '#3498db', 
        borderRadius: '50%',
        padding: '2px 6px',
        fontSize: '0.7rem',
        lineHeight: '1',
    },
    userText: {
        fontSize: '0.9rem',
        marginRight: '5px',
    },
    profileBtn: {
        // Shared style for profile link/icon
        background: '#e67e22', 
        color: 'white',
        padding: '8px 12px',
        borderRadius: '5px',
        textDecoration: 'none',
        display: 'flex',
        alignItems: 'center',
    },
    // *** NEW LOGOUT BUTTON STYLE ***
    logoutBtn: {
        background: '#c0392b', /* Reddish color for action */
        color: 'white',
        padding: '8px 12px',
        borderRadius: '5px',
        border: 'none',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        transition: 'background 0.3s',
        marginLeft: '-10px', /* bring it closer to the profile button */
    },
    // --- SEARCH BAR STYLES (Unchanged) ---
    searchContainer: {
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        maxWidth: '400px',
        width: '100%',
    },
    searchInput: {
        width: '100%',
        padding: '10px 15px 10px 40px', 
        borderRadius: '20px',
        border: 'none',
        outline: 'none',
        backgroundColor: '#34495e', 
        color: 'white',
        fontSize: '1rem',
    },
    searchIcon: {
        position: 'absolute',
        left: '15px',
        color: '#bdc3c7', 
        zIndex: 1,
    }
};

export default Navbar;