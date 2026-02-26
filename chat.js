/* ═══════════════════════════════════════════════════════════════════
   NOIR KITCHEN — AI Chat Bot Widget
   ═══════════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('chatToggle');
    const panel = document.getElementById('chatPanel');
    const minimize = document.getElementById('chatMinimize');
    const input = document.getElementById('chatInput');
    const sendBtn = document.getElementById('chatSend');
    const messages = document.getElementById('chatMessages');
    const quickActions = document.getElementById('chatQuickActions');
    const iconOpen = toggle.querySelector('.chat-icon-open');
    const iconClose = toggle.querySelector('.chat-icon-close');

    let isOpen = false;

    // Toggle chat panel
    function toggleChat() {
        isOpen = !isOpen;
        panel.classList.toggle('open', isOpen);
        iconOpen.style.display = isOpen ? 'none' : 'block';
        iconClose.style.display = isOpen ? 'block' : 'none';
        if (isOpen) {
            setTimeout(() => input.focus(), 300);
        }
    }

    toggle.addEventListener('click', toggleChat);
    minimize.addEventListener('click', toggleChat);

    // Send message
    function sendMessage() {
        const text = input.value.trim();
        if (!text) return;

        // Add user message
        appendMessage(text, 'user');
        input.value = '';

        // Show typing indicator
        const typingEl = showTyping();

        // Call backend API
        fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text })
        })
            .then(res => res.json())
            .then(data => {
                removeTyping(typingEl);
                appendMessage(data.reply, 'bot');
            })
            .catch(() => {
                removeTyping(typingEl);
                // Fallback: client-side response
                const reply = getLocalResponse(text);
                appendMessage(reply, 'bot');
            });
    }

    sendBtn.addEventListener('click', sendMessage);
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    // Quick action buttons
    quickActions.querySelectorAll('.chat-quick').forEach(btn => {
        btn.addEventListener('click', () => {
            input.value = btn.getAttribute('data-msg');
            sendMessage();
        });
    });

    // Append message bubble
    function appendMessage(text, type) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `chat-msg chat-msg--${type}`;
        msgDiv.innerHTML = `
      <div class="chat-msg-avatar">${type === 'bot' ? 'AI' : 'You'}</div>
      <div class="chat-msg-bubble">${text}</div>
    `;
        messages.appendChild(msgDiv);
        messages.scrollTop = messages.scrollHeight;

        // Animate in
        if (typeof gsap !== 'undefined') {
            gsap.fromTo(msgDiv,
                { opacity: 0, y: 10, scale: 0.95 },
                { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'power3.out' }
            );
        }
    }

    // Typing indicator
    function showTyping() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'chat-msg chat-msg--bot';
        typingDiv.innerHTML = `
      <div class="chat-msg-avatar">AI</div>
      <div class="chat-typing"><span></span><span></span><span></span></div>
    `;
        messages.appendChild(typingDiv);
        messages.scrollTop = messages.scrollHeight;
        return typingDiv;
    }

    function removeTyping(el) {
        if (el && el.parentNode) el.parentNode.removeChild(el);
    }

    // Client-side fallback (in case backend is not running)
    function getLocalResponse(message) {
        const msg = message.toLowerCase();

        if (/^(hi|hello|hey|greetings|good\s*(morning|afternoon|evening))/.test(msg)) {
            return "Welcome to Noir Kitchen! 🌟 I'm your AI concierge. How can I help you today?";
        }
        if (/thank|thanks/.test(msg)) {
            return "You're welcome! 😊 Is there anything else I can help you with?";
        }
        if (/hour|open|close|time|when/.test(msg)) {
            return "We're open Tuesday–Sunday. Lunch: 11:30 AM – 2:30 PM. Dinner: 6:00 PM – 11:00 PM. Closed on Mondays.";
        }
        if (/where|location|address|direction/.test(msg)) {
            return "We're located at 42 Rue de la Gastronomie, Downtown District. Valet parking is available on weekends.";
        }
        if (/menu|food|dish|eat|special|recommend/.test(msg)) {
            return "Our menu changes seasonally! Current highlights: Truffle Risotto ($34), Wagyu Beef Tartare ($42), Pan-Seared Sea Bass ($48), and our signature Noir Chocolate Soufflé ($18). Check our menu section for the full selection!";
        }
        if (/book|reserv|table|seat/.test(msg)) {
            return 'You can book a table right on our website! Click the "Reserve a Table" button or visit our <a href="booking.html" style="color:var(--gold)">booking page</a>. We require a $25 refundable deposit.';
        }
        if (/vegan|vegetarian|gluten|allerg|diet/.test(msg)) {
            return "We accommodate all dietary needs! We offer vegetarian, vegan, gluten-free, and allergen-friendly options. Just let your server know.";
        }
        if (/dress|wear|attire/.test(msg)) {
            return "We have a smart-casual dress code. Collared shirts and closed-toe shoes are appreciated for dinner.";
        }
        if (/park|valet/.test(msg)) {
            return "We offer complimentary valet parking on Friday and Saturday evenings. Street parking is also nearby.";
        }
        if (/event|private|party/.test(msg)) {
            return "We host private events for up to 40 guests in our Velvet Room! Contact us for corporate event packages.";
        }
        if (/chef|cook/.test(msg)) {
            return "Our Executive Chef Marcus Dubois trained at Le Cordon Bleu Paris with 15 years of Michelin-starred experience!";
        }
        if (/wine|somm/.test(msg)) {
            return "Our sommelier Elena Vasquez curates our 200+ bottle list. Wine pairings start at $45 with our tasting menus!";
        }
        if (/price|cost/.test(msg)) {
            return "Dishes range $18–$52 for mains. Chef's Tasting Menu is $95/person (wine pairing +$45).";
        }

        return "I'd love to help! Ask me about our menu, hours, location, booking, dietary options, events, or anything about Noir Kitchen! 🍽️";
    }
});
