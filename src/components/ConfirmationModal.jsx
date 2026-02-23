import React from 'react';
import { useAppContext } from '../context/AppContext';

const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message, confirmLabel }) => {
    const { t } = useAppContext();

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '400px' }}>
                <h2 style={{ marginBottom: '15px' }}>{title}</h2>
                <p style={{ marginBottom: '25px', color: 'var(--text-secondary)' }}>{message}</p>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', alignItems: 'center' }}>
                    <button className="btn btn-secondary" onClick={onClose}>
                        {t('cancel')}
                    </button>
                    <button className="btn" style={{ background: 'var(--danger-color)', color: 'white' }} onClick={onConfirm}>
                        {confirmLabel || t('deleteBus')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmationModal;
