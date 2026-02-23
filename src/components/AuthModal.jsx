import React from 'react';
import { X } from 'lucide-react';
import AuthForm from './AuthForm';

const AuthModal = ({ onClose, initialMode = 'login' }) => {
    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '10px' }}>
                    <button onClick={onClose} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                        <X size={24} />
                    </button>
                </div>
                <AuthForm onSuccess={onClose} initialMode={initialMode} showTitle={true} />
            </div>
        </div>
    );
};

export default AuthModal;
