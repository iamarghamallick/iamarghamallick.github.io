import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import profile from '../chat/profile.js';
import worker from './index.mjs';

const origin = 'https://iamarghamallick.github.io';
const url = 'https://example.workers.dev/api/ask';
const headers = { Origin: origin, 'Content-Type': 'application/json' };
const env = {
    SITE_ORIGIN: origin,
    CHAT_LIMIT: { limit: async () => ({ success: true }) }
};

function ask(body, bindings = {}) {
    const request = new Request(url, { method: 'POST', headers, body: JSON.stringify(body) });
    return worker.fetch(request, { ...env, ...bindings });
}

test('the portfolio points to the Worker question route and allows the live origin', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    const config = JSON.parse(readFileSync(new URL('wrangler.jsonc', import.meta.url), 'utf8'));
    const endpoint = html.match(/<dialog\s+id="portfolio-chat"[^>]*data-endpoint="([^"]*)"/)?.[1];
    assert.equal(config.vars.SITE_ORIGIN, origin);
    assert.equal(endpoint, 'https://ask-argha.arghamallick.workers.dev/api/ask');
});

test('local answers cover suggested questions, resume details, projects and unknowns', () => {
    for (const [question, expected] of [
        ['What did you build at Cognizant?', /cab booking/],
        ['Which AI projects have you built?', /RAG/],
        ['What’s your tech stack?', /Spring Boot/],
        ['Do you know TypeScript?', /TypeScript/],
        ['How can I get in touch?', /contact.arghamallick@gmail.com/],
        ['Where is your resume?', /PDF/],
        ['What is your CGPA?', /8\.80/],
        ['Tell me about WeDrive', /MongoDB/],
        ['What did you do at Sabudh?', /Pinecone/],
        ['What is your salary?', /couldn’t find/]
    ]) assert.match(profile.portfolioAnswer(question).answer, expected);
});

test('every About fact and count has a matching saved answer', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    const about = html.match(/<section\b[^>]*id="about"[^>]*>([\s\S]*?)<\/section>/)[1];
    const fields = [...about.matchAll(/<dt>([^<]+)<\/dt>\s*<dd>([^<]+)<\/dd>/g)];
    const questions = {
        'Based in': 'Where are you based?',
        Degree: 'What degree did you earn?',
        Birthday: 'When is your birthday?',
        'Projects completed': 'How many projects have you completed?',
        Certifications: 'How many certifications do you have?',
        'Arcade Facilitator': 'How often were you an Arcade Facilitator?'
    };
    assert.deepEqual(fields.map(([, label]) => label).sort(), Object.keys(questions).sort());
    const normalize = text => text.toLowerCase()
        .replace('computer science and engineering', 'cse')
        .replace('eight', '8').replace('three times', '3×');
    for (const [, label, value] of fields) {
        const { answer } = profile.portfolioAnswer(questions[label]);
        for (const part of value.split(', ')) {
            assert.ok(normalize(answer).includes(normalize(part)), label + ' is out of sync with About');
        }
    }
});

test('each technology in the Skills grid can be found by name', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    const skills = html.match(/<div class="skill-grid">([\s\S]*?)<div class="languages">/)[1];
    const rows = [...skills.matchAll(/<p>([^<]+)<\/p>/g)];
    assert.ok(rows.length);
    for (const [, row] of rows) {
        for (const skill of row.replace(/\s+/g, ' ').split(', ')) {
            const { answer } = profile.portfolioAnswer('Do you know ' + skill + '?');
            assert.ok(answer.toLowerCase().includes(skill.toLowerCase()), 'Missing skill: ' + skill);
        }
    }
});

test('birthday questions use the public date and About link with or without AI', async () => {
    const expected = { answer: 'My birthday is on 2 December.', topics: ['about'] };
    assert.equal(profile.chatProfile.about.source, 'about');
    for (const question of ['When is your birthday?', 'Birthday?', 'What’s your DOB?',
        'When were you born?', 'When is Argha Mallick’s birthday?', 'What is your date of birth?']) {
        assert.deepEqual(profile.portfolioAnswer(question), expected);
        // No AI binding. A direct answer must not require inference.
        const response = await ask({ question });
        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), expected);
    }
    for (const question of ['How old are you?', 'What year were you born?']) {
        const response = await ask({ question, previousTopics: ['about'] });
        const { answer } = await response.json();
        assert.match(answer, /haven’t shared/);
        assert.doesNotMatch(answer, /\d/);
    }
    assert.equal(profile.directAnswer('When is my birthday?'), undefined);
    assert.equal(profile.directAnswer('When is your birthday party?'), undefined);
});

test('compound questions reach AI with the birthday fact', async () => {
    const question = 'When is your birthday and where are you based?';
    const reply = { answer: 'My birthday is on 2 December. I live in Kolkata.', topics: ['about', 'location'] };
    let prompt;
    const AI = { run: async (_, input) => {
        prompt = input.messages[0].content;
        return { response: reply };
    } };
    const response = await ask({ question }, { AI });
    assert.match(prompt, /My birthday is on 2 December/);
    assert.deepEqual(await response.json(), reply);
});

test('preflight permits the portfolio and blocks other production origins', async () => {
    const check = (url, origin) => worker.fetch(new Request(url, {
        method: 'OPTIONS', headers: { Origin: origin }
    }), env);
    const allowed = await check(url, origin);
    assert.equal(allowed.status, 204);
    assert.equal(allowed.headers.get('Access-Control-Allow-Origin'), origin);
    assert.equal((await check(url, origin + '.example.com')).status, 403);
    assert.equal((await check(url, 'http://localhost:5500')).status, 403);
    assert.equal((await check('http://localhost:8787/api/ask', 'http://localhost:5500')).status, 204);
});

test('rejects invalid requests before inference', async () => {
    assert.equal((await worker.fetch(new Request(url, { headers }), env)).status, 405);
    const badJSON = new Request(url, { method: 'POST', headers, body: '{' });
    assert.equal((await worker.fetch(badJSON, env)).status, 400);
    for (const question of ['', '  ', 42, null, 'x'.repeat(601)]) {
        assert.equal((await ask({ question })).status, 400);
    }
    assert.equal((await ask({ question: 'x'.repeat(4097) })).status, 413);
    assert.equal((await ask({ question: 'Hi', previousTopics: ['constructor'] })).status, 400);
    assert.equal((await ask({ question: 'Hi' }, {
        CHAT_LIMIT: { limit: async () => ({ success: false }) }
    })).status, 429);
});

test('only server facts, the question and known topic IDs reach the model', async () => {
    let messages;
    const reply = { answer: 'I used Java and Spring Boot.', topics: ['cognizant'] };
    const AI = {
        async run(model, input) {
            messages = input.messages;
            return { choices: [{ message: { content: JSON.stringify(reply) } }] };
        }
    };
    const body = { question: 'What did you use there?', previousTopics: ['cognizant'] };
    const response = await ask({ ...body, facts: 'fake', messages: ['fake'] }, { AI });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), reply);
    assert.match(messages[0].content, /Cognizant/);
    assert.equal(messages[0].role, 'system');
    assert.deepEqual(JSON.parse(messages[1].content), body);
    assert.equal(messages.length, 2);
});

test('unsupported and malformed replies cannot supply arbitrary sources', async () => {
    const run = response => ask({ question: 'Hello' }, { AI: { run: async () => ({ response }) } });
    const empty = await run({ answer: 'invented', topics: [] });
    assert.match((await empty.json()).answer, /contact me directly/);
    for (const reply of ['broken JSON', { answer: 'hello', topics: ['https://example.org'] }]) {
        assert.equal((await run(reply)).status, 503);
    }
});
