import React, { createContext, useState, useEffect, useContext } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { translations } from '../utils/translations';
import { Cookies } from '../utils/cookieUtils';

const AppContext = createContext();

export const useAppContext = () => useContext(AppContext);

const getInitialUser = () => {
    const saved = Cookies.get('user');
    return saved ? JSON.parse(saved) : null;
};

const getInitialLanguage = () => {
    return localStorage.getItem('language') || 'en';
};

const getInitialTheme = () => {
    return localStorage.getItem('theme') || '#6366f1';
};

const getInitialBookings = () => {
    const saved = localStorage.getItem('bookings');
    return saved ? JSON.parse(saved) : [];
};

const getInitialSeatDesign = () => {
    return localStorage.getItem('seatDesign') || 'modern';
};

const getInitialBuses = () => {
    return [];
};

const generateSeats = (total, layout) => {
    const seats = [];
    // Default to 2+2 if layout not provided or invalid
    const validLayouts = ['2+2', '2+1', '1+2', '1+1'];
    const effectiveLayout = validLayouts.includes(layout) ? layout : '2+2';

    const rows = Math.ceil(total / (effectiveLayout === '2+2' ? 4 : effectiveLayout === '2+1' ? 3 : effectiveLayout === '1+2' ? 3 : 2));
    let seatCount = 0;

    const cols = effectiveLayout === '2+2' ? ['A', 'B', 'C', 'D'] :
        effectiveLayout === '2+1' ? ['A', 'B', 'C'] :
            effectiveLayout === '1+2' ? ['A', 'B', 'C'] : ['A', 'B'];

    for (let i = 1; i <= rows; i++) {
        cols.forEach(col => {
            if (seatCount < total) {
                seatCount++;
                seats.push({
                    id: `${seatCount}`,
                    row: i,
                    col: col,
                    status: 'available',
                    customer: null
                });
            }
        });
    }
    return seats;
};

export const AppProvider = ({ children }) => {
    const [buses, setBuses] = useState([]);
    const [bookings, setBookings] = useState(getInitialBookings);
    const [user, setUser] = useState(getInitialUser);
    const [language, setLanguage] = useState(getInitialLanguage);
    const [theme, setTheme] = useState(getInitialTheme);
    const [seatDesign, setSeatDesign] = useState(getInitialSeatDesign);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);

    // Helper for authenticated requests
    const authFetch = async (url, options = {}) => {
        if (!user || !user.token) {
            throw new Error("No user token available");
        }

        const defaultHeaders = {
            'Authorization': `Bearer ${user.token}`,
            'registerId': user.registerId ? user.registerId.toString() : ''
        };

        const headers = { ...defaultHeaders, ...options.headers };

        const response = await fetch(url, {
            ...options,
            headers
        });

        return response;
    };

    // Fetch Buses from API when user is logged in
    const fetchBuses = async () => {
        if (!user || !user.registerId) return;
        try {
            const today = new Date().toISOString().split('T')[0];
            const response = await authFetch(`http://13.235.34.96:8080/bookticket/api/bus/my-buses?date=${today}`);

            console.log(response);
            const resData = await response.json();
            console.log(resData);

            if (resData.status) {
                // Enrich bus data with generated seats for UI
                const enrichedBuses = resData.data.map(bus => ({
                    ...bus,
                    seats: generateSeats(bus.totalSeats, bus.layout)
                }));
                setBuses(enrichedBuses);
            }
        } catch (error) {
            console.error("Failed to fetch buses", error);
        }
    };

    useEffect(() => {
        if (user) {
            fetchBuses();
        } else {
            setBuses([]);
        }
    }, [user]);

    /*
    useEffect(() => {
        localStorage.setItem('bookings', JSON.stringify(bookings));
    }, [bookings]);
    */

    useEffect(() => {
        localStorage.setItem('seatDesign', seatDesign);
    }, [seatDesign]);

    useEffect(() => {
        if (user) {
            Cookies.set('user', JSON.stringify(user), { expires: 7 });
        } else {
            Cookies.remove('user');
        }
    }, [user]);

    useEffect(() => {
        localStorage.setItem('language', language);
    }, [language]);

    useEffect(() => {
        localStorage.setItem('theme', theme);
        document.documentElement.style.setProperty('--primary-color', theme);
    }, [theme]);

    const t = (key) => {
        return translations[language]?.[key] || key;
    };

    const login = async (username, password) => {
        try {
            const response = await fetch('http://13.235.34.96:8080/bookticket/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            if (!response.ok) {
                const errText = await response.text();
                alert('Server Error: ' + errText);
                return { success: false, message: 'Server Error' };
            }

            const resData = await response.json();

            if (resData.status) {
                setUser(resData.data);
                return { success: true };
            } else {
                alert(resData.message || 'Login failed');
                return { success: false, message: resData.message };
            }
        } catch (error) {
            console.error('Login error:', error);
            alert('Cannot connect to server. Ensure Backend is running.');
            return { success: false, message: 'Network error' };
        }
    };

    const signup = async (username, password, name, phoneNumber) => {
        try {
            const response = await fetch('http://13.235.34.96:8080/bookticket/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, name, phoneNumber })
            });

            if (!response.ok) {
                const errText = await response.text();
                alert('Server Error: ' + errText);
                return { success: false, message: 'Server Error' };
            }

            const resData = await response.json();

            if (resData.status) {
                setUser(resData.data);
                return { success: true };
            } else {
                alert(resData.message || 'Signup failed');
                return { success: false, message: resData.message };
            }
        } catch (error) {
            console.error('Signup error:', error);
            alert('Cannot connect to server. Ensure Backend is running.');
            return { success: false, message: 'Network error' };
        }
    };

    const updateUser = (updatedData) => {
        setUser({ ...user, ...updatedData });
    };

    const logout = () => {
        setUser(null);
    };

    const fetchBookings = async (busId, date) => {
        if (!user || !user.registerId) return;
        try {
            const response = await authFetch(`http://13.235.34.96:8080/bookticket/api/bookings/bus/${busId}?date=${date}`);
            const resData = await response.json();
            if (resData.status) {
                setBookings(resData.data);
            }
        } catch (error) {
            console.error("Failed to fetch bookings", error);
        }
    };

    const addBus = async (busData) => {
        if (!user || !user.registerId) return;
        try {
            const response = await authFetch('http://13.235.34.96:8080/bookticket/api/bus/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(busData)
            });
            const resData = await response.json();
            if (resData.status) {
                fetchBuses();
            } else {
                alert(resData.message);
            }
        } catch (error) {
            console.error("Add bus failed", error);
        }
    };

    const updateBus = async (busId, updatedData) => {
        if (!user || !user.registerId) return;
        try {
            const response = await authFetch(`http://13.235.34.96:8080/bookticket/api/bus/update/${busId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedData)
            });
            const resData = await response.json();
            if (resData.status) {
                fetchBuses();
            } else {
                alert(resData.message);
            }
        } catch (error) {
            console.error("Update bus failed", error);
        }
    };

    const bookBulkSeats = async (busId, seatIds, customer, date) => {
        if (!user || !user.registerId) return;
        const bulkData = {
            busId,
            seatIds: seatIds,
            travelDate: date,
            customerName: customer.name,
            customerPhone: customer.phone,
            customerGender: customer.gender
        };
        try {
            const response = await authFetch('http://13.235.34.96:8080/bookticket/api/bookings/book-bulk', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bulkData)
            });

            const text = await response.text();
            let resData;
            try {
                resData = JSON.parse(text);
            } catch (e) {
                console.error("Server Error (Non-JSON response):", text);
                alert("Server Error: Unable to process booking. Please try again or contact support.");
                return { success: false };
            }

            if (resData.status) {
                // Refresh bookings
                await fetchBookings(busId, date);
                return { success: true };
            } else {
                alert(resData.message || "Booking failed.");
                return { success: false };
            }
        } catch (error) {
            console.error("Bulk booking failed", error);
            alert("Network Error: Failed to connect to server.");
            return { success: false };
        }
    };

    const bookSeat = async (busId, seatId, customer, date) => {
        if (!user || !user.registerId) return;
        const bookingData = {
            busId,
            seatId,
            travelDate: date,
            customerName: customer.name,
            customerPhone: customer.phone,
            customerGender: customer.gender
        };

        try {
            const response = await authFetch('http://13.235.34.96:8080/bookticket/api/bookings/book', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bookingData)
            });
            const resData = await response.json();
            if (resData.status) {
                // Refresh bookings
                fetchBookings(busId, date);
                return { success: true };
            } else {
                alert(resData.message);
                return { success: false, message: resData.message };
            }
        } catch (error) {
            console.error("Booking failed", error);
            return { success: false, message: "Network error" };
        }
    };

    const cancelBooking = async (busId, seatId, date) => {
        if (!user || !user.registerId) return;
        try {
            const response = await authFetch(`http://13.235.34.96:8080/bookticket/api/bookings/cancel?busId=${busId}&seatId=${seatId}&date=${date}`, {
                method: 'DELETE'
            });
            const resData = await response.json();
            if (resData.status) {
                fetchBookings(busId, date);
            } else {
                alert(resData.message);
            }
        } catch (error) {
            console.error("Cancellation failed", error);
        }
    };

    const getBusSeats = (busId, date) => {
        const bus = buses.find(b => b.id === busId);
        if (!bus) return [];

        // Get base seats
        const seats = bus.seats.map(seat => ({ ...seat, status: 'available', customer: null }));

        // Apply bookings (bookings state now contains fetched bookings from API)
        return seats.map(seat => {
            const booking = bookings.find(b =>
                String(b.busId) === String(busId) &&
                b.seatId === String(seat.id) &&
                b.travelDate === date
            );

            if (booking) {
                return {
                    ...seat,
                    status: 'booked',
                    customer: {
                        name: booking.customerName,
                        phone: booking.customerPhone,
                        gender: booking.customerGender
                    }
                };
            }
            return seat;
        });
    };

    const deleteBus = async (busId) => {
        if (!user || !user.registerId) return;
        try {
            const response = await authFetch(`http://13.235.34.96:8080/bookticket/api/bus/delete/${busId}`, {
                method: 'DELETE'
            });
            const resData = await response.json();
            if (resData.status) {
                fetchBuses();
            } else {
                alert(resData.message);
            }
        } catch (error) {
            console.error("Delete bus failed", error);
        }
    };

    const resetBookings = () => {
        setBookings([]);
    };

    const resetBusBookings = async (busId, date) => {
        if (!user || !user.registerId) return;
        try {
            let url = `http://13.235.34.96:8080/bookticket/api/bookings/reset/${busId}`;
            if (date) {
                url += `?date=${date}`;
            }
            const response = await authFetch(url, {
                method: 'DELETE'
            });
            const resData = await response.json();
            if (resData.status) {
                if (date) {
                    fetchBookings(busId, date);
                } else {
                    setBookings([]);
                }
            } else {
                alert(resData.message);
            }
        } catch (error) {
            console.error("Reset bookings failed", error);
        }
    };

    return (
        <AppContext.Provider value={{
            buses, addBus, updateBus, bookSeat, cancelBooking, deleteBus,
            user, login, signup, logout, updateUser,
            language, setLanguage, t,
            theme, setTheme,
            seatDesign, setSeatDesign,
            isSettingsOpen, setIsSettingsOpen,
            getBusSeats,
            resetBookings,
            resetBusBookings,
            bookings,
            fetchBookings,
            authFetch,
            bookBulkSeats
        }}>
            {children}
        </AppContext.Provider>
    );
};
