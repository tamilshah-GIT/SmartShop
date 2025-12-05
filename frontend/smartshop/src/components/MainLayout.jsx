import React from 'react';
import { Outlet } from 'react-router-dom'; // useLocation removed
import Navbar from './Navbar.jsx'; 
import ChatWindow from './ChatWindow.jsx';

/**
 * MainLayout component handles shared UI elements like Navbar.
 */
const MainLayout = ({ cartCount, favCount, searchTerm, onSearchChange }) => {
    // Conditional logic is removed here to ensure the chatbot is always rendered.

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            
            {/* Pass state control to Navbar */}
            <Navbar 
                cartCount={cartCount} 
                favCount={favCount} 
                searchTerm={searchTerm} 
                onSearchChange={onSearchChange} 
            />

            <main style={{ flexGrow: 1 }}>
                {/* Outlet renders the matched route (e.g., Shop, Cart, Profile) */}
                <Outlet />
            </main>
            
            {/* 🚀 CHATBOT IS RENDERED UNCONDITIONALLY */}
            <ChatWindow />
        </div>
    );
};

export default MainLayout;