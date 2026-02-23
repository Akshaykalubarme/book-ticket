import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Bus } from 'lucide-react';
import ForgotPasswordModal from './ForgotPasswordModal';

const AuthPage = () => {
    const { login, signup, t } = useAppContext();
    const navigate = useNavigate();
    const [mode, setMode] = useState('login');
    const [showExForgot, setShowExForgot] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        username: '',
        password: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (mode === 'login') {
            login(formData.username, formData.password);
        } else {
            signup(formData.username, formData.password, formData.name, formData.phoneNumber);
        }
        navigate('/');
    };

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: 'calc(100vh - 150px)'
        }}>
            <div className="card" style={{ width: '100%', maxWidth: '400px', padding: '30px' }}>
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                        <Bus size={32} />
                        BookYourTicket
                    </div>
                </div>

                <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>{t(mode)}</h2>

                <form onSubmit={handleSubmit}>
                    {mode === 'signup' && (
                        <>
                            <div className="input-group">
                                <label className="input-label">{t('name')}</label>
                                <input
                                    className="input-field"
                                    required
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Phone Number</label>
                                <input
                                    className="input-field"
                                    required
                                    type="tel"
                                    value={formData.phoneNumber || ''}
                                    onChange={e => setFormData({ ...formData, phoneNumber: e.target.value })}
                                />
                            </div>
                        </>
                    )}

                    <div className="input-group">
                        <label className="input-label">Email</label>
                        <input
                            type="email"
                            className="input-field"
                            required
                            value={formData.username}
                            onChange={e => setFormData({ ...formData, username: e.target.value })}
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">{t('password')}</label>
                        <input
                            type="password"
                            className="input-field"
                            required
                            value={formData.password}
                            onChange={e => setFormData({ ...formData, password: e.target.value })}
                        />
                    </div>

                    <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center', width: '100%' }}>
                            {t(mode)}
                        </button>

                        <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            {mode === 'login' ? (
                                <>
                                    {t('dontHaveAccount')} <button type="button" style={{ color: 'var(--primary-color)', background: 'none', textDecoration: 'underline', cursor: 'pointer' }} onClick={() => setMode('signup')}>{t('signup')}</button>
                                </>
                            ) : (
                                <>
                                    {t('alreadyHaveAccount')} <button type="button" style={{ color: 'var(--primary-color)', background: 'none', textDecoration: 'underline', cursor: 'pointer' }} onClick={() => setMode('login')}>{t('login')}</button>
                                </>
                            )}
                        </div>
                        {mode === 'login' && (
                            <div style={{ textAlign: 'center', marginTop: '10px' }}>
                                <button type="button" onClick={() => setShowExForgot(true)} style={{ color: 'var(--text-secondary)', background: 'none', border: 'none', fontSize: '0.9rem', cursor: 'pointer', textDecoration: 'underline' }}>
                                    Forgot Password?
                                </button>
                            </div>
                        )}
                    </div>
                </form>
            </div>
            {showExForgot && <ForgotPasswordModal onClose={() => setShowExForgot(false)} />}
        </div>
    );
};

export default AuthPage;
