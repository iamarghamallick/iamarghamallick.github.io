(() => {
    const launcher = document.getElementById('chat-launcher');
    const dialog = document.getElementById('portfolio-chat');
    const form = document.getElementById('chat-form');
    const input = document.getElementById('chat-question');
    const send = form.querySelector('button');
    const reset = document.getElementById('chat-reset');
    const suggestions = document.getElementById('chat-suggestions');
    const scrollArea = dialog.querySelector('.chat-scroll');
    const log = document.getElementById('chat-log');
    const status = document.getElementById('chat-status');
    const configured = dialog.dataset.endpoint.trim();
    const isPreview = location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname);
    const endpoint = isPreview && configured.includes('.workers.dev/') ? '' : configured;
    let previousTopics = [];
    let pending;

    // Only site-owned links can appear as sources, even for AI-generated answers.
    const sources = {
        pdf: ['Resume PDF', document.querySelector('.resume-pdf-btn').href],
        github: ['GitHub', document.querySelector('.hero-social [aria-label="GitHub"]').href],
        linkedin: ['LinkedIn', document.querySelector('.hero-social [aria-label="LinkedIn"]').href],
        about: ['About me', '#about'],
        skills: ['Skills', '#skills'],
        resume: ['Resume', '#resume'],
        projects: ['Projects', '#projects'],
        publications: ['Publication', '#publications'],
        contact: ['Contact', '#contact']
    };

    function appendMessage(text, topics) {
        const bubble = document.createElement('div');
        bubble.className = topics ? 'chat-bubble' : 'chat-bubble chat-user';
        bubble.textContent = text;
        if (topics) {
            const links = document.createElement('div');
            links.className = 'chat-sources';
            for (const source of new Set(topics.map(id => chatProfile[id].source))) {
                const [label, href] = sources[source];
                const link = document.createElement('a');
                link.href = href;
                link.textContent = label;
                if (href.startsWith('#')) {
                    link.addEventListener('click', () => dialog.close());
                } else {
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                }
                links.append(link);
            }
            bubble.append(links);
        }
        log.append(bubble);
        scrollArea.scrollTop = scrollArea.scrollHeight;
    }

    async function askAI(question, signal) {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question, previousTopics }),
            credentials: 'omit',
            signal
        });
        if (!response.ok) throw new Error(String(response.status));
        const { answer, topics } = await response.json();
        if (typeof answer !== 'string' || !answer.trim() || !Array.isArray(topics) ||
            !topics.length || !topics.every(id => Object.hasOwn(chatProfile, id))) {
            throw new Error('Invalid reply');
        }
        return { answer, topics };
    }

    function updateSend() {
        send.disabled = Boolean(pending) || !input.value.trim();
    }

    async function ask(question) {
        if (!question || pending) return;
        suggestions.hidden = true;
        reset.disabled = false;
        input.value = '';
        let reply = directAnswer(question);
        status.textContent = endpoint && !reply ? 'Looking through my portfolio…' : '';
        appendMessage(question);
        updateSend();

        if (endpoint && !reply) {
            const controller = new AbortController();
            pending = controller;
            const timer = setTimeout(() => controller.abort(), 15000);
            try {
                reply = await askAI(question, controller.signal);
                status.textContent = '';
            } catch (error) {
                if (pending !== controller) return;
                status.textContent = error.message === '429'
                    ? 'AI limit reached. Using saved answers for now.'
                    : 'AI unavailable. Showing a saved portfolio answer.';
            } finally {
                clearTimeout(timer);
            }
            if (pending !== controller) return;
            pending = null;
        }
        reply ??= portfolioAnswer(question);
        previousTopics = reply.topics;
        appendMessage(reply.answer, reply.topics);
        updateSend();
    }

    if (endpoint) {
        // Optional labels must not block the launcher when the live API is configured.
        const mode = document.getElementById('chat-mode');
        const note = document.getElementById('chat-note');
        if (mode) mode.textContent = 'AI portfolio assistant';
        if (note) note.textContent = 'Cloudflare AI processes questions. Avoid private details.';
    }
    launcher.hidden = false;
    launcher.addEventListener('click', () => {
        dialog.showModal();
        if (matchMedia('(pointer: fine)').matches) input.focus();
        scrollArea.scrollTop = log.childElementCount ? scrollArea.scrollHeight : 0;
    });
    document.getElementById('chat-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
    });
    reset.addEventListener('click', () => {
        pending?.abort();
        pending = null;
        previousTopics = [];
        log.replaceChildren();
        status.textContent = '';
        input.value = '';
        suggestions.hidden = false;
        reset.disabled = true;
        updateSend();
        input.focus();
    });
    input.addEventListener('input', updateSend);
    form.addEventListener('submit', event => {
        event.preventDefault();
        ask(input.value.trim());
        input.focus();
    });
    suggestions.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (button) ask(button.textContent);
    });
})();
