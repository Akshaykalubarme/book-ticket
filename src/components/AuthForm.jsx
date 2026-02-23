import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

const AuthForm = ({ onSuccess, initialMode = 'login', showTitle = false }) => {
    const { login, signup, t } = useAppContext();
    const [mode, setMode] = useState(initialMode);
    const [formData, setFormData] = useState({
        name: '',
        username: '',
        password: ''
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        let result;
        if (mode === 'login') {
            result = await login(formData.username, formData.password);
        } else {
            result = await signup(formData.username, formData.password, formData.name);
        }

        if (result && result.success) {
            if (onSuccess) onSuccess();
        }
    };

    return (
        <form onSubmit={handleSubmit} className="auth-form-container">
            {showTitle && <h2 style={{ marginBottom: '20px' }}>{t(mode)}</h2>}

            {mode === 'signup' && (
                <div className="input-group">
                    <label className="input-label">{t('name')}</label>
                    <input
                        className="input-field"
                        required
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                </div>
            )}

            <div className="input-group">
                <label className="input-label">{t('username')}</label>
                <input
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
                <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }}>
                    {t(mode)}
                </button>

                <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    {mode === 'login' ? (
                        <>
                            {t('dontHaveAccount')} <button type="button" style={{ color: 'var(--primary-color)', background: 'none', textDecoration: 'underline', border: 'none', padding: 0, cursor: 'pointer' }} onClick={() => setMode('signup')}>{t('signup')}</button>
                        </>
                    ) : (
                        <>
                            {t('alreadyHaveAccount')} <button type="button" style={{ color: 'var(--primary-color)', background: 'none', textDecoration: 'underline', border: 'none', padding: 0, cursor: 'pointer' }} onClick={() => setMode('login')}>{t('login')}</button>
                        </>
                    )}
                </div>
            </div>
        </form>
    );
};

export default AuthForm;
