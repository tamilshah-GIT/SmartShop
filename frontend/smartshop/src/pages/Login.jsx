import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa'; // Import icons

const Login = () => {
    const navigate = useNavigate();
    const [creds, setCreds] = useState({ username: '', password: '' });
    const [showPassword, setShowPassword] = useState(false); // Toggle visibility
    const [error, setError] = useState(null);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            const res = await axios.post('http://127.0.0.1:8000/api/login/', creds);
            localStorage.setItem('access_token', res.data.access);
            alert("Login Success!");
            navigate('/shop');
        } catch (err) {
            console.error(err);
            setError("Invalid Credentials or Account Not Approved.");
            alert("Invalid Credentials or Account Not Approved.");
        }
    };

    return (
        <div style={styles.container}>
            <h2 style={styles.header}>Member Login</h2>
            {error && <div style={styles.error}>{error}</div>}
            <form onSubmit={handleLogin}>
                <div style={styles.inputGroup}>
                    <input 
                        style={styles.input} 
                        placeholder="Username" 
                        onChange={e => setCreds({...creds, username: e.target.value})} 
                        required
                    />
                </div>
                
                {/* Password Input with Toggle */}
                <div style={styles.inputGroup}>
                    <div style={styles.passwordContainer}>
                        <input 
                            type={showPassword ? "text" : "password"} 
                            style={styles.input} 
                            placeholder="Password" 
                            onChange={e => setCreds({...creds, password: e.target.value})} 
                            required
                        />
                        <button 
                            type="button" 
                            onClick={() => setShowPassword(!showPassword)}
                            style={styles.toggleBtn}
                        >
                            {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                        </button>
                    </div>
                </div>

                <button style={styles.button}>
                    Login
                </button>
            </form>
            
            <p style={{ marginTop: '15px', textAlign: 'center' }}>
                Don't have an account? <Link to="/register" style={styles.link}>Register here</Link>
            </p>
        </div>
    );
};

const styles = {
    container: { maxWidth: '400px', margin: '50px auto', padding: '30px', boxShadow: '0 0 10px rgba(0,0,0,0.1)', borderRadius: '8px', fontFamily: 'Arial, sans-serif', backgroundColor: 'white' },
    header: { textAlign: 'center', marginBottom: '20px', color: '#333' },
    inputGroup: { marginBottom: '15px' },
    input: { width: '100%', padding: '10px', boxSizing: 'border-box', borderRadius: '5px', border: '1px solid #ccc', fontSize: '1rem' },
    passwordContainer: { position: 'relative', display: 'flex', alignItems: 'center' },
    toggleBtn: { position: 'absolute', right: '10px', background: 'none', border: 'none', cursor: 'pointer', color: '#555' },
    button: { width: '100%', padding: '12px', background: '#28a745', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '1rem' },
    link: { color: '#007bff', textDecoration: 'none' },
    error: { backgroundColor: '#ffe6e6', color: '#d93025', padding: '10px', borderRadius: '6px', marginBottom: '15px', textAlign: 'center', fontSize: '0.9rem' }
};

export default Login;