import React from 'react';
import { FaSearch } from 'react-icons/fa'; 

/**
 * Professional search bar component.
 * It expects the current search term and a function to update the search term.
 * * @param {string} searchTerm - The current search term value.
 * @param {function} onSearchChange - Function to call when the input changes (e.g., setSearchTerm).
 */
const SearchBar = ({ searchTerm, onSearchChange }) => {
    return (
        <div style={styles.searchContainer}>
            <FaSearch style={styles.searchIcon} />
            <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                // Call the passed-in function to update the central state immediately
                onChange={(e) => onSearchChange(e.target.value)}
                style={styles.searchInput}
            />
        </div>
    );
};

const styles = {
    searchContainer: {
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        maxWidth: '400px',
        width: '100%',
    },
    searchInput: {
        width: '100%',
        // Padding adjusted to make space for the search icon
        padding: '10px 15px 10px 40px', 
        borderRadius: '20px',
        border: 'none',
        outline: 'none',
        backgroundColor: '#34495e', // Example input background color
        color: 'white',
        fontSize: '1rem',
    },
    searchIcon: {
        position: 'absolute',
        left: '15px',
        color: '#bdc3c7', // Light gray icon color
        zIndex: 1, // Ensure the icon is above the input field
    }
};

export default SearchBar;