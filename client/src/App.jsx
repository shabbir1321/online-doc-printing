import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Upload from './pages/Upload';
import Settings from './pages/Settings';
import Payment from './pages/Payment';
import Success from './pages/Success';
import Admin from './pages/Admin';
import Login from './pages/Login';

const Navbar = () => (
    <nav className="bg-white shadow p-4 flex justify-between items-center">
        <Link to="/" className="text-xl font-bold text-primary">PrintHub</Link>
        <div className="space-x-4">
            <Link to="/" className="hover:text-primary">Home</Link>
            <Link to="/upload" className="hover:text-primary">Print Now</Link>
            <Link to="/admin" className="hover:text-primary text-gray-500">Admin</Link>
        </div>
    </nav>
);

function App() {
    return (
        <BrowserRouter>
            <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
                <Navbar />
                <main className="container mx-auto p-4 py-8">
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/upload" element={<Upload />} />
                        <Route path="/settings" element={<Settings />} />
                        <Route path="/payment" element={<Payment />} />
                        <Route path="/success" element={<Success />} />
                        <Route path="/admin" element={<Admin />} />
                        <Route path="/login" element={<Login />} />
                    </Routes>
                </main>
            </div>
        </BrowserRouter>
    );
}

export default App;
