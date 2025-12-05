import './App.css';
import axios from 'axios';
import React, { useEffect, useState } from 'react';
function App() {
 const [AIrecommend, setAIrecommend] = useState([]);
 const [AllProducts, setAllproducts] = useState([]);
 const userid = 1;
 useEffect(() => {
 axios.get(`http://localhost:8000/api/recommend/${userid}/`)
 .then(res => 
 {
 setAIrecommend(res.data.AIrecommend);
 setAllproducts(res.data.AllProducts);
 }
 )
 .catch(err => console.error(err));
 }, []);
return (
 <div>
 <h1>AI Recommendation</h1>
 <ul>
 {AIrecommend.map(AIproduct => (
 
 <li key={AIproduct.id}>
 {AIproduct.name}-{AIproduct.price}</li>
 ))}
 </ul>
 <h1>All Products</h1>
 <ul>
 {AllProducts.map(allproduct => (
 <li key={allproduct.id}>
 {allproduct.name}-{allproduct.price}</li>
 ))}
 </ul>
 </div>
 
 );
}
export default App;