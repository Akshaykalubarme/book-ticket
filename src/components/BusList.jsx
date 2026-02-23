import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Plus, Search, MapPin, ArrowRight, Trash2, Edit } from 'lucide-react';
import { Link } from 'react-router-dom';
import AddBusModal from './AddBusModal';
import ConfirmationModal from './ConfirmationModal';
import { formatTime } from '../utils/timeUtils';

const BusList = () => {
    const { buses, addBus, deleteBus, updateBus, t } = useAppContext();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBus, setEditingBus] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Delete confirmation state
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [busToDelete, setBusToDelete] = useState(null);

    const filteredBuses = buses.filter(bus =>
        bus.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bus.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bus.destination.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleDeleteClick = (e, bus) => {
        e.preventDefault();
        setBusToDelete(bus);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (busToDelete) {
            deleteBus(busToDelete.id);
            setIsDeleteModalOpen(false);
            setBusToDelete(null);
        }
    };

    return (
        <div>
            <div className="flex-between header-mobile-row" style={{ marginBottom: '20px', alignItems: 'flex-start' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', marginBottom: '5px', lineHeight: '1.2' }}>{t('availableBuses')}</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>{t('manageFleet')}</p>
                </div>
                <button className="btn btn-primary" style={{ whiteSpace: 'nowrap' }} onClick={() => {
                    setEditingBus(null);
                    setIsModalOpen(true);
                }}>
                    <Plus size={20} />
                    {t('addBus')}
                </button>
            </div>

            <div className="input-group" style={{ maxWidth: '400px', position: 'relative' }}>
                <Search size={20} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-secondary)' }} />
                <input
                    className="input-field"
                    style={{ paddingLeft: '40px' }}
                    placeholder={t('searchPlaceholder')}
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="grid-responsive">
                {filteredBuses.map(bus => (
                    <Link to={`/bus/${bus.id}`} key={bus.id} className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
                        <div className="flex-between" style={{ marginBottom: '15px' }}>
                            <h3 style={{ fontSize: '1.2rem' }}>{bus.name}</h3>
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                <span className="badge badge-success">{bus.layout}</span>
                                <button
                                    className="btn"
                                    style={{ padding: '8px', color: 'var(--primary-color)', background: 'var(--surface-hover)' }}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setEditingBus(bus);
                                        setIsModalOpen(true);
                                    }}
                                    title={t('editBus')}
                                >
                                    <Edit size={16} />
                                </button>
                                <button
                                    className="btn"
                                    style={{ padding: '8px', color: 'var(--danger-color)', background: 'rgba(239, 68, 68, 0.1)' }}
                                    onClick={(e) => handleDeleteClick(e, bus)}
                                    title={t('deleteBus')}
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '15px', color: 'var(--text-secondary)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                    <MapPin size={16} />
                                    {bus.source}
                                </div>
                                <ArrowRight size={16} />
                                <div>{bus.destination}</div>
                            </div>
                            {bus.startTime && bus.reachTime && (
                                <div style={{ fontSize: '0.9rem', opacity: 0.8, marginLeft: '2px' }}>
                                    {formatTime(bus.startTime)} - {formatTime(bus.reachTime)}
                                </div>
                            )}
                        </div>

                        <div className="flex-between" style={{ marginTop: 'auto', paddingTop: '15px', borderTop: '1px solid var(--glass-border)' }}>
                            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                • {bus.totalSeats - (bus.bookedSeatsCount || 0)} {t('seatsAvailable')} • {bus.bookedSeatsCount || 0} {t('booked')}
                            </span>
                            <span style={{ color: 'var(--primary-color)', fontWeight: '600', fontSize: '0.9rem' }}>
                                {t('viewSeats')} &rarr;
                            </span>
                        </div>
                    </Link>
                ))}
            </div>

            {isModalOpen && (
                <AddBusModal
                    onClose={() => {
                        setIsModalOpen(false);
                        setEditingBus(null);
                    }}
                    onAdd={(data) => {
                        if (editingBus) {
                            updateBus(editingBus.id, data);
                        } else {
                            addBus(data);
                        }
                    }}
                    initialData={editingBus}
                />
            )}

            <ConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title={t('deleteBus')}
                message={t('deleteConfirm')}
                confirmLabel={t('deleteBus')}
            />
        </div>
    );
};

export default BusList;
