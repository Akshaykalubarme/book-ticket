import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { ArrowLeft, Search, RotateCcw } from 'lucide-react';
import { FaMale, FaFemale } from 'react-icons/fa';
import BookingModal from './BookingModal';
import ConfirmationModal from './ConfirmationModal';

import AlertModal from './AlertModal';
import { formatTime } from '../utils/timeUtils';

const BusDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { buses, bookSeat, cancelBooking, getBusSeats, seatDesign, t, resetBusBookings, fetchBookings, bookBulkSeats } = useAppContext();
    const bus = buses.find(b => String(b.id) === id);

    const [selectedSeats, setSelectedSeats] = useState([]);
    const [editingSeat, setEditingSeat] = useState(null);
    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [isResetModalOpen, setIsResetModalOpen] = useState(false);
    const [alertInfo, setAlertInfo] = useState({ isOpen: false, title: '', message: '' });

    React.useEffect(() => {
        if (bus) {
            fetchBookings(bus.id, selectedDate);
            setSelectedSeats([]);
            setEditingSeat(null);
        }
    }, [bus, selectedDate]);

    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

    const handleMouseDown = (e) => {
        setIsDragging(true);
        setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    };

    const handleMouseMove = (e) => {
        if (isDragging) {
            setPosition({
                x: e.clientX - dragStart.x,
                y: e.clientY - dragStart.y
            });
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleTouchStart = (e) => {
        setIsDragging(true);
        const touch = e.touches[0];
        setDragStart({ x: touch.clientX - position.x, y: touch.clientY - position.y });
    };

    const handleTouchMove = (e) => {
        if (isDragging) {
            const touch = e.touches[0];
            setPosition({
                x: touch.clientX - dragStart.x,
                y: touch.clientY - dragStart.y
            });
        }
    };

    const handleTouchEnd = () => {
        setIsDragging(false);
    };

    React.useEffect(() => {
        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
            window.addEventListener('touchmove', handleTouchMove);
            window.addEventListener('touchend', handleTouchEnd);
        } else {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('touchmove', handleTouchMove);
            window.removeEventListener('touchend', handleTouchEnd);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('touchmove', handleTouchMove);
            window.removeEventListener('touchend', handleTouchEnd);
        };
    }, [isDragging]);

    if (!bus) return <div style={{ padding: '20px' }}>{t('busNotFound')}</div>;

    const currentSeats = useMemo(() => {
        return getBusSeats(bus.id, selectedDate);
    }, [bus.id, selectedDate, getBusSeats]);

    const rows = useMemo(() => {
        const rowsMap = {};
        currentSeats.forEach(seat => {
            if (!rowsMap[seat.row]) rowsMap[seat.row] = [];
            rowsMap[seat.row].push(seat);
        });
        return Object.values(rowsMap);
    }, [currentSeats]);

    const { availableCount, bookedCount } = useMemo(() => {
        const booked = currentSeats.filter(s => s.status === 'booked').length;
        return {
            bookedCount: booked,
            availableCount: currentSeats.length - booked
        };
    }, [currentSeats]);

    const handleSeatClick = (seat) => {
        if (seat.status === 'booked') {
            // Edit existing booking
            setEditingSeat(seat);
        } else {
            // Toggle selection for bulk booking
            setSelectedSeats(prev => {
                const exists = prev.find(s => s.id === seat.id);
                if (exists) {
                    return prev.filter(s => s.id !== seat.id);
                } else {
                    return [...prev, seat];
                }
            });
        }
    };

    const handleBooking = async (seatIds, customerData) => {
        // If seatIds is a string (comma separated) or array, handle accordingly.
        // BookingModal returns whatever we passed as seatId.

        let result;
        if (editingSeat) {
            // Single Edit
            result = await bookSeat(bus.id, editingSeat.id, customerData, selectedDate);
            if (result && result.success) {
                setAlertInfo({ isOpen: true, title: 'Updated!', message: 'Booking updated.' });
                setEditingSeat(null);
            }
        } else {
            // Bulk Book
            // seatIds might be "A1, A2" string or array.
            // If it came from BookingModal, it passed back what we gave it.
            // We gave it a string via `seatId` prop usually.

            const idsList = Array.isArray(seatIds) ? seatIds : String(seatIds).split(',').map(s => s.trim());
            result = await bookBulkSeats(bus.id, idsList, customerData, selectedDate);

            if (result && result.success) {
                // IMMEDIATE UI UPDATE
                setIsBookingModalOpen(false);
                setSelectedSeats([]);

                setAlertInfo({ isOpen: true, title: 'Confirmed!', message: `${idsList.length} seats booked successfully.` });
            }
        }
    };

    const handleCancelBooking = (seatId) => {
        cancelBooking(bus.id, seatId, selectedDate);
        setEditingSeat(null); // Close modal after cancel
    };

    const handleResetBus = () => {
        resetBusBookings(bus.id, selectedDate);
        setIsResetModalOpen(false);
        setSelectedSeats([]);
    };

    const isMatch = (seat) => {
        if (!searchQuery || !seat.customer) return false;
        const query = searchQuery.toLowerCase();
        return seat.customer.name.toLowerCase().includes(query) ||
            seat.customer.phone.includes(query);
    };

    const renderSeat = (seat) => {
        const match = isMatch(seat);
        const isSelected = selectedSeats.find(s => s.id === seat.id);

        let style = {};
        if (match) style = { border: '2px solid var(--warning-color)', transform: 'scale(1.1)' };
        if (isSelected) style = { ...style, border: '3px solid var(--primary-color)', transform: 'scale(1.1)' };

        return (
            <div
                key={seat.id}
                className={`seat ${seat.status} seat-design-${seatDesign} ${isSelected ? 'selected' : ''}`}
                onClick={() => handleSeatClick(seat)}
                style={style}
                title={seat.customer ? `${seat.customer.name} (${seat.customer.phone})` : `Seat ${seat.id}`}
            >
                {seat.status === 'booked' && seat.customer ? (
                    seat.customer.gender === 'F' ?
                        <FaFemale color="white" size={20} /> :
                        <FaMale color="white" size={20} />
                ) : (
                    seat.id
                )}
            </div>
        );
    };

    const renderRow = (rowSeats, layout) => {
        const sortedSeats = [...rowSeats].sort((a, b) => a.col.localeCompare(b.col));
        let leftSide = [], rightSide = [];

        if (layout === '2+2') {
            leftSide = sortedSeats.filter(s => ['A', 'B'].includes(s.col));
            rightSide = sortedSeats.filter(s => ['C', 'D'].includes(s.col));
        } else if (layout === '2+1') {
            leftSide = sortedSeats.filter(s => ['A', 'B'].includes(s.col));
            rightSide = sortedSeats.filter(s => ['C'].includes(s.col));
        } else if (layout === '1+2') {
            leftSide = sortedSeats.filter(s => ['A'].includes(s.col));
            rightSide = sortedSeats.filter(s => ['B', 'C'].includes(s.col));
        } else {
            leftSide = sortedSeats.filter(s => ['A'].includes(s.col));
            rightSide = sortedSeats.filter(s => ['B'].includes(s.col));
        }

        return (
            <div className="seat-row" key={rowSeats[0].row}>
                <div className="seat-group">{leftSide.map(renderSeat)}</div>
                <div className="seat-group">{rightSide.map(renderSeat)}</div>
            </div>
        );
    };

    return (
        <div>
            <div className="header-mobile-row" style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px', marginTop: '-25px', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <button onClick={() => navigate('/')} className="btn btn-secondary" style={{ padding: '8px', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ArrowLeft size={20} />
                    </button>
                    <h1 style={{ fontSize: '1.5rem', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{bus.name}</h1>
                </div>

                <button
                    className="btn"
                    style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)' }}
                    onClick={() => setIsResetModalOpen(true)}
                    title={t('resetBus')}
                >
                    <RotateCcw size={18} />
                    <span className="hide-mobile">{t('resetBus')}</span>
                </button>
            </div>

            <div className="flex-between" style={{ marginBottom: '20px', alignItems: 'flex-start' }}>
                <div>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        {bus.source} &rarr; {bus.destination} • {bus.layout} {t('layout')}
                    </p>
                    {bus.startTime && bus.reachTime && (
                        <p style={{ color: 'var(--primary-color)', marginTop: '5px', fontWeight: '600' }}>
                            {formatTime(bus.startTime)} - {formatTime(bus.reachTime)}
                        </p>
                    )}
                    <div style={{ marginTop: '15px' }}>
                        <input
                            type="date"
                            className="input-field"
                            style={{ maxWidth: '200px' }}
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                        />
                    </div>
                </div>

                <div className="input-group" style={{ width: '300px', position: 'relative' }}>
                    <Search size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-secondary)' }} />
                    <input
                        className="input-field"
                        style={{ paddingLeft: '40px' }}
                        placeholder={t('findPassenger')}
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            <div className="seat-map-container" style={{ paddingBottom: '80px' }}>
                <div className="legend">
                    <div className="legend-item">
                        <div className="legend-box" style={{ border: '2px solid var(--glass-border)' }}></div>
                        <span>{t('available')} ({availableCount})</span>
                    </div>
                    <div className="legend-item">
                        <div className="legend-box" style={{ background: 'var(--booked-color)' }}></div>
                        <span>{t('booked')} ({bookedCount})</span>
                    </div>
                    <div className="legend-item">
                        <div className="legend-box" style={{ border: '2px solid var(--warning-color)' }}></div>
                        <span>{t('searchMatch')}</span>
                    </div>
                </div>

                <div className="bus-layout">
                    <div className="driver-area" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{
                            width: '40px', height: '60px', border: '2px solid var(--text-secondary)',
                            borderLeft: 'none', borderRadius: '0 8px 8px 0', display: 'flex',
                            alignItems: 'center', justifyContent: 'center', opacity: 0.5,
                            fontSize: '0.8rem', writingMode: 'vertical-rl', transform: 'rotate(180deg)'
                        }}>
                            {t('door')}
                        </div>
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.6 }}>
                            <circle cx="12" cy="12" r="10" />
                            <circle cx="12" cy="12" r="3" />
                            <path d="M12 2v10" />
                            <path d="M12 12 4.93 19.07" />
                            <path d="M12 12 19.07 19.07" />
                        </svg>
                    </div>

                    {rows.map(row => renderRow(row, bus.layout))}
                </div>
            </div>

            {selectedSeats.length > 0 && (
                <div
                    className="floating-action-bar"
                    style={{ transform: `translate(calc(-50% + ${position.x}px), ${position.y}px)`, cursor: isDragging ? 'grabbing' : 'grab', touchAction: 'none' }}
                    onMouseDown={handleMouseDown}
                    onTouchStart={handleTouchStart}
                >
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', pointerEvents: 'none' }}>
                        <span style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--primary-color)', lineHeight: 1 }}>{selectedSeats.length}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '600' }}>SEATS</span>
                    </div>

                    <div style={{ width: '1px', height: '30px', background: 'var(--glass-border)' }}></div>

                    <button
                        className="btn btn-primary"
                        onClick={() => setIsBookingModalOpen(true)}
                        style={{ boxShadow: '0 4px 15px rgba(99, 102, 241, 0.4)' }}
                    >
                        {t('proceedBtn')} <span style={{ opacity: 0.8 }}>&rarr;</span>
                    </button>

                    <button
                        onClick={() => setSelectedSeats([])}
                        style={{
                            background: 'transparent', border: 'none', color: 'var(--text-secondary)',
                            cursor: 'pointer', padding: '8px', display: 'flex', alignItems: 'center',
                            transition: 'color 0.2s', fontSize: '1.5rem', marginLeft: 'auto'
                        }}
                        title="Clear Selection"
                    >
                        &times;
                    </button>
                </div>
            )}

            {/* Modal for Single Editing */}
            {editingSeat && (
                <BookingModal
                    seatId={editingSeat.id}
                    onClose={() => setEditingSeat(null)}
                    onConfirm={handleBooking}
                    initialData={editingSeat.customer}
                    onCancelBooking={handleCancelBooking}
                />
            )}

            {/* Modal for Bulk Booking */}
            {isBookingModalOpen && (
                <BookingModal
                    seatId={selectedSeats.map(s => s.id).join(', ')}
                    onClose={() => setIsBookingModalOpen(false)}
                    onConfirm={handleBooking}
                    initialData={null}
                />
            )}

            <ConfirmationModal
                isOpen={isResetModalOpen}
                onClose={() => setIsResetModalOpen(false)}
                onConfirm={handleResetBus}
                title={t('resetBus')}
                message={t('resetBusConfirm')}
                confirmLabel={t('resetBus')}
            />

            <AlertModal
                isOpen={alertInfo.isOpen}
                onClose={() => setAlertInfo({ ...alertInfo, isOpen: false })}
                title={alertInfo.title}
                message={alertInfo.message}
            />
        </div>
    );
};

export default BusDetails;
