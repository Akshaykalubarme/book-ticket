import React, { useState } from 'react';
import { X, User, Phone } from 'lucide-react';

const BookingModal = ({ seatId, onClose, onConfirm, initialData = null, onCancelBooking }) => {
    const [formData, setFormData] = useState(initialData || {
        name: '',
        phone: '',
        gender: 'M'
    });

    const isEditMode = !!initialData;

    const [showConfirm, setShowConfirm] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        onConfirm(seatId, formData);
        onClose();
    };

    if (showConfirm) {
        return (
            <div className="modal-overlay" onClick={() => setShowConfirm(false)}>
                <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px', textAlign: 'center' }}>
                    <h3 style={{ marginBottom: '15px' }}>Cancel Booking?</h3>
                    <p style={{ marginBottom: '20px', color: 'var(--text-secondary)' }}>Are you sure you want to cancel this booking? This action cannot be undone.</p>
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                        <button className="btn btn-secondary" onClick={() => setShowConfirm(false)}>No, Keep it</button>
                        <button
                            className="btn"
                            style={{ background: 'var(--danger-color)', color: 'white' }}
                            onClick={() => {
                                onCancelBooking(seatId);
                                onClose();
                            }}
                        >
                            Yes, Cancel
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2 style={{ fontSize: '1.25rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '85%' }}>
                        {isEditMode ? `Edit Booking - Seat ${seatId}` : `Book Seat${String(seatId).includes(',') ? 's' : ''} ${seatId}`}
                    </h2>
                    <button type="button" onClick={onClose} style={{ background: 'transparent', padding: '5px' }}><X size={24} /></button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label className="input-label">Passenger Name</label>
                        <div style={{ position: 'relative' }}>
                            <User size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-secondary)' }} />
                            <input
                                className="input-field"
                                style={{ paddingLeft: '40px' }}
                                required
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                placeholder="John Doe"
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label className="input-label">Phone Number</label>
                        <div style={{ position: 'relative' }}>
                            <Phone size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-secondary)' }} />
                            <input
                                className="input-field"
                                style={{ paddingLeft: '40px' }}
                                required
                                type="tel"
                                value={formData.phone}
                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                placeholder="123-456-7890"
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label className="input-label">Gender</label>
                        <div style={{ display: 'flex', gap: '20px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                <input
                                    type="radio"
                                    name="gender"
                                    value="M"
                                    checked={formData.gender === 'M'}
                                    onChange={e => setFormData({ ...formData, gender: e.target.value })}
                                />
                                Male
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                <input
                                    type="radio"
                                    name="gender"
                                    value="F"
                                    checked={formData.gender === 'F'}
                                    onChange={e => setFormData({ ...formData, gender: e.target.value })}
                                />
                                Female
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                <input
                                    type="radio"
                                    name="gender"
                                    value="O"
                                    checked={formData.gender === 'O'}
                                    onChange={e => setFormData({ ...formData, gender: e.target.value })}
                                />
                                Other
                            </label>
                        </div>
                    </div>

                    <div style={{ marginTop: '20px', display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                        {isEditMode && (
                            <button
                                type="button"
                                className="btn"
                                style={{ marginRight: 'auto', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)' }}
                                onClick={() => setShowConfirm(true)}
                            >
                                Cancel Booking
                            </button>
                        )}
                        <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
                        <button type="submit" className="btn btn-primary">{isEditMode ? 'Update Booking' : 'Confirm Booking'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BookingModal;
