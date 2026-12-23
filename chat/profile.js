// Public facts shared by the site and Worker. More specific local matches come first.
const chatProfile = {
    resume: {
        source: 'pdf',
        match: /\b(resume|cv|curriculum vitae|pdf)\b/,
        text: "You can view my resume as a PDF. It covers my education, internships, projects, research, and leadership."
    },
    github: {
        source: 'github',
        match: /\b(github|repositories|repos|source code)\b/,
        text: "My GitHub username is iamarghamallick. You can browse my public repositories there."
    },
    linkedin: {
        source: 'linkedin',
        match: /\blinked\s?in\b/,
        text: "You can find me on LinkedIn as Argha Mallick, under iamarghamallick."
    },
    contact: {
        source: 'contact',
        match: /\b(contact|e-?mail|reach|connect|in touch|phone|call|mobile number|message)\b/,
        text: "You can email me at contact.arghamallick@gmail.com or use the contact form on this site. For a call, please request a callback."
    },
    freelance: {
        source: 'contact',
        match: /\b(freelanc\w*|available|availability|hire|hiring|opportunit\w*|collaborat\w*)\b/,
        text: "I’m available for freelance work and open to discussing opportunities and collaborations. Email me at contact.arghamallick@gmail.com to discuss the details."
    },
    cognizant: {
        source: 'pdf',
        match: /\b(cognizant|cab booking|ride booking|programmer analyst|latest internship)\b/,
        text: "I was a Programmer Analyst Trainee at Cognizant from March to May 2026. I worked on a cab booking system built with Java, Spring Boot microservices, and Angular. I built REST APIs and connected the booking workflows to the frontend."
    },
    sabudh: {
        source: 'pdf',
        match: /\b(sabudh|rag|retrieval|langchain|langgraph|pinecone|multi[- ]?agent\w*|ai research intern)\b/,
        text: "As an AI Research Intern at Sabudh Foundation from July to December 2025, I built a multi-agent retrieval-augmented generation (RAG) system with LangGraph and LangChain. It uses Pinecone to retrieve documents and a second stage to re-rank the results."
    },
    ardent: {
        source: 'resume',
        match: /\b(ardent|computech|java developer intern)\b/,
        text: "I was a Full Stack Java Developer Intern at Ardent Computech Pvt Ltd from August to December 2025. I built Pet Paradise using Java, Servlets, JSP, JDBC, MySQL, Apache Tomcat, and MVC architecture."
    },
    edunet: {
        source: 'resume',
        match: /\b(edunet|aicte|ibm|skillsbuild)\b/,
        text: "I was an AI & ML Intern at Edunet Foundation in collaboration with AICTE from June to July 2025. I practiced machine learning algorithms and frameworks through IBM SkillsBuild."
    },
    pets: {
        source: 'projects',
        match: /\b(pet paradise|pet store|pets?)\b/,
        text: "I built Pet Paradise, a pet store management system with role-based access, inventory tracking, and customer management. I used Java, JSP, Servlets, JDBC, and MySQL."
    },
    drive: {
        source: 'projects',
        match: /\b(we\s?drive|car rental|fleet management)\b/,
        text: "I built WeDrive with Next.js, Node.js, MongoDB, and Tailwind CSS. Customers can book cars and make payments. The admin dashboard supports vehicle tracking, fleet management, and analytics."
    },
    leadership: {
        source: 'resume',
        match: /\b(leader\w*|facilitator\w*|cloud lead|gdg|community|volunteer\w*)\b/,
        text: "I served three times as a Google Cloud Arcade Facilitator from 2024 to 2026. At GDG BPPIMT, I joined the web team in 2023–24 and served as Cloud Lead in 2024–25. I was also a core web developer for TechStorm 2.25 in 2025."
    },
    arcade: {
        source: 'pdf',
        match: /\b(arcade|points calculator|badges?)\b/,
        text: "I built and deployed the Arcade Points Calculator to track Google Cloud Arcade points, game badges, and skill badges in real time. I used Next.js, React, TypeScript, Tailwind CSS, Node.js, REST APIs, and Vercel."
    },
    medicare: {
        source: 'pdf',
        match: /\b(medicare|disease|healthcare)\b/,
        text: "I built MediCare, a disease assistance project using React, Flask, Python, XGBoost, and LLM APIs. It uses symptoms and medical history as inputs for predictions."
    },
    publication: {
        source: 'publications',
        match: /\b(papers?|publish\w*|publications?|research|ieee|doi|violence|video|surveillance|anomaly|computer vision|tensorflow|opencv)\b/,
        text: "I co-authored a 2025 IEEE conference paper, “Deep Learning-Based Automated Violence Detection and Identification System for Video Surveillance Applications.” My video anomaly detection project used Python, TensorFlow, and OpenCV to identify violent activity in surveillance footage. The DOI is 10.1109/ICRCICN68210.2025.11364799."
    },
    techstorm: {
        source: 'projects',
        match: /\b(tech\s?storm|event management)\b/,
        text: "I worked on the TechStorm 2025 event management system for scheduling, attendee management, and live notifications. It used Next.js, Tailwind CSS, Apps Script, and Node.js."
    },
    gdsc: {
        source: 'projects',
        match: /\b(gdsc|google[- ]dsc|student club)\b/,
        text: "I developed the Google Developer Student Club BPPIMT website for event announcements, member registration, and shared resources using HTML, JavaScript, Bootstrap, and Apps Script."
    },
    calories: {
        source: 'projects',
        match: /\bcalories?\b/,
        text: "My Calories Burnt Predictor estimates calorie expenditure from activity type, duration, and intensity using machine learning, Python, Flask, and Streamlit."
    },
    blog: {
        source: 'projects',
        match: /\b(blog|helloargha)\b/,
        text: "I built the HelloArgha Blog with Next.js, static site generation, and Tailwind CSS. It’s a progressive web app that supports comments and social sharing."
    },
    weather: {
        source: 'projects',
        match: /\b(hello\s?weather|weather app|weather project)\b/,
        text: "I built HelloWeather, a progressive web app with city search, current conditions, hourly forecasts, and seven-day predictions using Next.js, WeatherAPI.com, and Tailwind CSS."
    },
    news: {
        source: 'projects',
        match: /\b(news bits|news aggregator|nlp)\b/,
        text: "I built News Bits using Python, NLP, Flask, and Beautiful Soup. It aggregates articles from multiple sources for a personalized news feed."
    },
    education: {
        source: 'pdf',
        match: /\b(college|degree|b\.?\s?tech|education|stud\w+|universit\w*|poddar|makaut|cgpa|gpa|graduat\w*|qualifications?)\b/,
        text: "I earned a B.Tech in Computer Science and Engineering at B. P. Poddar Institute of Management and Technology, affiliated with Maulana Abul Kalam Azad University of Technology, West Bengal. I studied there from 2022 to 2026 and graduated with an 8.80 CGPA."
    },
    school: {
        source: 'resume',
        match: /\b(school|secondary)\b/,
        text: "I attended Khardah Shibnath High School from 2012 to 2018, then studied science with computer science at Barrackpore Government High School from 2018 to 2020."
    },
    certifications: {
        source: 'resume',
        match: /\b(certificat\w*|certified|credentials?|achievements?|oracle|oci)\b/,
        text: "My portfolio reports eight certifications. I’m an Oracle Cloud Infrastructure 2025 Certified Architect Associate. Other highlights include C++, HTML/CSS/JavaScript, React, and recognition for my work as Cloud Lead."
    },
    languages: {
        source: 'skills',
        match: /\b(speak|spoken|english|bengali|hindi|human languages)\b/,
        text: "Bengali is my native language. I have full professional proficiency in English and professional working proficiency in Hindi."
    },
    location: {
        source: 'about',
        match: /\b(based|live|located|location|city|hometown|kolkata|where (are you|is argha) from)\b/,
        text: "I’m based in Kolkata, West Bengal, India."
    },
    interests: {
        source: 'about',
        match: /\b(interests?|currently learning|learning now|working on now|system design|dsa|data structures?|algorithms?|object[- ]oriented programming|oop)\b/,
        text: "My computer science skills include data structures, algorithms, object-oriented programming, and system design. I’m also exploring AI and machine learning."
    },
    ai: {
        source: 'projects',
        match: /\b(ai|ml|machine learning|deep learning|llms?|data science)\b/,
        text: "I built a multi-agent RAG system for document retrieval at Sabudh Foundation and MediCare for disease prediction. I also worked on video anomaly detection for surveillance and a machine learning app that estimates calories burned."
    },
    experience: {
        source: 'resume',
        match: /\b(experience|interns?(ships?)?|companies|employ\w*|jobs?|worked|work history|career|roles?)\b/,
        text: "I worked on full-stack development at Cognizant and Ardent Computech, document retrieval at Sabudh Foundation, and machine learning at Edunet Foundation. My most recent listed internship was at Cognizant from March to May 2026."
    },
    web: {
        source: 'skills',
        match: /\b(pwas?|progressive web apps?|jwt|jdbc|css|tailwind|rest|web development|docker|microservices?)\b/,
        text: "My web development skills include progressive web apps, Tailwind CSS, REST APIs, microservices, JWT authentication, and database access with JDBC. I also use Docker."
    },
    projects: {
        source: 'projects',
        match: /\b(projects?|built|build|portfolio|apps?|developed|created)\b/,
        text: "My portfolio lists 15 completed projects. Highlights include WeDrive for car rentals, Pet Paradise for pet store management, the Arcade Points Calculator for Google Cloud participants, and MediCare for disease prediction."
    },
    skills: {
        source: 'skills',
        match: /\b(skills?|stack|technolog\w*|tools?|languages?|programming|frameworks?|java|python|javascript|typescript|sql|mysql|mongodb|databases?|spring|angular|react|next\.?js|node\.?js|flask|full[- ]?stack|apis?|backend|frontend|cloud|devops|git|ci[ /-]?cd)\b|c\+\+/,
        text: "I work with Java, Spring Boot, Angular, React, Next.js, Node.js, Python, and Flask. My programming languages also include C++, JavaScript, TypeScript, and SQL. I use MySQL, MongoDB, Pinecone, Google Cloud, Oracle Cloud, Git, and CI/CD."
    },
    about: {
        source: 'about',
        // Match only standalone questions. Compound questions still go to the model.
        direct: [
            {
                match: /^(?:(?:(?:when|what)(?: is|'s)|what day is|tell me|can you tell me)?\s*(?:(?:your|his|argha(?: mallick)?'s) )?(?:birth ?day|b-?day|birth ?date|date of birth|dob)|when (?:were you|was (?:argha(?: mallick)?|he)) born)$/,
                text: "My birthday is on 2 December."
            },
            {
                match: /^(?:how old (?:are you|is (?:argha(?: mallick)?|he))|(?:what|which) year (?:were you|was (?:argha(?: mallick)?|he)) born|what(?: is|'s) (?:your|his|argha(?: mallick)?'s) (?:age|birth year|year of birth))$/,
                text: "I haven’t shared my birth year or age in my portfolio."
            }
        ],
        match: /\b(who (are you|is argha|is he)|about (yourself|argha|you|him)|introduce|background|bio|your name|what do you do|what does argha do)\b|^(hi|hello|hey|argha)( there| argha| mallick)?[!.?]*$/,
        text: "I’m Argha Mallick, a software engineer and Computer Science and Engineering graduate based in Kolkata, India. I build full-stack applications and I’m interested in backend engineering, cloud computing, system design, and AI."
    }
};

function directAnswer(question) {
    const query = question.trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ').replace(/[?!. ]+$/, '');
    for (const [id, topic] of Object.entries(chatProfile)) {
        const fact = topic.direct?.find(item => item.match.test(query));
        if (fact) return { answer: fact.text, topics: [id] };
    }
}

function portfolioAnswer(question) {
    const direct = directAnswer(question);
    if (direct) return direct;
    const query = question.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const topic = Object.keys(chatProfile).find(key => chatProfile[key].match.test(query));
    if (topic) return { answer: chatProfile[topic].text, topics: [topic] };
    return {
        answer: "I couldn’t find that in my resume or portfolio. You can ask me about a project or contact me directly.",
        topics: ['contact']
    };
}

// Classic script for file:// previews, CommonJS for Wrangler and Node tests.
if (typeof module !== 'undefined') module.exports = { chatProfile, directAnswer, portfolioAnswer };
