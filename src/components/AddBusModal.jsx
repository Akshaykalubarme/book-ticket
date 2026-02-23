import React, { useState } from 'react';
import { X } from 'lucide-react';

const AddBusModal = ({ onClose, onAdd, initialData = null }) => {
    const [formData, setFormData] = useState(initialData || {
        name: '',
        source: '',
        destination: '',
        startTime: '',
        reachTime: '',
        layout: '2+2',
        busType: 'AC Sleeper',
        totalSeats: 30
    });

    const isEditMode = !!initialData;

    const handleSubmit = (e) => {
        e.preventDefault();
        onAdd(formData);
        onClose();
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2>{isEditMode ? 'Edit Bus' : 'Add New Bus'}</h2>
                    <button onClick={onClose} style={{ background: 'transparent', padding: '5px' }}><X size={24} /></button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label className="input-label">Bus Name/Number</label>
                        <input
                            className="input-field"
                            required
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            placeholder="e.g. Express 101"
                        />
                    </div>

                    <div className="grid-responsive" style={{ gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        <div className="input-group">
                            <label className="input-label">Source</label>
                            <input
                                className="input-field"
                                required
                                value={formData.source}
                                onChange={e => setFormData({ ...formData, source: e.target.value })}
                                placeholder="From City"
                            />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Destination</label>
                            <input
                                className="input-field"
                                required
                                value={formData.destination}
                                onChange={e => setFormData({ ...formData, destination: e.target.value })}
                                placeholder="To City"
                            />
                        </div>
                    </div>

                    <div className="grid-responsive" style={{ gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        <div className="input-group">
                            <label className="input-label">Start Time</label>
                            <input
                                type="time"
                                className="input-field"
                                required
                                value={formData.startTime}
                                onChange={e => setFormData({ ...formData, startTime: e.target.value })}
                            />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Reach Time</label>
                            <input
                                type="time"
                                className="input-field"
                                required
                                value={formData.reachTime}
                                onChange={e => setFormData({ ...formData, reachTime: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="grid-responsive" style={{ gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        <div className="input-group">
                            <label className="input-label">Seat Layout</label>
                            <select
                                className="input-field"
                                value={formData.layout}
                                onChange={e => setFormData({ ...formData, layout: e.target.value })}
                            >
                                <option value="2+2">2 + 2 (Standard)</option>
                                <option value="2+1">2 + 1 (Semi-Sleeper)</option>
                                <option value="1+2">1 + 2 (Semi-Sleeper)</option>
                                <option value="1+1">1 + 1 (Luxury)</option>
                            </select>
                        </div>
                        <div className="input-group">
                            <label className="input-label">Total Seats</label>
                            <input
                                type="number"
                                className="input-field"
                                required
                                min="10"
                                max="60"
                                value={formData.totalSeats}
                                onChange={e => setFormData({ ...formData, totalSeats: parseInt(e.target.value) })}
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label className="input-label">Bus Type</label>
                        <select
                            className="input-field"
                            value={formData.busType}
                            onChange={e => setFormData({ ...formData, busType: e.target.value })}
                        >
                            <option value="AC Sleeper">AC Sleeper</option>
                            <option value="Non-AC Sleeper">Non-AC Sleeper</option>
                            <option value="AC Seater">AC Seater</option>
                            <option value="Non-AC Seater">Non-AC Seater</option>
                        </select>
                    </div>

                    {isEditMode && (
                        <div style={{ marginBottom: '15px', padding: '10px', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '8px', border: '1px solid var(--warning-color)', color: 'var(--warning-color)', fontSize: '0.9rem' }}>
                            Warning: Changing layout or seat count will reset all bookings for this bus.
                        </div>
                    )}

                    <div style={{ marginTop: '20px', display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn btn-primary">{isEditMode ? 'Update Bus' : 'Add Bus'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddBusModal;
