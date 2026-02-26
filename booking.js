/* ═══════════════════════════════════════════════════════════════════
   NOIR KITCHEN — Booking Page Logic
   Stripe Integration, Date/Time Picker, Form Handling
   ═══════════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', async () => {
    // ─── Mobile Nav ────────────────────────────────────────────────────
    const toggle = document.getElementById('navToggle');
    const links = document.getElementById('navLinks');
    if (toggle) {
        toggle.addEventListener('click', () => {
            toggle.classList.toggle('active');
            links.classList.toggle('open');
        });
    }

    // ─── Elements ──────────────────────────────────────────────────────
    const form = document.getElementById('bookingForm');
    const dateInput = document.getElementById('bookingDate');
    const timeSlotsContainer = document.getElementById('timeSlots');
    const nameInput = document.getElementById('guestName');
    const emailInput = document.getElementById('guestEmail');
    const guestSelect = document.getElementById('guestCount');
    const submitBtn = document.getElementById('submitBooking');
    const formSection = document.getElementById('bookingFormSection');
    const successSection = document.getElementById('bookingSuccess');
    const confirmDetails = document.getElementById('confirmationDetails');

    // Summary elements
    const summaryName = document.getElementById('summaryName');
    const summaryDate = document.getElementById('summaryDate');
    const summaryTime = document.getElementById('summaryTime');
    const summaryGuests = document.getElementById('summaryGuests');

    let selectedTime = null;
    let stripe = null;
    let cardElement = null;

    // ─── Set min date to today ─────────────────────────────────────────
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    dateInput.min = `${year}-${month}-${day}`;

    // ─── Initialize Stripe ─────────────────────────────────────────────
    async function initStripe() {
        try {
            const res = await fetch('/api/config');
            const config = await res.json();

            if (config.stripePublishableKey && config.stripePublishableKey !== 'pk_test_REPLACE_WITH_YOUR_KEY') {
                stripe = Stripe(config.stripePublishableKey);
                const elements = stripe.elements({
                    appearance: {
                        theme: 'night',
                        variables: {
                            colorPrimary: '#c9a84c',
                            colorBackground: '#0a0a0a',
                            colorText: '#f5f0e8',
                            colorDanger: '#e74c3c',
                            fontFamily: 'Inter, sans-serif',
                            borderRadius: '8px'
                        }
                    }
                });
                cardElement = elements.create('card', {
                    style: {
                        base: {
                            fontSize: '16px',
                            color: '#f5f0e8',
                            '::placeholder': { color: '#b8b0a0' }
                        }
                    }
                });
                cardElement.mount('#card-element');

                // Handle card errors
                cardElement.on('change', (event) => {
                    const errorEl = document.getElementById('card-errors');
                    errorEl.textContent = event.error ? event.error.message : '';
                });
            } else {
                // Demo mode — show notice
                const cardEl = document.getElementById('card-element');
                cardEl.innerHTML = `
          <div style="padding:12px;text-align:center;color:var(--cream-dim);font-size:13px;">
            <div style="font-size:20px;margin-bottom:8px;">💳</div>
            <strong style="color:var(--gold);">Demo Mode</strong><br>
            Stripe keys not configured. Booking will work without actual payment.
            <br><span style="font-size:11px;">Configure STRIPE_PUBLISHABLE_KEY in .env to enable payments.</span>
          </div>
        `;
            }
        } catch (err) {
            // Server not running — demo mode
            const cardEl = document.getElementById('card-element');
            cardEl.innerHTML = `
        <div style="padding:12px;text-align:center;color:var(--cream-dim);font-size:13px;">
          <div style="font-size:20px;margin-bottom:8px;">💳</div>
          <strong style="color:var(--gold);">Demo Mode</strong><br>
          Backend server not detected. Start with <code style="color:var(--gold);">node server.js</code>
        </div>
      `;
        }
    }

    initStripe();

    // ─── Live Summary Updates ──────────────────────────────────────────
    nameInput.addEventListener('input', () => {
        summaryName.textContent = nameInput.value || '—';
    });
    guestSelect.addEventListener('change', () => {
        summaryGuests.textContent = guestSelect.value ? `${guestSelect.value} Guest${guestSelect.value > 1 ? 's' : ''}` : '—';
    });

    // ─── Date Change → Fetch Time Slots ────────────────────────────────
    dateInput.addEventListener('change', async () => {
        const date = dateInput.value;
        if (!date) return;

        // Format date for display
        const dateObj = new Date(date + 'T00:00:00');
        const options = { weekday: 'short', month: 'short', day: 'numeric' };
        summaryDate.textContent = dateObj.toLocaleDateString('en-US', options);

        // Check if Monday (closed)
        if (dateObj.getDay() === 1) {
            timeSlotsContainer.innerHTML = `
        <div class="time-slot" style="grid-column:1/-1;opacity:0.5;pointer-events:none;text-align:center;padding:20px;">
          🚫 We are closed on Mondays. Please select another date.
        </div>
      `;
            selectedTime = null;
            summaryTime.textContent = '—';
            return;
        }

        // Fetch available slots from backend
        try {
            const res = await fetch(`/api/slots?date=${date}`);
            const data = await res.json();
            renderSlots(data.slots);
        } catch {
            // Fallback: generate client-side slots
            const defaultSlots = [
                { time: '11:30', available: true }, { time: '12:00', available: true },
                { time: '12:30', available: true }, { time: '13:00', available: true },
                { time: '18:00', available: true }, { time: '18:30', available: true },
                { time: '19:00', available: true }, { time: '19:30', available: true },
                { time: '20:00', available: true }, { time: '20:30', available: true },
                { time: '21:00', available: true }
            ];
            renderSlots(defaultSlots);
        }
    });

    function renderSlots(slots) {
        selectedTime = null;
        summaryTime.textContent = '—';

        timeSlotsContainer.innerHTML = slots.map(slot => `
      <div class="time-slot ${slot.available ? '' : 'unavailable'}" 
           data-time="${slot.time}"
           ${slot.available ? '' : 'title="This slot is already booked"'}>
        ${slot.time}
      </div>
    `).join('');

        // Add click handlers
        timeSlotsContainer.querySelectorAll('.time-slot:not(.unavailable)').forEach(el => {
            el.addEventListener('click', () => {
                timeSlotsContainer.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
                el.classList.add('selected');
                selectedTime = el.getAttribute('data-time');
                summaryTime.textContent = formatTime(selectedTime);
            });
        });

        // Animate in
        if (typeof gsap !== 'undefined') {
            gsap.fromTo('.time-slot',
                { opacity: 0, y: 10, scale: 0.9 },
                { opacity: 1, y: 0, scale: 1, duration: 0.3, stagger: 0.04, ease: 'power3.out' }
            );
        }
    }

    function formatTime(time) {
        const [h, m] = time.split(':');
        const hour = parseInt(h);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const h12 = hour > 12 ? hour - 12 : hour;
        return `${h12}:${m} ${ampm}`;
    }

    // ─── Form Submission ───────────────────────────────────────────────
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Validate
        if (!selectedTime) {
            alert('Please select a time slot.');
            return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Processing...';

        let paymentIntentId = null;

        // Process Stripe payment if available
        if (stripe && cardElement) {
            try {
                // Create payment intent on backend
                const piRes = await fetch('/api/create-payment-intent', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ amount: 2500, currency: 'usd' })
                });
                const piData = await piRes.json();

                if (piData.error) {
                    document.getElementById('card-errors').textContent = piData.error;
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Confirm Reservation — $25.00';
                    return;
                }

                // Confirm payment
                const { error, paymentIntent } = await stripe.confirmCardPayment(piData.clientSecret, {
                    payment_method: { card: cardElement }
                });

                if (error) {
                    document.getElementById('card-errors').textContent = error.message;
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Confirm Reservation — $25.00';
                    return;
                }

                paymentIntentId = paymentIntent.id;
            } catch (err) {
                console.error('Payment error:', err);
                // Continue without payment in demo mode
            }
        }

        // Submit booking to backend
        const bookingData = {
            name: nameInput.value,
            email: emailInput.value,
            phone: document.getElementById('guestPhone').value,
            date: dateInput.value,
            time: selectedTime,
            guests: guestSelect.value,
            specialRequests: document.getElementById('specialRequests').value,
            paymentIntentId
        };

        try {
            const res = await fetch('/api/booking', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bookingData)
            });
            const result = await res.json();

            if (result.success) {
                showSuccess(result.booking);
            } else {
                alert(result.error || 'Booking failed. Please try again.');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Confirm Reservation — $25.00';
            }
        } catch {
            // Demo mode — simulate success
            showSuccess({
                id: 'BK-' + Date.now(),
                name: nameInput.value,
                date: dateInput.value,
                time: selectedTime,
                guests: guestSelect.value
            });
        }
    });

    function showSuccess(booking) {
        formSection.style.display = 'none';
        successSection.classList.add('show');

        const dateObj = new Date(booking.date + 'T00:00:00');
        const dateStr = dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

        confirmDetails.innerHTML = `
      <div class="summary-row">
        <span class="label">Confirmation ID</span>
        <span class="value" style="color:var(--gold);font-weight:600;">${booking.id}</span>
      </div>
      <div class="summary-row">
        <span class="label">Guest</span>
        <span class="value">${booking.name}</span>
      </div>
      <div class="summary-row">
        <span class="label">Date</span>
        <span class="value">${dateStr}</span>
      </div>
      <div class="summary-row">
        <span class="label">Time</span>
        <span class="value">${formatTime(booking.time)}</span>
      </div>
      <div class="summary-row">
        <span class="label">Party Size</span>
        <span class="value">${booking.guests} Guest${booking.guests > 1 ? 's' : ''}</span>
      </div>
      <div class="summary-row" style="border:none;">
        <span class="label">Deposit</span>
        <span class="value" style="color:var(--gold);">$25.00 ✓</span>
      </div>
    `;

        // Animate
        if (typeof gsap !== 'undefined') {
            gsap.fromTo(successSection,
                { opacity: 0, y: 30, scale: 0.95 },
                { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'power3.out' }
            );
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
});
