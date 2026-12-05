// A successful Cal.com submission is not necessarily an organizer-confirmed meeting.
// Count once per embed instance, including providers that emit both event versions.
// Never forward the payload, which can contain attendee details.
const ORIGINS = new Set(["https://cal.com", "https://app.cal.com"]);
export const isBookingOrigin = origin => ORIGINS.has(origin);
const SUCCESS = new Set(["bookingSuccessful", "bookingSuccessfulV2"]);
export function bookingSuccessListener(getFrame, report) {
  let counted = false;
  return (event) => {
    const frame = getFrame();
    if (counted || !frame || event.source !== frame || !isBookingOrigin(event.origin)) return;
    const message = event.data;
    if (message?.originator !== "CAL" || !SUCCESS.has(message.type)) return;
    counted = true;
    report();
  };
}
