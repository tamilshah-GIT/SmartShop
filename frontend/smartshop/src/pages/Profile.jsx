import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaUserCircle } from 'react-icons/fa'; // Import user icon for placeholder

const Profile = () => {
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [orders, setOrders] = useState([]);
    const [passwords, setPasswords] = useState({ old_password: '', new_password: '' });
    const [showPassModal, setShowPassModal] = useState(false);
    const [imageFile, setImageFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    const token = localStorage.getItem('access_token');

    // Base URL for images (Django media path)
    const getImgUrl = (path) => {
        // 1. If path is null/empty or equals "null", return a generic placeholder
        if (!path || path === "null") return "https://placehold.co/150x150/EEEEEE/333333?text=USER"; 
        
        // 2. If it's a relative path (Django media file), prepend server host
        if (path.startsWith('/media/')) {
            return `http://127.0.0.1:8000${path}`;
        }
        
        // 3. Return the path itself (if it's already a full URL)
        return path;
    };

    // 1. Fetch Data
    useEffect(() => {
        if (!token) { navigate('/login'); return; }

        const fetchData = async () => {
            try {
                // Get Profile Info
                const profRes = await axios.get('http://127.0.0.1:8000/api/profile/', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setProfile(profRes.data);

                // Get Orders
                const ordRes = await axios.get('http://127.0.0.1:8000/api/history/', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setOrders(ordRes.data);
            } catch (err) {
                console.error("Error loading profile", err);
            }
        };
        fetchData();
    }, [navigate, token]);

    // 2. Handle Image Upload
    const handleImageUpload = async () => {
        if (!imageFile) {
            alert("Please choose a file first.");
            return;
        }
        setUploading(true);
        const formData = new FormData();
        formData.append('profile_image', imageFile);

        try {
            await axios.put('http://127.0.0.1:8000/api/profile/', formData, {
                headers: { 
                    Authorization: `Bearer ${token}`,
                }
            });
            alert("Profile image updated successfully!");
            window.location.reload(); 
        } catch (err) {
            console.error("Upload failed:", err);
            alert("Failed to upload image. Check Django's MEDIA_ROOT setting.");
        } finally {
            setUploading(false);
        }
    };

    // 3. Handle Password Change
    const handleChangePassword = async () => {
        if (passwords.new_password.length < 8) {
            alert("New password must be at least 8 characters.");
            return;
        }
        try {
            await axios.post('http://127.0.0.1:8000/api/change-password/', passwords, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Password Changed Successfully! Please log in again.");
            localStorage.clear();
            navigate('/login');
        } catch (err) {
            alert("Failed to change password. Check your old password.");
        }
    };


    if (!profile) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading Profile...</div>;

    return (
        <div style={{ padding: '40px', fontFamily: 'Arial, sans-serif' }}>
            
            {/* --- TOP SECTION: Profile Card --- */}
            <div style={styles.profileHeader}>
                <div style={styles.imageSection}>
                    <img 
                        // Use the corrected URL logic
                        src={getImgUrl(profile.profile_image)} 
                        alt="Profile" 
                        style={styles.profileImage} 
                        // Fallback in case image fails to load
                        onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/150x150/EEEEEE/333333?text=USER"; }}
                    />
                    <div style={styles.uploadControls}>
                        <input type="file" onChange={(e) => setImageFile(e.target.files[0])} style={styles.fileInput} />
                        <button onClick={handleImageUpload} style={styles.uploadBtn} disabled={uploading}>
                            {uploading ? 'Uploading...' : 'Upload New Photo'}
                        </button>
                    </div>
                </div>
                
                <div style={styles.infoSection}>
                    <h1>{profile.username}</h1>
                    <p style={styles.infoText}>Email: {profile.email}</p>
                    <p style={styles.infoText}>Location: {profile.location}</p>
                    <button onClick={() => setShowPassModal(!showPassModal)} style={styles.changePassBtn}>
                        Change Password
                    </button>
                </div>
            </div>

            {/* --- PASSWORD MODAL --- */}
            {showPassModal && (
                <div style={styles.passwordModal}>
                    <h3>Change Password</h3>
                    <input type="password" placeholder="Old Password" onChange={e => setPasswords({...passwords, old_password: e.target.value})} style={styles.passInput} />
                    <input type="password" placeholder="New Password" onChange={e => setPasswords({...passwords, new_password: e.target.value})} style={styles.passInput} />
                    <button onClick={handleChangePassword} style={styles.updatePassBtn}>Update Password</button>
                </div>
            )}

            {/* --- HISTORY SECTION --- */}
            <h2 style={{ marginTop: '40px', borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>Purchase History</h2>
            {orders.length === 0 ? <p>No orders yet.</p> : orders.map(order => (
                <div key={order.id} style={styles.orderCard}>
                    <div style={styles.orderHeader}>
                        <span><strong>Order #{order.id}</strong></span>
                        <span style={{ color: '#888' }}>Date: {new Date(order.created_at).toLocaleDateString()}</span>
                        <span style={{ color: order.status === 'Paid' ? 'green' : 'orange', fontWeight: 'bold' }}>{order.status}</span>
                    </div>
                    
                    {/* Order Items List */}
                    {order.items.map((item, index) => (
                        <div key={index} style={styles.orderItem}>
                            <img src={getImgUrl(item.product.image_url)} alt="Prod" style={styles.itemImage} />
                            <div style={{ flex: 1 }}>
                                <p style={{ margin: 0, fontWeight: 'bold' }}>{item.product.name}</p>
                                <p style={{ margin: 0, fontSize: '0.9rem', color: '#555' }}>Qty: {item.quantity}</p>
                            </div>
                            <p style={{ fontWeight: 'bold', width: '80px', textAlign: 'right' }}>${item.price}</p>
                        </div>
                    ))}
                    
                    <div style={styles.orderTotal}>
                        Total: ${order.total_price}
                    </div>
                </div>
            ))}

            <button onClick={() => navigate('/shop')} style={styles.backBtn}>Back to Shop</button>
        </div>
    );
};

// --- Styles Object ---
const styles = {
    profileHeader: { display: 'flex', alignItems: 'center', gap: '50px', borderBottom: '1px solid #ccc', paddingBottom: '30px' },
    profileImage: { width: '150px', height: '150px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #007bff' },
    imageSection: { textAlign: 'center' },
    uploadControls: { display: 'flex', flexDirection: 'column', marginTop: '10px' },
    fileInput: { marginTop: '10px', fontSize: '0.8rem' },
    uploadBtn: { padding: '8px 15px', marginTop: '10px', borderRadius: '5px', border: 'none', background: '#007bff', color: 'white', cursor: 'pointer' },
    infoSection: { flex: 1 },
    infoText: { color: '#555', margin: '5px 0' },
    changePassBtn: { padding: '8px 15px', marginTop: '10px', borderRadius: '5px', border: 'none', background: '#ffc107', color: 'black', cursor: 'pointer' },
    passwordModal: { marginTop: '20px', padding: '20px', background: '#f9f9f9', borderRadius: '10px' },
    passInput: { padding: '8px', marginRight: '10px', borderRadius: '5px', border: '1px solid #ccc', display: 'block', marginBottom: '10px' },
    updatePassBtn: { padding: '8px 15px', borderRadius: '5px', border: 'none', background: '#27ae60', color: 'white', cursor: 'pointer' },
    orderCard: { border: '1px solid #e1e1e1', borderRadius: '10px', padding: '20px', marginBottom: '20px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)', backgroundColor: 'white' },
    orderHeader: { display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '10px', fontSize: '1.1rem' },
    orderItem: { display: 'flex', gap: '15px', alignItems: 'center', marginBottom: '10px', padding: '5px 0' },
    itemImage: { width: '50px', height: '50px', objectFit: 'cover', borderRadius: '5px' },
    orderTotal: { textAlign: 'right', marginTop: '10px', fontSize: '1.2rem', fontWeight: 'bold', paddingTop: '10px', borderTop: '1px dashed #ccc' },
    backBtn: { marginTop: '20px', padding: '10px 20px', background: '#bdc3c7', borderRadius: '5px', cursor: 'pointer' }
};

export default Profile;