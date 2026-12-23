// Keep navigation and portfolio content usable before JavaScript loads.
const root = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
function applyTheme(theme) {
    root.dataset.theme = theme;
    themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
}
applyTheme(root.dataset.theme || 'light');
themeToggle.hidden = false;
themeToggle.addEventListener('click', () => {
    applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    try { localStorage.setItem('theme', root.dataset.theme); } catch { /* Storage is optional. */ }
});
systemTheme.addEventListener('change', event => {
    try { if (localStorage.getItem('theme')) return; } catch { /* Use system preference. */ }
    applyTheme(event.matches ? 'dark' : 'light');
});

const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.navbar');
const topLink = document.querySelector('#scroll-top');
const sections = [...document.querySelectorAll('main > section')];
const destinations = [...nav.querySelectorAll('#nav-menu a')];
const mobile = matchMedia('(max-width: 960px)');
const menuOpen = () => menuToggle.getAttribute('aria-expanded') === 'true';
const setMenu = open => menuToggle.setAttribute('aria-expanded', String(open));
menuToggle.hidden = false;
menuToggle.addEventListener('click', () => setMenu(!menuOpen()));
mobile.addEventListener('change', () => setMenu(false));
document.addEventListener('click', event => {
    if (menuOpen() && !menuToggle.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
    if (!nav.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
    if (document.querySelector('dialog[open]')) return;
    if (event.key === 'Escape' && menuOpen()) {
        setMenu(false);
        menuToggle.focus();
    }
    if (event.altKey && event.key.toLowerCase() === 't') {
        event.preventDefault();
        themeToggle.click();
    }
    if (event.altKey && event.key === 'ArrowUp') {
        event.preventDefault();
        topLink.click();
    }
});

// Track sections just below the sticky header without measuring the page on every scroll.
const visibleSections = new Set();
const footer = document.querySelector('footer');
let atEnd = false;
const sectionObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
        if (entry.target === footer) atEnd = entry.intersectionRatio >= .99;
        else if (entry.isIntersecting) visibleSections.add(entry.target);
        else visibleSections.delete(entry.target);
    }
    const active = atEnd ? 'contact' : sections.find(section => visibleSections.has(section))?.id;
    if (!active) return;
    for (const link of destinations) {
        if (link.hash === '#' + active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
    }
    topLink.classList.toggle('visible', active !== 'home');
}, { rootMargin: '-120px 0px 0px', threshold: [0, .99] });
for (const section of sections) sectionObserver.observe(section);
sectionObserver.observe(footer);

// Filters only change visibility. Every project and destination is in the HTML.
const filters = document.querySelector('.filters');
const projectSelect = document.getElementById('project-select');
for (const button of filters.children) {
    projectSelect.add(new Option(button.textContent, button.dataset.filter));
}
const projects = [...document.querySelectorAll('.project')];
const allProjects = document.querySelector('.all-projects');
function showProjects(group) {
    let total = 0;
    for (const project of projects) {
        const show = group === 'all' || group === project.dataset.group ||
            (group === 'featured' && project.hasAttribute('data-featured'));
        project.hidden = !show;
        if (show) total++;
    }
    for (const button of filters.children) {
        button.setAttribute('aria-pressed', String(button.dataset.filter === group));
    }
    projectSelect.value = group;
    allProjects.hidden = group !== 'featured';
    document.getElementById('result-count').textContent = total + ' projects shown';
}
filters.hidden = false;
projectSelect.hidden = false;
projectSelect.addEventListener('change', () => showProjects(projectSelect.value));
showProjects('featured');
filters.addEventListener('click', event => {
    if (event.target.dataset.filter) showProjects(event.target.dataset.filter);
});
allProjects.addEventListener('click', () => {
    showProjects('all');
    projects.find(project => !project.hasAttribute('data-featured')).querySelector('a').focus({ preventScroll: true });
});

// Copy the same citation displayed in the accessible dialog.
const citeButton = document.getElementById('cite');
const citation = document.getElementById('citation-modal');
const citationStatus = citation.querySelector('[role="status"]');
citeButton.hidden = false;
citeButton.addEventListener('click', () => {
    citationStatus.textContent = '';
    citation.showModal();
});
citation.querySelector('.icon-btn').addEventListener('click', () => citation.close());
citation.addEventListener('click', event => {
    if (event.target !== citation) return;
    const rect = citation.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) citation.close();
});
document.getElementById('copy-citation').addEventListener('click', async () => {
    const text = document.getElementById('citation-text');
    try {
        await navigator.clipboard.writeText(text.textContent);
        citationStatus.textContent = 'Citation copied.';
    } catch {
        window.getSelection().selectAllChildren(text);
        citationStatus.textContent = 'Copy the selected citation using your device’s copy command.';
    }
});

// Preserve the field names expected by the existing Google Apps Script.
const scriptURL = 'https://script.google.com/macros/s/AKfycbz76MOBpIyjlYtwDP8KJk3YMqEs6VgIHI-LuUGTWyqtHGoXjzPHa1sQJ--CdnHrOUM/exec';
const form = document.getElementById('contact-form');
const sendButton = form.querySelector('button');
const sendLabel = sendButton.querySelector('span');
const formStatus = document.getElementById('form-status');
sendButton.disabled = false;
form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sendButton.disabled) return;
    if (!form.elements.name.value.trim() || !form.elements.message.value.trim()) {
        formStatus.textContent = 'Please enter both your name and a message.';
        return;
    }
    sendButton.disabled = true;
    sendLabel.textContent = 'Sending…';
    formStatus.textContent = '';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
        const response = await fetch(scriptURL, {
            method: 'POST', body: new FormData(form), signal: controller.signal
        });
        if (!response.ok) throw new Error('Submission failed');
        if (response.headers.get('content-type')?.includes('application/json')) {
            const data = await response.json();
            if (data.result === 'error' || data.success === false || data.error) throw new Error('Submission failed');
        }
        form.reset();
        formStatus.textContent = 'Thanks for getting in touch. Your message was sent.';
    } catch {
        formStatus.textContent = 'I couldn’t confirm delivery. Please try again or use the email link.';
    } finally {
        clearTimeout(timer);
        sendButton.disabled = false;
        sendLabel.textContent = 'Send message';
    }
});
document.getElementById('year').textContent = new Date().getFullYear();
// Keep preview visits out of the existing public counter.
if (location.hostname === 'iamarghamallick.github.io') {
    const views = new Image(138, 20);
    views.id = 'views';
    views.alt = 'Portfolio views';
    views.addEventListener('load', () => document.querySelector('footer nav').before(views));
    views.src = 'https://komarev.com/ghpvc/?username=iamarghamallick&label=Profile%20views&color=3655ee&style=flat';
}
