import Layout from "./Layout.jsx";

import Onboarding from "./Onboarding";

import Stats from "./Stats";

import Account from "./Account";

import Awards from "./Awards";

import StatDetail from "./StatDetail";

import Home from "./Home";

import Welcome from "./Welcome";

import Cravings from "./Cravings";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Onboarding: Onboarding,
    
    Stats: Stats,
    
    Account: Account,
    
    Awards: Awards,
    
    StatDetail: StatDetail,
    
    Home: Home,
    
    Welcome: Welcome,
    
    Cravings: Cravings,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Onboarding />} />
                
                
                <Route path="/Onboarding" element={<Onboarding />} />
                
                <Route path="/Stats" element={<Stats />} />
                
                <Route path="/Account" element={<Account />} />
                
                <Route path="/Awards" element={<Awards />} />
                
                <Route path="/StatDetail" element={<StatDetail />} />
                
                <Route path="/Home" element={<Home />} />
                
                <Route path="/Welcome" element={<Welcome />} />
                
                <Route path="/Cravings" element={<Cravings />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}