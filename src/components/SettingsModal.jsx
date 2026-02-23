import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { X, Globe, Palette, User, LogOut, Armchair, ChevronDown, ChevronRight, FileText, Trash2, AlertTriangle, LogIn } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import ConfirmationModal from './ConfirmationModal';
import AuthForm from './AuthForm';

const SettingsModal = ({ onClose }) => {
    const { user, updateUser, logout, language, setLanguage, theme, setTheme, t, seatDesign, setSeatDesign, resetBookings, bookings, buses, authFetch } = useAppContext();
    const navigate = useNavigate();
    const [expandedSection, setExpandedSection] = useState(null);
    const [isResetModalOpen, setIsResetModalOpen] = useState(false);
    const [isSmsEnabled, setIsSmsEnabled] = React.useState(false);

    React.useEffect(() => {
        const fetchSmsSetting = async () => {
            if (!user) return;
            try {
                const response = await authFetch('http://13.235.34.96:8080/bookticket/api/user/profile');
                const resData = await response.json();
                if (resData.status && resData.data) {
                    setIsSmsEnabled(resData.data.smsEnabled);
                }
            } catch (error) {
                console.error("Failed to fetch SMS setting", error);
            }
        };
        fetchSmsSetting();
    }, [authFetch, user]);

    const toggleSmsSetting = async () => {
        const newValue = !isSmsEnabled;
        setIsSmsEnabled(newValue);
        try {
            const response = await authFetch(`http://13.235.34.96:8080/bookticket/api/user/sms-settings`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ enabled: newValue })
            });
            const resData = await response.json();
            if (!resData.status) {
                setIsSmsEnabled(!newValue);
                console.error("Update failed", resData.message);
            }
        } catch (error) {
            console.error("Failed to update SMS setting", error);
            setIsSmsEnabled(!newValue);
        }
    };

    const toggleSection = (section) => {
        setExpandedSection(expandedSection === section ? null : section);
    };

    const themes = [
        { name: 'Indigo', value: '#6366f1' },
        { name: 'Emerald', value: '#10b981' },
        { name: 'Rose', value: '#f43f5e' },
        { name: 'Amber', value: '#f59e0b' },
        { name: 'Sky', value: '#0ea5e9' },
        { name: 'Violet', value: '#8b5cf6' },
    ];

    const generateReport = () => {
        const doc = new jsPDF();

        doc.setFontSize(18);
        doc.text(t('appTitle') + ' - ' + t('reports'), 14, 22);
        doc.setFontSize(11);
        doc.text(`Generated on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 14, 30);

        const tableData = bookings.map(booking => {
            const bus = buses.find(b => b.id === booking.busId);
            return [
                booking.date,
                bus ? bus.name : 'Unknown Bus',
                booking.seatId,
                booking.customer ? booking.customer.name : 'N/A',
                booking.customer ? booking.customer.phone : 'N/A'
            ];
        });

        autoTable(doc, {
            head: [[t('date'), t('busName'), 'Seat', t('passengerName'), t('phoneNumber')]],
            body: tableData,
            startY: 40,
        });

        doc.save('bookings-report.pdf');
    };

    const handleResetBookings = () => {
        resetBookings();
        setIsResetModalOpen(false);
        onClose(); // Optional: close settings after reset
    };

    const SectionHeader = ({ icon: Icon, title, section }) => (
        <div
            onClick={() => toggleSection(section)}
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '15px',
                background: 'var(--surface-hover)',
                borderRadius: '8px',
                cursor: 'pointer',
                marginBottom: expandedSection === section ? '15px' : '10px'
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '600' }}>
                <Icon size={20} /> {title}
            </div>
            {expandedSection === section ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
        </div>
    );

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2>{t('settings')}</h2>
                    <button onClick={onClose} style={{ background: 'transparent', padding: '5px' }}><X size={24} /></button>
                </div>

                {!user && (
                    <div style={{ marginBottom: '10px' }}>
                        <SectionHeader icon={LogIn} title={`${t('login')} / ${t('signup')}`} section="auth" />
                        {expandedSection === 'auth' && (
                            <div style={{ padding: '0 10px 15px 10px', animation: 'fadeIn 0.2s' }}>
                                <AuthForm showTitle={false} />
                            </div>
                        )}
                    </div>
                )}

                {user && (
                    <div style={{ marginBottom: '10px' }}>
                        <SectionHeader icon={User} title={t('profile')} section="profile" />
                        {expandedSection === 'profile' && (
                            <div style={{ padding: '0 10px 15px 10px', animation: 'fadeIn 0.2s' }}>
                                <div className="input-group">
                                    <label className="input-label">{t('name')}</label>
                                    <input
                                        className="input-field"
                                        value={user.name}
                                        onChange={(e) => updateUser({ name: e.target.value })}
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">{t('username')}</label>
                                    <input
                                        className="input-field"
                                        value={user.username}
                                        disabled
                                        style={{ opacity: 0.7, cursor: 'not-allowed' }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                )}

                <div style={{ marginBottom: '10px' }}>
                    <SectionHeader icon={Globe} title={t('language')} section="language" />
                    {expandedSection === 'language' && (
                        <div className="grid-responsive" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', padding: '0 10px 15px 10px', animation: 'fadeIn 0.2s' }}>
                            <button
                                className={`btn ${language === 'en' ? 'btn-primary' : 'btn-secondary'}`}
                                onClick={() => setLanguage('en')}
                            >
                                English
                            </button>
                            <button
                                className={`btn ${language === 'mr' ? 'btn-primary' : 'btn-secondary'}`}
                                onClick={() => setLanguage('mr')}
                            >
                                मराठी
                            </button>
                            <button
                                className={`btn ${language === 'hi' ? 'btn-primary' : 'btn-secondary'}`}
                                onClick={() => setLanguage('hi')}
                            >
                                हिंदी
                            </button>
                        </div>
                    )}
                </div>

                <div style={{ marginBottom: '10px' }}>
                    <SectionHeader icon={Palette} title={t('theme')} section="theme" />
                    {expandedSection === 'theme' && (
                        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', padding: '0 10px 15px 10px', animation: 'fadeIn 0.2s' }}>
                            {themes.map(t => (
                                <button
                                    key={t.value}
                                    onClick={() => setTheme(t.value)}
                                    title={t.name}
                                    style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '50%',
                                        backgroundColor: t.value,
                                        border: theme === t.value ? '3px solid white' : 'none',
                                        boxShadow: theme === t.value ? '0 0 0 2px var(--text-primary)' : 'none',
                                        cursor: 'pointer'
                                    }}
                                />
                            ))}
                        </div>
                    )}
                </div>

                <div style={{ marginBottom: '10px' }}>
                    <SectionHeader icon={Armchair} title="Seat Design" section="seatDesign" />
                    {expandedSection === 'seatDesign' && (
                        <div className="grid-responsive" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', padding: '0 10px 15px 10px', animation: 'fadeIn 0.2s' }}>
                            {['classic', 'modern', 'outline', '3d', 'flat', 'rounded', 'top-view', 'armchair'].map(design => (
                                <button
                                    key={design}
                                    className={`btn ${seatDesign === design ? 'btn-primary' : 'btn-secondary'}`}
                                    onClick={() => setSeatDesign(design)}
                                    style={{ textTransform: 'capitalize', fontSize: '0.9rem', padding: '8px' }}
                                >
                                    {design.replace('-', ' ')}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div style={{ marginBottom: '10px' }}>
                    <SectionHeader icon={FileText} title={t('reports')} section="reports" />
                    {expandedSection === 'reports' && (
                        <div style={{ padding: '0 10px 15px 10px', animation: 'fadeIn 0.2s' }}>
                            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={generateReport}>
                                <FileText size={18} /> {t('downloadReport')}
                            </button>
                        </div>
                    )}
                </div>

                <div style={{ marginBottom: '10px' }}>
                    <SectionHeader icon={AlertTriangle} title="SMS Notifications" section="sms" />
                    {expandedSection === 'sms' && (
                        <div style={{ padding: '0 10px 15px 10px', animation: 'fadeIn 0.2s' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <span>Enable SMS Notifications</span>
                                <label className="switch" style={{ position: 'relative', display: 'inline-block', width: '50px', height: '24px' }}>
                                    <input
                                        type="checkbox"
                                        checked={isSmsEnabled}
                                        onChange={toggleSmsSetting}
                                        style={{ opacity: 0, width: 0, height: 0 }}
                                    />
                                    <span className="slider round" style={{
                                        position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0,
                                        backgroundColor: isSmsEnabled ? 'var(--primary-color)' : '#ccc',
                                        borderRadius: '34px', transition: '.4s'
                                    }}>
                                        <span style={{
                                            position: 'absolute', content: '""', height: '16px', width: '16px',
                                            left: isSmsEnabled ? '26px' : '4px', bottom: '4px',
                                            backgroundColor: 'white', borderRadius: '50%', transition: '.4s'
                                        }}></span>
                                    </span>
                                </label>
                            </div>
                        </div>
                    )}
                </div>

                <div style={{ marginTop: '20px', borderTop: '1px solid var(--glass-border)', paddingTop: '20px' }}>


                    {user && (
                        <button
                            className="btn"
                            style={{ width: '100%', justifyContent: 'center', background: 'var(--surface-hover)', color: 'var(--text-secondary)' }}
                            onClick={() => {
                                logout();
                                onClose();
                                navigate('/login');
                            }}
                        >
                            <LogOut size={18} /> {t('logout')}
                        </button>
                    )}
                </div>
            </div>

            <ConfirmationModal
                isOpen={isResetModalOpen}
                onClose={() => setIsResetModalOpen(false)}
                onConfirm={handleResetBookings}
                title={t('resetBookings')}
                message={t('resetConfirm')}
                confirmLabel={t('resetBookings')}
            />
        </div>
    );
};

export default SettingsModal;
