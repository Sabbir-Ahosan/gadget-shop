import React, { useState, useEffect } from 'react';

// ডিফল্ট অ্যাডমিন ইউজার (যাতে কখনোই নতুন করে রেজিস্টার না করতে হয়)
const defaultAdmin = {
  email: "admin@gmail.com",
  password: "123456",
  role: "admin"
};

const initialProducts = [
  { id: 1, name: "Wireless Headphones", price: 1500, category: "Audio", stock: 12, image: "🎧" },
  { id: 2, name: "Smart Watch Series 7", price: 2800, category: "Wearables", stock: 5, image: "⌚" },
  { id: 3, name: "RGB Mechanical Keyboard", price: 3200, category: "Accessories", stock: 3, image: "⌨️" },
  { id: 4, name: "Gaming Mouse", price: 1200, category: "Accessories", stock: 15, image: "🖱️" },
  { id: 5, name: "Bluetooth Speaker", price: 2000, category: "Audio", stock: 8, image: "🔊" }
];

export default function App() {
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem('app_products');
    return saved ? JSON.parse(saved) : initialProducts;
  });

  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('app_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem('app_orders');
    return saved ? JSON.parse(saved) : [];
  });

  // ডিফল্টভাবে অ্যাডমিন অ্যাকাউন্টকে লিস্টে যুক্ত রাখা হয়েছে
  const [registeredUsers, setRegisteredUsers] = useState(() => {
    const saved = localStorage.getItem('app_users');
    if (saved) {
      const parsed = JSON.parse(saved);
      const hasAdmin = parsed.some(u => u.email === defaultAdmin.email);
      return hasAdmin ? parsed : [defaultAdmin, ...parsed];
    }
    return [defaultAdmin];
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('app_currentUser');
    return saved ? JSON.parse(saved) : null;
  });

  const [currentTab, setCurrentTab] = useState('shop');
  const [authMode, setAuthMode] = useState('login'); 
  const [search, setSearch] = useState('');

  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [newProd, setNewProd] = useState({ name: '', price: '', category: 'Audio', stock: '' });

  useEffect(() => {
    localStorage.setItem('app_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('app_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('app_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('app_users', JSON.stringify(registeredUsers));
  }, [registeredUsers]);

  useEffect(() => {
    localStorage.setItem('app_currentUser', JSON.stringify(currentUser));
  }, [currentUser]);

  const handleRegister = (e) => {
    e.preventDefault();
    setAuthError('');

    if (authPassword !== authConfirmPassword) {
      setAuthError('পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মিলছে না!');
      return;
    }

    const existingUser = registeredUsers.find(u => u.email.toLowerCase() === authEmail.toLowerCase());
    if (existingUser) {
      setAuthError('এই ইমেইল দিয়ে ইতোমধ্যে রেজিস্ট্রেশন করা হয়েছে!');
      return;
    }

    const role = authEmail.toLowerCase().includes('admin') ? 'admin' : 'customer';
    const newUser = { email: authEmail, password: authPassword, role };

    setRegisteredUsers([...registeredUsers, newUser]);
    alert("রেজিস্ট্রেশন সফল হয়েছে! এখন লগইন করুন।");
    
    setAuthMode('login');
    setAuthPassword('');
    setAuthConfirmPassword('');
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setAuthError('');

    const matchedUser = registeredUsers.find(
      u => u.email.toLowerCase() === authEmail.toLowerCase() && u.password === authPassword
    );

    if (!matchedUser) {
      setAuthError('ভুল ইমেইল অথবা পাসওয়ার্ড!');
      return;
    }

    setCurrentUser(matchedUser);
    setCurrentTab(matchedUser.role === 'admin' ? 'admin' : 'shop');
    
    setAuthEmail('');
    setAuthPassword('');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('app_currentUser');
    setCurrentTab('shop');
  };

  const addToCart = (product, redirect = true) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item));
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
    
    if (redirect) {
      setCurrentTab('cart');
    }
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const totalCartPrice = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const totalCartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const handleCheckout = () => {
    if (!currentUser) {
      alert("অর্ডার করতে আপনাকে লগইন করতে হবে!");
      setCurrentTab('auth');
      setAuthMode('login');
      return;
    }

    if (cart.length === 0) return alert("আপনার কার্ট খালি!");

    const newOrder = {
      id: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
      customerEmail: currentUser.email,
      items: cart,
      total: totalCartPrice,
      status: 'Pending',
      date: new Date().toLocaleDateString()
    };

    setOrders([newOrder, ...orders]);
    setCart([]);
    alert("অর্ডার সম্পন্ন হয়েছে!");

    if (currentUser.role === 'admin') {
      setCurrentTab('admin');
    } else {
      setCurrentTab('history');
    }
  };

  const toggleOrderStatus = (orderId) => {
    setOrders(orders.map(o => 
      o.id === orderId 
        ? { ...o, status: o.status === 'Pending' ? 'Delivered' : 'Pending' } 
        : o
    ));
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!newProd.name || !newProd.price || !newProd.stock) return;

    const item = {
      id: Date.now(),
      name: newProd.name,
      price: Number(newProd.price),
      category: newProd.category,
      stock: Number(newProd.stock),
      image: "📦"
    };

    setProducts([...products, item]);
    setNewProd({ name: '', price: '', category: 'Audio', stock: '' });
    alert("নতুন প্রোডাক্ট যুক্ত হয়েছে!");
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto', padding: '20px', color: '#1f2937', minHeight: '100vh', background: '#ffffff' }}>
      
      {/* Header Navigation */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #e5e7eb', paddingBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
        <h2 style={{ margin: 0, color: '#2563eb' }}>🎧 GadgetHub Platform</h2>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          
          <button onClick={() => setCurrentTab('shop')} style={{ ...navBtnStyle, background: currentTab === 'shop' ? '#2563eb' : '#374151', color: '#ffffff' }}>
            Shop Catalog
          </button>
          
          <button onClick={() => setCurrentTab('cart')} style={{ ...navBtnStyle, background: currentTab === 'cart' ? '#2563eb' : '#374151', color: '#ffffff' }}>
            🛒 Cart ({totalCartCount})
          </button>
          
          <button onClick={() => setCurrentTab('history')} style={{ ...navBtnStyle, background: currentTab === 'history' ? '#2563eb' : '#374151', color: '#ffffff' }}>
            My Orders
          </button>
          
          {currentUser?.role === 'admin' && (
            <button onClick={() => setCurrentTab('admin')} style={{ ...navBtnStyle, background: '#7c3aed', color: '#ffffff', fontWeight: 'bold' }}>
              Admin CRM
            </button>
          )}

          {currentUser ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', background: '#f3f4f6', padding: '6px 10px', borderRadius: '4px', color: '#111827', fontWeight: 'bold' }}>
                {currentUser.email} ({currentUser.role})
              </span>
              <button onClick={handleLogout} style={{ ...navBtnStyle, background: '#ef4444', color: '#ffffff' }}>Logout</button>
            </div>
          ) : (
            <button onClick={() => { setCurrentTab('auth'); setAuthError(''); }} style={{ ...navBtnStyle, background: '#10b981', color: '#ffffff' }}>
              Login / Register
            </button>
          )}
        </div>
      </header>

      {/* Authentication Container */}
      {currentTab === 'auth' && (
        <div style={{ maxWidth: '400px', margin: '40px auto', padding: '25px', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', background: '#ffffff' }}>
          
          <div style={{ display: 'flex', borderBottom: '2px solid #e5e7eb', marginBottom: '20px' }}>
            <button 
              onClick={() => { setAuthMode('login'); setAuthError(''); }} 
              style={{ flex: 1, padding: '10px', border: 'none', background: 'none', fontWeight: 'bold', borderBottom: authMode === 'login' ? '3px solid #2563eb' : 'none', color: authMode === 'login' ? '#2563eb' : '#6b7280', cursor: 'pointer' }}
            >
              Sign In
            </button>
            <button 
              onClick={() => { setAuthMode('register'); setAuthError(''); }} 
              style={{ flex: 1, padding: '10px', border: 'none', background: 'none', fontWeight: 'bold', borderBottom: authMode === 'register' ? '3px solid #2563eb' : 'none', color: authMode === 'register' ? '#2563eb' : '#6b7280', cursor: 'pointer' }}
            >
              Register (New Account)
            </button>
          </div>

          {authError && (
            <div style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', padding: '10px', borderRadius: '6px', fontSize: '13px', marginBottom: '15px', fontWeight: 'bold' }}>
              ⚠️ {authError}
            </div>
          )}

          {authMode === 'register' ? (
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h3 style={{ margin: '0 0 10px 0', color: '#111827' }}>Create New Account</h3>
              
              <div>
                <label style={{ fontSize: '13px', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>Email Address</label>
                <input 
                  type="email" 
                  placeholder="Enter your email" 
                  required 
                  value={authEmail} 
                  onChange={e => setAuthEmail(e.target.value)} 
                  style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }} 
                />
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>Set Password</label>
                <input 
                  type="password" 
                  placeholder="Create a password" 
                  required 
                  value={authPassword} 
                  onChange={e => setAuthPassword(e.target.value)} 
                  style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }} 
                />
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>Confirm Password</label>
                <input 
                  type="password" 
                  placeholder="Re-enter password" 
                  required 
                  value={authConfirmPassword} 
                  onChange={e => setAuthConfirmPassword(e.target.value)} 
                  style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }} 
                />
              </div>

              <button type="submit" style={{ ...btnStyle, marginTop: '10px', background: '#10b981' }}>
                Complete Registration
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h3 style={{ margin: '0 0 10px 0', color: '#111827' }}>Welcome Back</h3>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>Standard Admin: admin@gmail.com | 123456</p>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>Email Address</label>
                <input 
                  type="email" 
                  placeholder="Enter your email" 
                  required 
                  value={authEmail} 
                  onChange={e => setAuthEmail(e.target.value)} 
                  style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }} 
                />
              </div>

              <div>
                <label style={{ fontSize: '13px', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>Password</label>
                <input 
                  type="password" 
                  placeholder="Enter your password" 
                  required 
                  value={authPassword} 
                  onChange={e => setAuthPassword(e.target.value)} 
                  style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }} 
                />
              </div>

              <button type="submit" style={{ ...btnStyle, marginTop: '10px' }}>
                Login
              </button>
            </form>
          )}

        </div>
      )}

      {/* Shop Page */}
      {currentTab === 'shop' && (
        <div style={{ marginTop: '20px' }}>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <input
              type="text"
              placeholder="🔍 Search products by name or category..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ ...inputStyle, flex: 1 }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
            {filteredProducts.map(p => (
              <div key={p.id} style={{ border: '1px solid #e5e7eb', padding: '15px', borderRadius: '8px', textAlign: 'center', background: '#ffffff', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                <div style={{ fontSize: '50px', marginBottom: '10px' }}>{p.image}</div>
                <h4 style={{ margin: '5px 0', color: '#111827' }}>{p.name}</h4>
                <span style={{ fontSize: '12px', background: '#f3f4f6', padding: '2px 8px', borderRadius: '12px', color: '#4b5563' }}>{p.category}</span>
                <p style={{ margin: '10px 0', fontSize: '18px', fontWeight: 'bold', color: '#2563eb' }}>৳{p.price}</p>
                <p style={{ fontSize: '12px', color: p.stock > 0 ? '#16a34a' : '#dc2626' }}>Stock: {p.stock} pcs</p>
                
                <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                  <button onClick={() => addToCart(p, true)} style={{ ...btnStyle, flex: 1, background: '#10b981' }}>
                    Buy Now ⚡
                  </button>
                  <button onClick={() => addToCart(p, true)} style={{ ...btnStyle, flex: 1 }}>
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cart & Checkout Page */}
      {currentTab === 'cart' && (
        <div style={{ marginTop: '20px' }}>
          <h3 style={{ color: '#111827' }}>Shopping Cart & Checkout</h3>
          {cart.length === 0 ? (
            <p style={{ color: '#4b5563' }}>আপনার কার্ট বর্তমানে খালি।</p>
          ) : (
            <div>
              <div style={{ borderBottom: '2px solid #e5e7eb', paddingBottom: '10px' }}>
                {cart.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
                    <div>
                      <strong style={{ color: '#111827' }}>{item.name}</strong>
                      <div style={{ fontSize: '13px', color: '#6b7280' }}>৳{item.price} x {item.qty}</div>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <span style={{ fontWeight: 'bold', color: '#111827' }}>৳{item.price * item.qty}</span>
                      <button onClick={() => removeFromCart(item.id)} style={{ background: '#ef4444', color: '#ffffff', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}>
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '15px' }}>
                <h4 style={{ color: '#111827' }}>Total Price: ৳{totalCartPrice}</h4>
                <button onClick={handleCheckout} style={{ ...btnStyle, background: '#10b981', padding: '10px 20px', fontSize: '16px' }}>
                  Place Order (Confirm Purchase)
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Order History Page */}
      {currentTab === 'history' && (
        <div style={{ marginTop: '20px' }}>
          <h3 style={{ color: '#111827' }}>My Order History</h3>
          {orders.length === 0 ? (
            <p style={{ color: '#4b5563' }}>এখনো কোনো অর্ডার করা হয়নি।</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {orders.map(order => (
                <div key={order.id} style={{ border: '1px solid #e5e7eb', padding: '15px', borderRadius: '6px', background: '#ffffff' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <strong style={{ color: '#111827' }}>Order ID: {order.id}</strong>
                    <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '12px', background: order.status === 'Delivered' ? '#dcfce7' : '#fef9c3', color: order.status === 'Delivered' ? '#15803d' : '#a16207' }}>
                      {order.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '13px', color: '#6b7280' }}>Customer: {order.customerEmail} | Date: {order.date}</div>
                  <div style={{ marginTop: '8px', fontSize: '14px', color: '#374151' }}>
                    Items: {order.items.map(i => `${i.name} (x${i.qty})`).join(', ')}
                  </div>
                  <div style={{ marginTop: '5px', fontWeight: 'bold', color: '#2563eb' }}>Total: ৳{order.total}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Admin CRM Page */}
      {currentTab === 'admin' && currentUser?.role === 'admin' && (
        <div style={{ marginTop: '20px' }}>
          <h2 style={{ color: '#7c3aed' }}>Admin CRM & Operations Dashboard</h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '25px' }}>
            <div style={cardStyle}>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Total Products</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>{products.length}</div>
            </div>
            <div style={cardStyle}>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Total Orders</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>{orders.length}</div>
            </div>
            <div style={cardStyle}>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Total Sales Revenue</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#16a34a' }}>
                ৳{orders.reduce((sum, o) => sum + o.total, 0)}
              </div>
            </div>
          </div>

          <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', padding: '15px', borderRadius: '8px', marginBottom: '25px' }}>
            <h4 style={{ color: '#111827' }}>Add New Product to Inventory</h4>
            <form onSubmit={handleAddProduct} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <input type="text" placeholder="Product Name" required value={newProd.name} onChange={e => setNewProd({ ...newProd, name: e.target.value })} style={inputStyle} />
              <input type="number" placeholder="Price (BDT)" required value={newProd.price} onChange={e => setNewProd({ ...newProd, price: e.target.value })} style={inputStyle} />
              <input type="number" placeholder="Stock Quantity" required value={newProd.stock} onChange={e => setNewProd({ ...newProd, stock: e.target.value })} style={inputStyle} />
              <select value={newProd.category} onChange={e => setNewProd({ ...newProd, category: e.target.value })} style={inputStyle}>
                <option value="Audio">Audio</option>
                <option value="Wearables">Wearables</option>
                <option value="Accessories">Accessories</option>
              </select>
              <button type="submit" style={{ ...btnStyle, gridColumn: 'span 2', background: '#7c3aed' }}>Save to Inventory</button>
            </form>
          </div>

          <h4 style={{ color: '#111827' }}>Customer Orders Management</h4>
          {orders.length === 0 ? (
            <p style={{ color: '#4b5563' }}>No customer orders placed yet.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', background: '#ffffff' }}>
              <thead>
                <tr style={{ background: '#f3f4f6' }}>
                  <th style={thTdStyle}>Order ID</th>
                  <th style={thTdStyle}>Customer</th>
                  <th style={thTdStyle}>Total</th>
                  <th style={thTdStyle}>Status</th>
                  <th style={thTdStyle}>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td style={thTdStyle}>{o.id}</td>
                    <td style={thTdStyle}>{o.customerEmail}</td>
                    <td style={thTdStyle}>৳{o.total}</td>
                    <td style={thTdStyle}>
                      <span style={{ padding: '3px 8px', borderRadius: '4px', fontSize: '12px', background: o.status === 'Delivered' ? '#dcfce7' : '#fef9c3', color: o.status === 'Delivered' ? '#15803d' : '#a16207' }}>
                        {o.status}
                      </span>
                    </td>
                    <td style={thTdStyle}>
                      <button onClick={() => toggleOrderStatus(o.id)} style={{ padding: '4px 8px', cursor: 'pointer', borderRadius: '4px', border: '1px solid #ccc' }}>
                        Status
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

    </div>
  );
}

const navBtnStyle = { padding: '8px 14px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' };
const inputStyle = { padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', color: '#111827', background: '#ffffff' };
const btnStyle = { padding: '10px 16px', background: '#2563eb', color: '#ffffff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' };
const cardStyle = { padding: '15px', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '6px' };
const thTdStyle = { border: '1px solid #e5e7eb', padding: '10px', color: '#111827' };