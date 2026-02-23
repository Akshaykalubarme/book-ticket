import React from 'react';

const AlertModal = ({ isOpen, onClose, title, message }) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px', textAlign: 'center' }}>
                <h2 style={{ marginBottom: '15px' }}>{title}</h2>
                <p style={{ marginBottom: '25px', color: 'var(--text-secondary)', whiteSpace: 'pre-line' }}>{message}</p>
                <button className="btn btn-primary" onClick={onClose} style={{ width: '100%', justifyContent: 'center' }}>
                    OK
                </button>
            </div>
        </div>
    );
};

export default AlertModal;
