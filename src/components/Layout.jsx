import React, { useState } from 'react';
import { Bus, Settings, LogIn, LogOut, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import SettingsModal from './SettingsModal';

const Layout = ({ children }) => {
    const { user, logout, t, isSettingsOpen, setIsSettingsOpen } = useAppContext();
    const navigate = useNavigate();

    return (
        <div className="app-container">
            <header className="header" style={{ justifyContent: 'space-between' }}>
                <Link to="/" className="logo">
                    <Bus size={32} color="var(--primary-color)" />
                    <span>{t('appTitle')}</span>
                </Link>
                <nav style={{ display: 'flex', alignItems: 'center', gap: '15px', marginLeft: 'auto' }}>
                    {user ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--primary-color)' }}>
                                <User size={18} />
                                {user.name}
                            </span>
                        </div>
                    ) : null}

                    <button className="btn btn-secondary" onClick={() => setIsSettingsOpen(true)} title={t('settings')}>
                        <Settings size={20} />
                    </button>
                </nav>
            </header>
            <main>
                {children}
            </main>

            {isSettingsOpen && <SettingsModal onClose={() => setIsSettingsOpen(false)} />}
        </div>
    );
};

export default Layout;
