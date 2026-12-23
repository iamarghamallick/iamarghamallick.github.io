// Both the browser and the Worker build their answers from the same public records.
// Matchers are only for finding a topic. They never supply facts to the model.
function createProfile(data) {
    const { education, location, publication, projects, experience, facilitator } = data;
    const address = [location.city, location.region, location.country].join(', ');
    const group = topic => data.skills.filter(skill => skill.topic === topic).flatMap(skill => skill.items).join(', ');
    const allSkills = data.skills.flatMap(skill => skill.items);
    const skills = data.skills.map(skill => skill.items.join(', ')).join('. ');
    const projectNames = projects.map(project => project.name);
    const employers = experience.map(job => job.company);
    const topics = Object.create(null);

    function add(id, source, match, text, names = []) {
        if (typeof id !== 'string' || !/^[a-z][a-z0-9_]*$/.test(id) || Object.hasOwn(topics, id)) {
            throw new Error('Invalid or duplicate topic ID: ' + id);
        }
        topics[id] = { source, match, text, names: names.map(normalize) };
    }

    // Keep existing IDs stable for open conversations when only the Worker has been deployed.
    const aliases = {
        cognizant: /\b(cab booking|ride booking|programmer analyst)\b/,
        sabudh: /\b(sabudh|rag|retrieval|langchain|langgraph|pinecone|multi[- ]?agent\w*|ai research intern)\b/,
        ardent: /\b(ardent|computech|java developer intern)\b/,
        edunet: /\b(edunet|aicte|ibm|skillsbuild)\b/,
        pets: /\b(pet store|pets?)\b/,
        drive: /\b(we\s?drive|car rental|fleet management)\b/,
        arcade: /\b(arcade|points calculator|badges?)\b/,
        medicare: /\b(disease|healthcare)\b/,
        publication: /\b(papers?|publish\w*|publications?|research|ieee|doi|violence|video|surveillance|anomaly|computer vision|tensorflow|opencv)\b/,
        techstorm: /\b(tech\s?storm|event management)\b/,
        gdsc: /\b(gdsc|google[- ]dsc|student club)\b/,
        calories: /\bcalories?\b/,
        blog: /\b(blog|helloargha)\b/,
        weather: /\b(hello\s?weather|weather app|weather project)\b/,
        news: /\b(news aggregator|nlp)\b/
    };

    add('resume', 'pdf', /\b(resume|cv|curriculum vitae|pdf)\b/,
        'You can view my resume as a PDF. It covers my education, internships, projects, research, and leadership.');
    add('github', 'github', /\b(github|repositories|repos|source code)\b/,
        `My GitHub username is ${data.github}. You can browse my public repositories there.`);
    add('linkedin', 'linkedin', /\blinked\s?in\b/,
        `You can find me on LinkedIn as ${data.name}, under ${data.linkedin}.`);
    add('contact', 'contact', /\b(contact|e-?mail|reach|connect|in touch|phone|call|mobile number|message)\b/,
        `You can email me at ${data.email} or use the contact form on this site. For a call, please request a callback.`);
    add('freelance', 'contact', /\b(freelanc\w*|available|availability|hire|hiring|opportunit\w*|collaborat\w*)\b/,
        `I’m ${data.availability.toLowerCase()}. Email me at ${data.email} to discuss opportunities.`);

    for (const job of experience) {
        const period = job.period.replace(' – ', ' to ');
        add(job.id, 'resume', aliases[job.id],
            [`I worked at ${job.company} as ${job.role} from ${period}.`, job.summary, job.detail].filter(Boolean).join(' '),
            [job.company, job.role]);
    }
    add('leadership', 'resume', /\b(leader\w*|facilitator\w*|cloud lead|gdg|community|volunteer\w*)\b/,
        `I served as a ${facilitator.role} ${facilitator.terms}× (${facilitator.period}). My other roles include ${data.leadership.join(', ')}.`);

    for (const project of projects) {
        const paper = project.id === publication.project;
        const stack = [...project.tags, ...(project.additionalTools ?? [])];
        const parts = [`${project.name} — ${project.description}`, project.detail, `I used ${stack.join(', ')}.`];
        if (paper) parts.push(`I co-authored “${publication.title}” (${publication.venue}, ${publication.year}).`,
            publication.summary, `The DOI is ${publication.doi}.`);
        add(project.id, paper ? 'publications' : 'projects', aliases[project.id],
            parts.filter(Boolean).join(' '), [project.name]);
    }

    add('education', 'resume', /\b(college|degree|b\.?\s?tech|education|stud\w+|universit\w*|poddar|makaut|cgpa|gpa|graduat\w*|qualifications?)\b/,
        `I earned a ${education.degree} in ${education.field} at ${education.college}, affiliated with ${education.university}. I studied there from ${education.start} to ${education.graduation} and graduated with a CGPA of ${education.cgpa}.`);
    add('school', 'resume', /\b(school|secondary)\b/, `My schooling included ${education.schools.join(' and ')}.`);
    add('certifications', 'resume', /\b(certificat\w*|certified|credentials?|achievements?|oracle|oci)\b/,
        `I have ${data.certificationsEarned} certifications. Selected highlights include ${data.certifications.join(', ')}.`);
    add('languages', 'skills', /\b(speak|spoken|human languages)\b/,
        Object.entries(data.languages).map(([language, level]) => `${language} (${level})`).join(', ') + '.', Object.keys(data.languages));
    add('location', 'about', /\b(based|live|located|location|city|hometown|where (are you|is argha) from)\b/,
        `I’m based in ${address}.`, [location.city]);
    add('interests', 'about', /\b(interests?|currently learning|learning now|working on now)\b/, data.bio.at(-1));
    add('ai', 'projects', /\b(ai|ml|machine learning|deep learning|llms?|data science)\b/,
        `My AI projects include ${projects.filter(project => project.group === 'ai').map(project => project.name).join(', ')}. I work with ${group('ai')}.`);
    add('experience', 'resume', /\b(experience|interns?(ships?)?|companies|employ\w*|jobs?|worked|work history|career|roles?)\b/,
        `My experience includes ${employers.join(', ')}. My most recent listed role was ${experience[0].role} at ${employers[0]} (${experience[0].period}).`);
    add('web', 'skills', /\b(pwas?|progressive web apps?|css|tailwind|rest|web development|microservices?)\b/,
        `For web development I work with ${group('web')}.`);
    add('projects', 'projects', /\b(projects?|built|build|portfolio|apps?|developed|created)\b/,
        `I’ve completed ${data.projectsCompleted} projects. My gallery features ${projects.length} of them, including ${projectNames.join(', ')}.`);
    add('skills', 'skills', /\b(skills?|stack|technolog\w*|tools?|languages?|programming|frameworks?|databases?|spring|next\.?js|node\.?js|full[- ]?stack|apis?|backend|frontend|cloud|devops|ci[ /-]?cd|dsa|oop)\b/,
        `My skills include ${skills}.`, allSkills);
    add('about', 'about', /\b(who (are you|is argha|is he)|about (yourself|argha|you|him)|introduce|background|bio|your name|what do you do|what does argha do)\b|^(hi|hello|hey|argha)( there| argha| mallick)?[!.?]*$/,
        `I’m ${data.name}, a ${data.role.toLowerCase()} and ${data.specialty.toLowerCase()} based in ${location.city}, ${location.country}. ${data.intro}`);

    // Direct replies and the model use exactly the same values.
    topics.about.direct = [
        {
            match: /^(?:(?:(?:when|what)(?: is|'s)|what day is|tell me|can you tell me)?\s*(?:(?:your|his|argha(?: mallick)?'s) )?(?:birth ?day|b-?day|birth ?date|date of birth|dob)|when (?:were you|was (?:argha(?: mallick)?|he)) born)$/,
            text: `My birthday is on ${data.birthday}.`
        },
        {
            match: /^(?:how old (?:are you|is (?:argha(?: mallick)?|he))|(?:what|which) year (?:were you|was (?:argha(?: mallick)?|he)) born|what(?: is|'s) (?:your|his|argha(?: mallick)?'s) (?:age|birth year|year of birth))$/,
            text: "I haven’t shared my birth year or age in my portfolio."
        }
    ];
    topics.location.direct = [{ match: /^where (?:are you|is argha) (?:based|located|from)$/, text: topics.location.text }];
    topics.education.direct = [{ match: /^what(?: is|'s) your (?:cgpa|gpa)$/, text: `My CGPA was ${education.cgpa}.` }];
    topics.projects.direct = [{ match: /^how many projects (?:have you (?:completed|built)|did you (?:complete|build))$/, text: topics.projects.text }];
    topics.contact.direct = [{ match: /^what(?: is|'s) your e-?mail(?: address)?$/, text: `You can email me at ${data.email}.` }];

    const facts = Object.fromEntries(Object.entries(topics).map(([id, topic]) => {
        const parts = [topic.text, ...(topic.direct ?? []).map(item => item.text)];
        if (id === 'about') parts.push(...data.bio);
        return [id, [...new Set(parts)].join(' ')];
    }));

    function directAnswer(question) {
        const query = normalize(question).replace(/[?!. ]+$/, '');
        for (const [id, topic] of Object.entries(topics)) {
            const fact = topic.direct?.find(item => item.match.test(query));
            if (fact) return { answer: fact.text, topics: [id] };
        }
    }

    function portfolioAnswer(question) {
        const direct = directAnswer(question);
        if (direct) return direct;
        const query = normalize(question);
        const reply = id => ({ answer: topics[id].text, topics: [id] });
        // Prefer an explicit project, employer or skill name to broad keywords like "AI".
        const words = ' ' + query.replace(/[?!,]|\.(?=\s|$)/g, ' ') + ' ';
        const named = id => topics[id].names.some(name => words.includes(' ' + name + ' '));
        if (/\blatest internship\b/.test(query)) return reply(experience[0].id);
        if (/^do you know /.test(query) && named('skills')) return reply('skills');
        const ids = Object.keys(topics);
        const id = ids.find(key => key !== 'skills' && named(key)) ||
            ids.find(key => topics[key].match?.test(query)) || (named('skills') && 'skills');
        if (id) return reply(id);
        return {
            answer: "I couldn’t find that in my resume or portfolio. You can ask me about a project or contact me directly.",
            topics: ['contact']
        };
    }
    return { chatProfile: topics, directAnswer, portfolioAnswer, facts, name: data.name };
}

function normalize(text) {
    return text.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/’/g, "'").replace(/\s+/g, ' ');
}

// The embedded JSON keeps local file previews working without a network request.
const publicProfile = createProfile(typeof document === 'undefined'
    ? require('../portfolio.json')
    : JSON.parse(document.getElementById('portfolio-data').textContent));
const { chatProfile, directAnswer, portfolioAnswer } = publicProfile;
if (typeof module !== 'undefined') module.exports = { ...publicProfile, createProfile };
