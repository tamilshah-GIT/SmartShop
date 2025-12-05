import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa'; // Import icons

const Register = () => {
    const navigate = useNavigate();

    // 1. State for Form Data
    const [formData, setFormData] = useState({
        username: '',
        first_name: '',
        last_name: '',
        email: '',
        location: '',
        password: '',
        confirm_password: '' // Used for frontend validation only
    });

    // 2. UI State
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    // Handle Input Changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Handle Form Submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // A. Check if passwords match
        if (formData.password !== formData.confirm_password) {
            setError("Passwords do not match!");
            setLoading(false);
            return;
        }

        try {
            // B. Remove confirm_password before sending to API
            const { confirm_password, ...apiData } = formData;

            // C. Send Data to Django
            await axios.post('http://127.0.0.1:8000/api/register/', apiData);
            
            alert('Registration Successful! Redirecting to login...');
            navigate('/login');
            
        } catch (err) {
            console.error("Registration Error:", err);
            
            // D. Handle Server Errors (More descriptive than "Something went wrong")
            if (err.response && err.response.data) {
                const data = err.response.data;
                let errorMessage = "Registration failed.";

                // Extract the first error message from the object
                const allErrors = Object.values(data).flat();
                if (allErrors.length > 0) {
                    const firstError = allErrors[0];
                    if (typeof firstError === 'string') {
                        errorMessage = firstError;
                    } else {
                        errorMessage = JSON.stringify(firstError);
                    }
                }
                
                setError(errorMessage);
            } else {
                setError("Something went wrong. Is the server running?");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <h2 style={styles.header}>Create Account</h2>
            
            {error && <div style={styles.error}>{error}</div>}

            <form onSubmit={handleSubmit}>
                <div style={styles.inputGroup}>
                    <label style={styles.label}>Username</label>
                    <input style={styles.input} name="username" onChange={handleChange} required />
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>First Name</label>
                        <input style={styles.input} name="first_name" onChange={handleChange} required />
                    </div>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Last Name</label>
                        <input style={styles.input} name="last_name" onChange={handleChange} required />
                    </div>
                </div>

                <div style={styles.inputGroup}>
                    <label style={styles.label}>Email Address</label>
                    <input style={styles.input} type="email" name="email" onChange={handleChange} required />
                </div>

                <div style={styles.inputGroup}>
                    <label style={styles.label}>Location</label>
                    <input style={styles.input} name="location" placeholder="City, Country" onChange={handleChange} required />
                </div>

                {/* Password Field with Toggle */}
                <div style={styles.inputGroup}>
                    <label style={styles.label}>Password</label>
                    <div style={styles.passwordContainer}>
                        <input 
                            style={styles.input} 
                            name="password" 
                            type={showPassword ? "text" : "password"} 
                            onChange={handleChange} 
                            required 
                        />
                        <button 
                            type="button" 
                            style={styles.toggleBtn} 
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                        </button>
                    </div>
                </div>

                {/* Confirm Password Field */}
                <div style={styles.inputGroup}>
                    <label style={styles.label}>Confirm Password</label>
                    <div style={styles.passwordContainer}>
                        <input 
                            style={styles.input} 
                            name="confirm_password" 
                            type={showPassword ? "text" : "password"} 
                            onChange={handleChange} 
                            required 
                        />
                        <button 
                            type="button" 
                            style={styles.toggleBtn} 
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                        </button>
                    </div>
                </div>
                
                <button style={styles.button} type="submit" disabled={loading}>
                    {loading ? 'Creating Account...' : 'Sign Up'}
                </button>

                <p style={{ marginTop: '15px', textAlign: 'center' }}>
                    Already have an account? <Link to="/login" style={styles.loginLink}>Login</Link>
                </p>
            </form>
        </div>
    );
};

// --- Styles ---
const styles = {
    container: { 
        maxWidth: '400px', margin: '50px auto', padding: '30px', 
        border: '1px solid #e1e1e1', borderRadius: '12px', 
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)', fontFamily: 'Arial, sans-serif',
        backgroundColor: 'white'
    },
    header: { textAlign: 'center', color: '#333', marginBottom: '20px' },
    inputGroup: { marginBottom: '15px' },
    label: { display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.9rem', color: '#555' },
    input: { 
        width: '100%', padding: '10px', borderRadius: '6px', 
        border: '1px solid #ccc', fontSize: '1rem', boxSizing: 'border-box' 
    },
    passwordContainer: { position: 'relative', display: 'flex', alignItems: 'center' },
    toggleBtn: { 
        position: 'absolute', right: '10px', background: 'none', border: 'none', 
        cursor: 'pointer', color: '#007bff', fontWeight: 'bold', fontSize: '0.8rem'
    },
    button: { 
        width: '100%', padding: '12px', backgroundColor: '#28a745', color: '#fff', 
        border: 'none', borderRadius: '6px', fontSize: '1rem', cursor: 'pointer', 
        marginTop: '10px', transition: 'background 0.3s'
    },
    error: { 
        backgroundColor: '#ffe6e6', color: '#d93025', padding: '10px', 
        borderRadius: '6px', marginBottom: '15px', textAlign: 'center', fontSize: '0.9rem' 
    },
    loginLink: { color: '#007bff', textDecoration: 'none' }
};

export default Register;