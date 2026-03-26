// 🛑 PASTE YOUR REAL GEMINI API KEY HERE 🛑
const GEMINI_API_KEY = 'AIzaSyAwW2fTFWsPFxebXSZcR0InyHeUtuDPvO8';

document.addEventListener('DOMContentLoaded', () => {
    // --- Mobile Menu Toggle ---
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileBtn && mobileMenu) {
        mobileBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }

    // --- Dynamic Date Generation ---
    const dateElement = document.getElementById('current-date');
    const yearElement = document.getElementById('year');
    const currentDate = new Date();
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    if (dateElement) dateElement.textContent = currentDate.toLocaleDateString('en-US', options);
    if (yearElement) yearElement.textContent = currentDate.getFullYear();

    // --- Mood Tracker Logic ---
    const moodBtns = document.querySelectorAll('.mood-btn');
    const saveMoodBtn = document.getElementById('save-mood-btn');
    const intensitySlider = document.getElementById('intensity-slider');
    const intensityVal = document.getElementById('intensity-val');

    if (saveMoodBtn) {
        moodBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                moodBtns.forEach(b => {
                    b.classList.remove('ring-2', 'ring-primary', 'bg-primary-container');
                    b.querySelector('span:first-child').classList.add('grayscale');
                });
                btn.classList.add('ring-2', 'ring-primary', 'bg-primary-container');
                btn.querySelector('span:first-child').classList.remove('grayscale');
            });
        });

        intensitySlider.addEventListener('input', (e) => {
            let val = e.target.value;
            let text = val < 33 ? 'Low' : (val < 66 ? 'Medium' : 'High');
            intensityVal.textContent = text;
        });

        saveMoodBtn.addEventListener('click', () => {
            const originalText = saveMoodBtn.textContent;
            saveMoodBtn.textContent = 'Saved Successfully!';
            saveMoodBtn.classList.remove('bg-primary');
            saveMoodBtn.classList.add('bg-emerald-600', 'hover:bg-emerald-700');

            setTimeout(() => {
                saveMoodBtn.textContent = originalText;
                saveMoodBtn.classList.add('bg-primary');
                saveMoodBtn.classList.remove('bg-emerald-600', 'hover:bg-emerald-700');

                moodBtns.forEach(b => {
                    b.classList.remove('ring-2', 'ring-primary', 'bg-primary-container');
                    b.querySelector('span:first-child').classList.add('grayscale');
                });
                intensitySlider.value = 75;
                intensityVal.textContent = 'High';
            }, 2000);
        });
    }

    // --- AI Chatbot Logic (Powered by Gemini) ---
    const chatHistory = document.getElementById('chat-history');
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');
    const promptBtns = document.querySelectorAll('.chat-prompt-btn');

    if (sendBtn) {
        function getCurrentTime() {
            let now = new Date();
            let hours = now.getHours();
            let minutes = now.getMinutes();
            let ampm = hours >= 12 ? 'PM' : 'AM';
            hours = hours % 12 || 12;
            minutes = minutes < 10 ? '0' + minutes : minutes;
            return `${hours}:${minutes} ${ampm}`;
        }

        function appendMessage(text, isUser, id = null) {
            const timeStr = getCurrentTime();
            const msgWrapper = document.createElement('div');
            if (id) msgWrapper.id = id;
            msgWrapper.className = isUser ? 'flex flex-col items-end max-w-[85%] ml-auto mt-4' : 'flex flex-col items-start max-w-[85%] mt-4';

            const innerBox = document.createElement('div');
            innerBox.className = isUser
                ? 'bg-primary text-on-primary p-5 rounded-2xl rounded-tr-sm text-body shadow-md'
                : 'bg-white text-on-surface p-5 rounded-2xl rounded-tl-sm border border-surface-container text-body leading-relaxed shadow-sm';
            innerBox.textContent = text;

            const timeSpan = document.createElement('span');
            timeSpan.className = isUser ? 'text-[10px] mt-2 font-bold text-on-surface-variant uppercase tracking-wider mr-1' : 'text-[10px] mt-2 font-bold text-on-surface-variant uppercase tracking-wider ml-1';
            timeSpan.textContent = `${isUser ? 'You' : 'Serenity AI'} • ${timeStr}`;

            msgWrapper.appendChild(innerBox);
            msgWrapper.appendChild(timeSpan);
            chatHistory.appendChild(msgWrapper);
            chatHistory.scrollTop = chatHistory.scrollHeight;
        }

        async function fetchGeminiResponse(userMessage) {
            if (GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE' || !GEMINI_API_KEY) {
                return "⚠️ Error: Please add your Gemini API Key at the top of the script.js file!";
            }

            // 👇 CHANGED THE MODEL NAME HERE TO gemini-pro 👇
            const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`;

            const systemPrompt = "You are Serenity AI, an empathetic, non-judgmental mental health companion. Keep your responses short (1-3 sentences), warm, and conversational. Do not use bold formatting. The user says: " + userMessage;

            try {
                const response = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: systemPrompt }] }]
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    console.error("API Error Details:", data);
                    return "⚠️ API Error: " + (data.error?.message || "Could not connect to Google Gemini.");
                }

                return data.candidates[0].content.parts[0].text.replace(/\*/g, '');
            } catch (error) {
                console.error("Fetch Error:", error);
                return "I'm having a little trouble connecting to the internet right now. Please try again in a moment.";
            }
        }

        async function handleSend() {
            const text = chatInput.value.trim();
            if (!text) return;

            appendMessage(text, true);
            chatInput.value = '';

            const typingId = 'typing-' + Date.now();
            appendMessage("Serenity is typing...", false, typingId);

            let aiResponse = await fetchGeminiResponse(text);

            const typingMsg = document.getElementById(typingId);
            if (typingMsg) typingMsg.remove();

            appendMessage(aiResponse, false);
        }

        sendBtn.addEventListener('click', handleSend);
        chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleSend(); });

        promptBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                chatInput.value = btn.textContent;
                handleSend();
            });
        });
    }
});