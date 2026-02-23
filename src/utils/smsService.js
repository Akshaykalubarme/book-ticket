export const sendBookingSMS = (bookingDetails) => {
    const { phone, seatId, busName, date, passengerName } = bookingDetails;
    const message = `Booking Confirmed! Ticket for ${passengerName} on ${busName}. Seat: ${seatId}, Date: ${date}. Thank you for booking with us!`;

    console.log(`[SMS Service] Sending SMS to ${phone} : ${message}`);

    // In a real application, you would make an API call here to your backend.
    // Example:
    // await fetch('/api/send-sms', { method: 'POST', body: JSON.stringify({ phone, message }) });

    // To open the default SMS app (optional, behaves differently on devices):
    // window.open(`sms:${phone}?body=${encodeURIComponent(message)}`, '_self');

    return { success: true, message };
};
