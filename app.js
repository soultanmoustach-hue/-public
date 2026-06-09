const socket = io();

// Generate fallback username setup prompt sequence
const username = prompt("Enter your real-time display handle:") || "User_" + Math.floor(Math.random() * 9000 + 1000);
document.getElementById('user-badge').innerText = username;

const chatBox = document.getElementById('chat-box');
const chatForm = document.getElementById('chat-form');
const msgInput = document.getElementById('msg-input');

// Single UI Message Frame Constructor Engine
function appendMessage(data) {
    const isMe = data.username === username;
    const msgWrapper = document.createElement('div');
    msgWrapper.className = `flex flex-col ${isMe ? 'items-end' : 'items-start'}`;

    // Clean formatting for timestamp profiles
    const rawTime = data.sent_at ? new Date(data.sent_at) : new Date();
    const formattedTime = rawTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    msgWrapper.innerHTML = `
        <span class="text-[10px] text-slate-400 mb-0.5 px-1 font-medium">${data.username} • ${formattedTime}</span>
        <div class="max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-sm break-words leading-relaxed ${
            isMe 
            ? 'bg-violet-600 text-white rounded-br-none' 
            : 'bg-slate-700 text-slate-100 rounded-bl-none'
        }">
            ${escapeHTML(data.message)}
        </div>
    `;
    
    chatBox.appendChild(msgWrapper);
    chatBox.scrollTop = chatBox.scrollHeight; // Keep view auto-snapped to baseline incoming feed
}

// Simple security sanitizer layer function
function escapeHTML(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

// Event Sync Hook 1: Real-time past message parsing
socket.on('load_history', (history) => {
    chatBox.innerHTML = '';
    history.forEach(appendMessage);
});

// Event Sync Hook 2: Capture stream broadcasts from others live
socket.on('receive_message', (data) => {
    appendMessage(data);
});

// Event Sync Hook 3: Process Local message submissions
chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const message = msgInput.value.trim();
    if (message) {
        socket.emit('send_message', { username, message });
        msgInput.value = '';
        msgInput.focus();
    }
});
