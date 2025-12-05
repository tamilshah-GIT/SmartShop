import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { FaPaperPlane, FaRobot, FaTimes, FaCommentDots } from 'react-icons/fa'; // Added FaTimes, FaCommentDots

const DJANGO_BASE_URL = 'http://127.0.0.1:8000';

const ChatWindow = () => {
    const [isOpen, setIsOpen] = useState(false); // State to control window visibility
    const [messages, setMessages] = useState([
        { sender: 'bot', text: 'Hello! I am the SmartShop assistant. How can I help you today?' }
    ]);
    const [inputMessage, setInputMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    
    const chatEndRef = useRef(null);

    // Auto-scroll whenever messages change or the window opens
    useEffect(() => {
        if (isOpen) {
            chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, isOpen]);

    // Function to handle sending the message (remains the same)
    const handleSendMessage = async (e) => {
        e.preventDefault();
        const trimmedMessage = inputMessage.trim();
        if (!trimmedMessage) return;

        // 1. Add user message to state
        setMessages(prev => [...prev, { sender: 'user', text: trimmedMessage }]);
        setInputMessage('');
        setIsTyping(true);

        try {
            // 2. API Call to the Django Chatbot Endpoint
            const response = await axios.post(`${DJANGO_BASE_URL}/api/chat/`, 
                { message: trimmedMessage }
            );

            // 3. Add bot response to state
            const botResponse = response.data.response;
            setMessages(prev => [...prev, { sender: 'bot', text: botResponse }]);

        } catch (error) {
            console.error('Chatbot API Error:', error);
            // 4. Handle error response
            setMessages(prev => [...prev, { 
                sender: 'bot', 
                text: "Sorry, I can't connect to the server right now. Check your Django server." 
            }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div style={styles.fixedContainer}>
            {/* 1. Toggle Button */}
            <button 
                onClick={() => setIsOpen(!isOpen)} 
                style={styles.toggleButton}
            >
                {isOpen ? <FaTimes size={20} /> : <FaCommentDots size={20} />}
            </button>
            
            {/* 2. Chat Window (Renders only if isOpen is true) */}
            {isOpen && (
                <div style={styles.chatContainer}>
                    <div style={styles.chatHeader}>
                        <FaRobot size={18} style={{ marginRight: '10px' }} />
                        SmartShop Bot
                    </div>
                    
                    <div style={styles.messageList}>
                        {messages.map((msg, index) => (
                            <div 
                                key={index} 
                                style={msg.sender === 'user' ? styles.userMessage : styles.botMessage}
                            >
                                <p style={styles.messageText}>{msg.text}</p>
                            </div>
                        ))}
                        
                        {isTyping && (
                            <div style={{ ...styles.botMessage, ...styles.typingIndicator }}>
                                <p style={styles.messageText}>Bot is typing...</p>
                            </div>
                        )}

                        <div ref={chatEndRef} />
                    </div>

                    <form onSubmit={handleSendMessage} style={styles.inputArea}>
                        <input
                            type="text"
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                            placeholder="Ask a question..."
                            style={styles.inputField}
                            disabled={isTyping}
                        />
                        <button type="submit" style={styles.sendButton} disabled={isTyping}>
                            <FaPaperPlane size={18} />
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
};

// --- Styles for Chat Window and Toggle Button ---
const styles = {
    fixedContainer: {
        position: 'fixed', 
        bottom: '20px',
        right: '20px',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
    },
    toggleButton: {
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        backgroundColor: '#e67e22', // Use a prominent color
        color: 'white',
        border: 'none',
        boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '10px', // Space between button and window if open
        zIndex: 1001,
        transition: 'background 0.3s'
    },
    chatContainer: {
        width: '500px',
        height: '700px',
        border: '1px solid #ccc',
        borderRadius: '15px',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        overflow: 'hidden',
        backgroundColor: 'white',
        fontFamily: 'Arial, sans-serif',
        // Position relative to the fixed container above the button
        position: 'absolute',
        bottom: '90px', // Place above the button
        right: '0',
    },
    chatHeader: {
        padding: '15px',
        backgroundColor: '#2c3e50', 
        color: 'white',
        fontWeight: 'bold',
        display: 'flex',
        alignItems: 'center',
    },
    messageList: {
        flexGrow: 1,
        padding: '15px',
        overflowY: 'auto',
        backgroundColor: '#f9f9f9',
    },
    userMessage: {
        maxWidth: '75%',
        margin: '5px 0',
        padding: '10px 15px',
        backgroundColor: '#007bff', 
        color: 'white',
        borderRadius: '15px 15px 0 15px',
        marginLeft: 'auto',
    },
    botMessage: {
        maxWidth: '75%',
        margin: '5px 0',
        padding: '10px 15px',
        backgroundColor: '#e0e0e0', 
        color: '#333',
        borderRadius: '15px 15px 15px 0',
        marginRight: 'auto',
    },
    typingIndicator: {
        opacity: 0.6,
        fontStyle: 'italic',
    },
    messageText: {
        margin: 0,
        wordWrap: 'break-word',
    },
    inputArea: {
        display: 'flex',
        padding: '10px',
        borderTop: '1px solid #eee',
        backgroundColor: 'white',
    },
    inputField: {
        flexGrow: 1,
        padding: '10px',
        borderRadius: '20px',
        border: '1px solid #ccc',
        marginRight: '10px',
    },
    sendButton: {
        backgroundColor: '#27ae60', 
        color: 'white',
        border: 'none',
        borderRadius: '50%',
        padding: '10px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    }
};

export default ChatWindow;