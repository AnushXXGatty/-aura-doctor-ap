import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, Outlet, useLocation } from 'react-router-dom';
import Intro from './Intro';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Auth from './pages/Auth';
import Admin from './pages/Admin';
import MedicineShop from './pages/MedicineShop';
import Doctors from './pages/Doctors';
import About from './pages/About';
import Feedback from './pages/Feedback';
import InteractiveAnatomy from './pages/InteractiveAnatomy';
import Appointments from './pages/Appointments';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import CookiePolicy from './pages/CookiePolicy';
import PreferenceCenter from './pages/PreferenceCenter';
import HospitalServices from './pages/HospitalServices';
import CommandCenter from './pages/CommandCenter';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Simple global state for demo purposes
export const AuthContext = React.createContext(null);

// Scroll to top on navigation
const ScrollToTop = () => {
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    return null;
};

// Layout Component for Persistent Navigation
const Layout = () => {
    const location = useLocation();
    const hideFooterRoutes = ['/privacy', '/terms', '/cookies', '/preferences', '/hospital-services', '/command-center'];
    const showFooter = !hideFooterRoutes.includes(location.pathname);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />
            <main style={{ flex: 1 }}>
                <Outlet />
            </main>
            {showFooter && <Footer />}
        </div>
    );
};

function App() {
    const [showIntro, setShowIntro] = useState(true);
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    // Check auth on load
    useEffect(() => {
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');
        if (token && savedUser) {
            setUser(JSON.parse(savedUser));
        }
    }, []);

    const login = (token, userData) => {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        // Dispatch event to notify components about user change (for cart reload)
        window.dispatchEvent(new CustomEvent('userChanged', { detail: { user: userData } }));
        navigate(userData.role === 'admin' ? '/admin' : '/dashboard');
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        // Dispatch event to notify components about user change (for cart clear)
        window.dispatchEvent(new CustomEvent('userChanged', { detail: { user: null } }));
        navigate('/');
    };

    if (showIntro) {
        return <Intro onFinish={() => setShowIntro(false)} />;
    }

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            <ScrollToTop />
            <Routes>
                {/* Auth Route (No Navbar) */}
                <Route path="/auth" element={<Auth />} />

                {/* Main Routes (With Persistent Navbar) */}
                <Route element={<Layout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/appointments" element={<Appointments />} />
                    <Route path="/browse-store" element={<MedicineShop />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/feedback" element={<Feedback />} />
                    <Route path="/anatomy" element={<InteractiveAnatomy />} />
                    <Route path="/privacy" element={<PrivacyPolicy />} />
                    <Route path="/terms" element={<TermsOfService />} />
                    <Route path="/cookies" element={<CookiePolicy />} />
                    <Route path="/preferences" element={<PreferenceCenter />} />
                    <Route path="/hospital-services" element={<HospitalServices />} />
                    <Route path="/command-center" element={<CommandCenter />} />
                    <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/auth" />} />
                </Route>

                {/* Admin Route (Standalone) */}
                <Route path="/admin" element={user?.role === 'admin' ? <Admin /> : <Navigate to="/auth" />} />
            </Routes>
        </AuthContext.Provider>
    );
}

export default App;
