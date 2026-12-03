// chatbot.js — Widget floating "WasteWise Assistant" (Groq AI).
// Terhubung ke Django endpoint POST /api/chatbot/, yang membekali Groq
// dengan konteks data REAL dari DATASET.xlsx (lihat chatbot/services.py),
// jadi user bisa tanya-jawab soal data prediksi/volume/armada secara
// realtime tanpa perlu buka halaman lain.

(function () {
    function getCookie(name) {
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop().split(';').shift();
        return null;
    }

    const STORAGE_KEY = 'wastewise_chat_history';
    let history = [];
    try {
        history = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '[]');
    } catch (e) {
        history = [];
    }

    function saveHistory() {
        try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(-20)));
        } catch (e) { /* ignore quota errors */ }
    }

    function el(tag, className, html) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (html !== undefined) node.innerHTML = html;
        return node;
    }

    function buildWidget() {
        const root = el('div', 'ww-chat-root');

        const toggleBtn = el('button', 'ww-chat-toggle', `
            <span class="material-symbols-outlined" id="ww-chat-toggle-icon">forum</span>
        `);
        toggleBtn.type = 'button';
        toggleBtn.title = 'Tanya WasteWise Assistant';

        const panel = el('div', 'ww-chat-panel');
        panel.innerHTML = `
            <div class="ww-chat-header">
                <div class="ww-chat-header-title">
                    <span class="material-symbols-outlined">smart_toy</span>
                    <div>
                        <p class="ww-chat-title">WasteWise Assistant</p>
                        <p class="ww-chat-subtitle">AI • data real DATASET.xlsx</p>
                    </div>
                </div>
                <button type="button" class="ww-chat-close" title="Tutup">
                    <span class="material-symbols-outlined">close</span>
                </button>
            </div>
            <div class="ww-chat-messages" id="ww-chat-messages"></div>
            <form class="ww-chat-input-row" id="ww-chat-form">
                <input type="text" id="ww-chat-input" placeholder="Tanya soal data sampah DKI..." autocomplete="off" maxlength="2000" />
                <button type="submit" class="ww-chat-send" title="Kirim">
                    <span class="material-symbols-outlined">send</span>
                </button>
            </form>
        `;

        root.appendChild(panel);
        root.appendChild(toggleBtn);
        document.body.appendChild(root);

        const messagesEl = panel.querySelector('#ww-chat-messages');
        const form = panel.querySelector('#ww-chat-form');
        const input = panel.querySelector('#ww-chat-input');
        const closeBtn = panel.querySelector('.ww-chat-close');

        function scrollToBottom() {
            messagesEl.scrollTop = messagesEl.scrollHeight;
        }

        function appendMessage(role, text) {
            const bubble = el('div', `ww-msg ww-msg-${role}`, '');
            bubble.textContent = text;
            messagesEl.appendChild(bubble);
            scrollToBottom();
            return bubble;
        }

        function appendWelcomeIfEmpty() {
            if (history.length === 0) {
                appendMessage('assistant',
                    'Halo! Saya WasteWise Assistant. Tanya apa saja soal prediksi volume sampah, ' +
                    'wilayah risiko tinggi, rekomendasi armada, atau ringkasan data DKI Jakarta hari ini.');
            } else {
                history.forEach(h => appendMessage(h.role, h.content));
            }
        }

        function setOpen(open) {
            panel.classList.toggle('ww-chat-open', open);
            toggleBtn.classList.toggle('ww-chat-toggle-active', open);
            if (open) {
                setTimeout(() => input.focus(), 150);
                scrollToBottom();
            }
        }

        toggleBtn.addEventListener('click', () => {
            setOpen(!panel.classList.contains('ww-chat-open'));
        });
        closeBtn.addEventListener('click', () => setOpen(false));

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const message = input.value.trim();
            if (!message) return;

            input.value = '';
            input.disabled = true;
            appendMessage('user', message);
            history.push({ role: 'user', content: message });
            saveHistory();

            const typingBubble = appendMessage('assistant', 'Mengetik...');
            typingBubble.classList.add('ww-msg-typing');

            try {
                const res = await fetch('/api/chatbot/', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRFToken': getCookie('csrftoken') || '',
                    },
                    body: JSON.stringify({
                        message: message,
                        history: history.slice(-10),
                    }),
                });
                const data = await res.json();
                typingBubble.remove();

                if (data.reply) {
                    appendMessage('assistant', data.reply);
                    history.push({ role: 'assistant', content: data.reply });
                    saveHistory();
                } else {
                    appendMessage('assistant', data.error || 'Maaf, terjadi kesalahan saat menghubungi AI.');
                }
            } catch (err) {
                typingBubble.remove();
                appendMessage('assistant', 'Gagal terhubung ke server. Periksa koneksi internet Anda.');
            } finally {
                input.disabled = false;
                input.focus();
            }
        });

        appendWelcomeIfEmpty();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', buildWidget);
    } else {
        buildWidget();
    }
})();
