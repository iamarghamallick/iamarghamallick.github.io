// Static renderer for GitHub Pages. Requires only Node's standard library.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const file = path => new URL(path, import.meta.url);
const read = path => readFileSync(file(path), 'utf8').replace(/\r\n/g, '\n');
const template = read('_template/index.html');
const json = value => JSON.stringify(value).replaceAll('<', '\\u003c');
function escape(value) {
    if (value == null) throw new Error('Missing portfolio value');
    return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}
function https(value) {
    if (new URL(value).protocol !== 'https:') throw new Error('Expected an HTTPS link');
    return escape(value);
}
const icon = id => `<svg class="icon" aria-hidden="true" width="20" height="20"><use href="#i-${escape(id)}"></use></svg>`;
const external = 'target="_blank" rel="noopener noreferrer"';
const rows = values => Object.entries(values).map(([name, value]) =>
    `<div><dt>${escape(name)}</dt><dd>${escape(value)}</dd></div>`).join('\n');
const list = entries => entries.map(item => `<li>${escape(item)}</li>`).join('\n');
const details = (title, body) => `<details>
    <summary>${title}<span aria-hidden="true"></span></summary>
    <ul>
        ${body}
    </ul>
</details>`;

function projectCard(project, data) {
    const name = escape(project.name);
    const repo = https(`https://github.com/${data.github}/${project.repo}`);
    const paper = data.publication.project === project.id;
    const demo = project.demo && https(project.demo);
    const destination = paper ? '#publications' : demo || repo;
    const label = paper ? 'publication' : demo ? 'demo' : 'source code';
    const cover = project.image
        ? `<img src="images/projects/${escape(project.image)}.webp" alt="${escape(project.alt)}" width="880" height="495" loading="lazy" decoding="async">`
        : icon(project.icon);
    let action = '';
    if (paper) action = `<a href="#publications" aria-label="${name} publication">View paper ${icon('down')}</a>`;
    else if (demo) action = `<a href="${demo}" ${external} aria-label="${name} live demo">Live demo ${icon('arrow')}</a>`;
    return `<article class="project" data-group="${escape(project.group)}"${project.featured ? ' data-featured' : ''}>
    <a class="cover ${escape(project.cover)}" href="${destination}"${paper ? '' : ' ' + external} aria-label="${name} ${label}">
        ${cover}
    </a>
    <div class="project-body">
        <h3>${name}</h3>
        <p>${escape(project.description)}</p>
        <ul class="tags" aria-label="Technologies">${list(project.tags).replaceAll('\n', '')}</ul>
        <div class="project-links">
            <a href="${repo}" ${external} aria-label="${name} on GitHub">${icon('github')} GitHub</a>
            ${action}
        </div>
    </div>
</article>`;
}

export function render(data) {
    const { education: edu, location, publication: paper, facilitator, experience, projects } = data;
    const url = template.match(/rel="canonical" href="([^"]+)"/)[1];
    const city = [location.city, location.country].join(', ');
    const address = [location.city, location.region, location.country].join(', ');
    const title = `${data.name} | ${data.role} & ${data.specialty}`;
    const description = `${data.name}, ${data.role} in ${location.city}. ${data.intro}`;
    const github = `https://github.com/${data.github}`;
    const linkedin = `https://www.linkedin.com/in/${data.linkedin}`;
    const author = data.name.split(' ');
    const schema = {
        '@context': 'https://schema.org', '@type': 'ProfilePage', url, name: title, description,
        mainEntity: {
            '@type': 'Person', '@id': url + '#argha', name: data.name, alternateName: data.github,
            jobTitle: data.role, url, image: url + 'images/profile-photo.png',
            homeLocation: { '@type': 'Place', name: address },
            alumniOf: { '@type': 'CollegeOrUniversity', name: edu.college },
            knowsAbout: [...new Set(data.skills.flatMap(skill => skill.items))], sameAs: [github, linkedin]
        },
        mentions: {
            '@type': 'ScholarlyArticle', name: paper.title,
            url: 'https://doi.org/' + paper.doi, author: { '@id': url + '#argha' }
        }
    };
    const major = edu.field.split(' ').filter(word => word !== 'and').map(word => word[0]).join('');
    const values = {
        title: escape(title), description: escape(description), name: escape(data.name),
        imageAlt: escape(`${data.name}, ${data.role.toLowerCase()} in ${city}`),
        data: json(data), schema: json(schema), firstName: escape(author[0]),
        availability: escape(data.availability), role: escape(data.role), intro: escape(data.intro),
        resume: https(data.resume), github: https(github), linkedin: https(linkedin),
        email: escape(data.email), location: escape(city), projectCount: projects.length,
        projects: projects.map(project => projectCard(project, data)).join('\n'),
        facts: rows({
            'Based in': address, Degree: `${edu.degree} in ${major}, ${edu.graduation}`, Birthday: data.birthday
        }),
        bio: data.bio.map(p => `<p>${escape(p)}</p>`).join('\n'),
        stats: rows({
            'Projects completed': data.projectsCompleted, Certifications: data.certificationsEarned,
            'Arcade Facilitator': facilitator.terms + '×'
        }),
        skills: data.skills.map(skill => `<div>
    ${icon(skill.icon)}
    <h3>${escape(skill.name)}</h3>
    <p>${escape(skill.items.join(', '))}</p>
</div>`).join('\n'),
        languages: Object.entries(data.languages).map(([name, level]) =>
            `<p><strong>${escape(name)}</strong> ${escape(level)}</p>`).join('\n'),
        experience: experience.map(job => `<li>
    <span>${escape(job.period.replace(/\b([A-Za-z]{3})[a-z]+/g, '$1'))}</span>
    <h3>${escape(job.role)}</h3>
    <strong>${escape(job.company)}</strong>
    <p>${escape(job.summary)}</p>
</li>`).join('\n'),
        education: details('Education', `<li><strong>${escape(edu.degree)} in ${escape(edu.field)}</strong><br>
            ${escape(edu.college)}, affiliated with ${escape(edu.university)} · ${escape(edu.start)}–${escape(edu.graduation)} · CGPA ${escape(edu.cgpa)}</li>
        ${list(edu.schools)}`),
        leadership: details('Leadership &amp; community', list([
            `${facilitator.terms}× ${facilitator.role} · ${facilitator.period}`, ...data.leadership
        ])),
        certifications: details('Selected certifications', list(data.certifications)),
        paperYear: escape(paper.year), paperTitle: escape(paper.title), paperSummary: escape(paper.summary),
        doi: escape(paper.doi), venue: escape(paper.venue), author: escape(`${author[0][0]}. ${author.at(-1)}`),
        recentEmployer: escape(experience[0].company)
    };
    return template.replace(/( *)\{\{(\w+)\}\}/g, (_, spaces, key) => {
        if (!Object.hasOwn(values, key)) throw new Error('Unknown template field ' + key);
        return spaces + String(values[key]).replaceAll('\n', '\n' + spaces);
    }).replace(/ +$/gm, '').trimEnd() + '\n';
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
    const html = render(JSON.parse(read('portfolio.json')));
    if (process.argv.includes('--check')) {
        if (read('index.html') !== html) throw new Error('Run node build.mjs to refresh index.html');
        console.log('index.html matches portfolio.json and the template.');
    } else {
        writeFileSync(file('index.html'), html, 'utf8');
        console.log('Generated index.html from portfolio.json.');
    }
}
