const inputText = document.getElementById('inputText');
const outputText = document.getElementById('outputText');
const translateBtn = document.getElementById('translateBtn');
const charCount = document.querySelector('.char-count');
const copyBtn = document.getElementById('copyBtn');
const speakBtn = document.getElementById('speakBtn');

// Character count update
inputText.addEventListener('input', () => {
    const length = inputText.value.length;
    charCount.textContent = `${length} / 500`;
    if (length > 500) {
        inputText.value = inputText.value.substring(0, 500);
        charCount.textContent = '500 / 500';
    }
});

// Translate function
async function translate() {
    const text = inputText.value.trim();
    if (!text) return;

    // UI Loading State
    translateBtn.disabled = true;
    translateBtn.innerHTML = '<span>Translating...</span><i class="fa-solid fa-spinner fa-spin"></i>';
    outputText.innerHTML = '<div class="loading-spinner"><i class="fa-solid fa-circle-notch fa-spin"></i></div>';

    try {
        const response = await fetch('/translate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text: text }),
        });

        if (!response.ok) {
            throw new Error('Translation failed');
        }

        const data = await response.json();

        // Update Output
        outputText.innerHTML = data.translation;
        outputText.style.color = 'var(--text-color)';

    } catch (error) {
        console.error('Error:', error);
        outputText.innerHTML = '<span style="color: #ef4444;">Error: Could not translate. Please try again.</span>';
    } finally {
        // Reset Button
        translateBtn.disabled = false;
        translateBtn.innerHTML = '<span>Translate</span><i class="fa-solid fa-wand-magic-sparkles"></i>';
    }
}

// Event Listeners
translateBtn.addEventListener('click', translate);

// Allow Ctrl+Enter to translate
inputText.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
        translate();
    }
});

// Copy to Clipboard
copyBtn.addEventListener('click', () => {
    const text = outputText.innerText;
    if (text && text !== 'Translation will appear here...') {
        navigator.clipboard.writeText(text).then(() => {
            const originalIcon = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="fa-solid fa-check"></i>';
            setTimeout(() => {
                copyBtn.innerHTML = originalIcon;
            }, 2000);
        });
    }
});

// Text to Speech (Hindi)
speakBtn.addEventListener('click', () => {
    const text = outputText.innerText;
    if (text && text !== 'Translation will appear here...') {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'hi-IN';
        window.speechSynthesis.speak(utterance);
    }
});
