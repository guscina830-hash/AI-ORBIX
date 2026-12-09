document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const chatMessages = document.getElementById('chat-messages');
    const chatInput = document.getElementById('chat-input');
    const btnSend = document.getElementById('btn-send');
    const btnSettings = document.getElementById('btn-settings');
    const btnNewChat = document.getElementById('btn-new-chat');
    const btnPinMenu = document.getElementById('btn-pin-menu');
    const closeSettings = document.getElementById('close-settings');
    const closePin = document.getElementById('close-pin');
    const settingsSidebar = document.getElementById('settings-sidebar');
    const pinSidebar = document.getElementById('pin-sidebar');
    const overlay = document.getElementById('overlay');
    
    // Settings Elements
    const apiEndpoint = document.getElementById('api-endpoint');
    const apiModel = document.getElementById('api-model');
    const apiKey = document.getElementById('api-key');
    const themeSelect = document.getElementById('theme-select');
    const saveSettings = document.getElementById('save-settings');
    const clearCreds = document.getElementById('clear-credentials');

    // State
    let messages = [];

    // Load Settings
    const loadSettings = () => {
        apiEndpoint.value = localStorage.getItem('orbix_endpoint') || 'https://api.openai.com/v1/chat/completions';
        apiModel.value = localStorage.getItem('orbix_model') || 'gpt-3.5-turbo';
        apiKey.value = localStorage.getItem('orbix_key') || '';
        const theme = localStorage.getItem('orbix_theme') || 'neon';
        themeSelect.value = theme;
        document.documentElement.setAttribute('data-theme', theme);
    };

    loadSettings();

    // Toggle Sidebars
    const toggleSidebar = (sidebar, show) => {
        if (show) {
            sidebar.classList.add('open');
            overlay.classList.add('active');
        } else {
            sidebar.classList.remove('open');
            overlay.classList.remove('active');
        }
    };

    btnSettings.onclick = () => toggleSidebar(settingsSidebar, true);
    closeSettings.onclick = () => toggleSidebar(settingsSidebar, false);
    btnPinMenu.onclick = () => toggleSidebar(pinSidebar, true);
    closePin.onclick = () => toggleSidebar(pinSidebar, false);
    overlay.onclick = () => {
        toggleSidebar(settingsSidebar, false);
        toggleSidebar(pinSidebar, false);
    };

    // New Chat
    btnNewChat.onclick = () => {
        messages = [];
        chatMessages.innerHTML = '';
        addMessage('ai', 'Sistem direset. Silakan mulai perintah baru.');
    };

    // Save Settings
    saveSettings.onclick = () => {
        localStorage.setItem('orbix_endpoint', apiEndpoint.value);
        localStorage.setItem('orbix_model', apiModel.value);
        localStorage.setItem('orbix_key', apiKey.value);
        localStorage.setItem('orbix_theme', themeSelect.value);
        document.documentElement.setAttribute('data-theme', themeSelect.value);
        toggleSidebar(settingsSidebar, false);
        alert('Pengaturan disimpan.');
    };

    clearCreds.onclick = () => {
        localStorage.removeItem('orbix_key');
        apiKey.value = '';
        alert('API Key dihapus.');
    };

    // Add Message
    const addMessage = (role, text) => {
        const div = document.createElement('div');
        div.className = `message ${role}`;
        div.textContent = text;
        chatMessages.appendChild(div);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    };

    // Skeleton Loader
    const addSkeleton = () => {
        const div = document.createElement('div');
        div.className = 'skeleton';
        div.id = 'temp-skeleton';
        chatMessages.appendChild(div);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    };

    // Send Message
    const sendMessage = async () => {
        const text = chatInput.value.trim();
        if (!text) return;

        const key = localStorage.getItem('orbix_key');
        const endpoint = localStorage.getItem('orbix_endpoint') || 'https://api.openai.com/v1/chat/completions';
        const model = localStorage.getItem('orbix_model') || 'gpt-3.5-turbo';

        if (!key) {
            addMessage('ai', 'ERROR: API Key belum diisi di Settings. Sistem tidak bisa berjalan tanpa kredensial.');
            return;
        }

        addMessage('user', text);
        chatInput.value = '';
        chatInput.style.height = 'auto';
        messages.push({ role: 'user', content: text });

        addSkeleton();

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${key}`
                },
                body: JSON.stringify({
                    model: model,
                    messages: messages,
                    temperature: 0.7
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }

            const data = await response.json();
            const aiText = data.choices[0].message.content;
            
            document.getElementById('temp-skeleton')?.remove();
            addMessage('ai', aiText);
            messages.push({ role: 'assistant', content: aiText });

        } catch (error) {
            document.getElementById('temp-skeleton')?.remove();
            addMessage('ai', `SYSTEM ERROR: Gagal menghubungi API. ${error.message}`);
        }
    };

    btnSend.onclick = sendMessage;
    chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // Auto-resize textarea
    chatInput.addEventListener('input', () => {
        chatInput.style.height = 'auto';
        chatInput.style.height = chatInput.scrollHeight + 'px';
    });
});
