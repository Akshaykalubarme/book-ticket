import React, { useState } from 'react';
import { X } from 'lucide-react';

const ForgotPasswordModal = ({ onClose }) => {
    const [step, setStep] = useState(1); // 1: Email/Phone, 2: OTP & Reset
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleSendOtp = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        try {
            const response = await fetch('http://13.235.34.96:8080/bookticket/api/auth/forgot-password/send-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await response.json();
            if (data.status) {
                setMessage(data.message);
                setStep(2);
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError('Failed to send OTP');
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        try {
            const response = await fetch('http://13.235.34.96:8080/bookticket/api/auth/forgot-password/reset', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp, newPassword })
            });
            const data = await response.json();
            if (data.status) {
                setMessage(data.message);
                setTimeout(() => onClose(), 2000); // Close after success
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError('Failed to reset password');
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2>Reset Password</h2>
                    <button onClick={onClose} style={{ background: 'transparent', padding: '5px' }}><X size={24} /></button>
                </div>

                {message && <div className="badge badge-success" style={{ display: 'block', marginBottom: '15px' }}>{message}</div>}
                {error && <div className="badge badge-danger" style={{ display: 'block', marginBottom: '15px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)' }}>{error}</div>}

                {step === 1 ? (
                    <form onSubmit={handleSendOtp}>
                        <div className="input-group">
                            <label className="input-label">Email</label>
                            <input
                                type="email"
                                className="input-field"
                                required
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="Enter your registered email"
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px', justifyContent: 'center' }}>Send OTP</button>
                    </form>
                ) : (
                    <form onSubmit={handleResetPassword}>
                        <div className="input-group">
                            <label className="input-label">OTP</label>
                            <input
                                className="input-field"
                                required
                                value={otp}
                                onChange={e => setOtp(e.target.value)}
                                placeholder="Enter 6-digit OTP"
                                maxLength="6"
                            />
                        </div>
                        <div className="input-group">
                            <label className="input-label">New Password</label>
                            <input
                                type="password"
                                className="input-field"
                                required
                                value={newPassword}
                                onChange={e => setNewPassword(e.target.value)}
                                placeholder="Enter new password"
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>Reset Password</button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ForgotPasswordModal;
