export const site = {
  name: 'Othmane Hamadellah',
  location: 'Béni Mellal, Morocco',
  email: 'hamadellahotman13@gmail.com',
  phone: '+212 688082991',
  languages: ['Arabic', 'French', 'English'],
  github: 'https://github.com/Hamadellah',
  linkedin: 'https://www.linkedin.com/in/othmane-hamadellah-83924b310',
};

export const nav = ['Home', 'About', 'Skills', 'Projects', 'Journey', 'Contact'];

export const skills = [
  ['Frontend', 'layout', 'HTML5, CSS3, JavaScript, React, Responsive design, Tailwind CSS, Bootstrap'],
  ['Backend', 'code', 'PHP, Laravel, MySQL, REST APIs, OOP, MVC, Authentication'],
  ['Database', 'database', 'MySQL, SQL, Database design, SQLite, Firebase'],
  ['Networking', 'network', 'LAN, WAN, VPN, VLAN, TCP/IP, Network administration'],
  ['Systems', 'server', 'Windows Server, Linux, VMware, Hyper-V, VirtualBox'],
  ['Tools', 'terminal', 'Git, GitHub, VS Code, Postman, Docker'],
];

export const process = [
  ['Discover the idea', 'Define the problem, who it affects, and what a useful first release should do.'],
  ['Plan the architecture', 'Map the data, APIs, and infrastructure before committing to an implementation.'],
  ['Design the interface', 'Sketch the core flows and make the interface work at real screen sizes.'],
  ['Develop the application', 'Connect the front end to the back end and build the features in pieces that can be tested.'],
  ['Test, optimize and deploy', 'Check real workflows, improve performance, and make the release reproducible.'],
];

const repository = (name) => `${site.github}/${name}`;

export const projects = [
  {
    name: 'PharmaFEFO', subtitle: 'Pharmaceutical stock management', category: 'Operations', color: '#b1edd5',
    stack: ['PHP', 'MySQL', 'PDO', 'Bootstrap'], status: 'Source available', repo: repository('parmaciefefo'),
    description: 'Pharmacy inventory that moves the earliest-expiring batch first, with alerts, returns, and loss tracking.',
    details: 'An MVC application that follows First Expired, First Out (FEFO). It tracks medicines and their batches, records stock movements, flags approaching expirations, and reports expired-product losses.',
    preview: { label: 'Inventory / Batches', rows: ['Batch register', 'Expiry alerts', 'Stock movements'], glyph: '✚' },
  },
  {
    name: 'BDE Events', subtitle: 'Student event management', category: 'Platforms', color: '#c4b0ff',
    stack: ['Laravel', 'React', 'MySQL', 'Sanctum', 'Docker'], status: 'Source available', repo: repository('bde-events-monorepo'),
    description: 'A platform for student events, seat reservations, capacity tracking, and digital tickets.',
    details: 'The Laravel API separates staff and student permissions. Staff manage events and capacity; students browse events, reserve places, and access their tickets in the React interface.',
    preview: { label: 'Events / Reservations', rows: ['Upcoming events', 'Seat reservations', 'Digital tickets'], glyph: '◇' },
  },
  {
    name: 'InService', subtitle: 'Service marketplace', category: 'Platforms', color: '#a8ceff',
    stack: ['Laravel', 'React', 'MySQL', 'Sanctum', 'Docker'], status: 'Live frontend', repo: repository('InService'),
    demo: 'https://inservice-frontend-db5f4e55534d.herokuapp.com/', screenshot: '/inservice.webp',
    description: 'A marketplace where clients find technicians, request services, and track interventions.',
    details: 'Clients can search services and manage requests. Technicians have a workspace for managing services, availability, and incoming requests. The public link opens the deployed frontend.',
  },
  {
    name: 'ElectroAyoub', subtitle: 'Electronics e-commerce', category: 'Commerce', color: '#ffb891',
    stack: ['React', 'Laravel', 'MySQL', 'Tailwind CSS'], status: 'Live storefront',
    demo: 'https://electroayoub.vercel.app/',
    description: 'A Moroccan electronics storefront with guest checkout and order tracking.',
    details: 'The French-language storefront lists prices in Moroccan dirhams and lets shoppers order without an account or online payment. A Laravel REST API supports the storefront and an admin dashboard for managing products, inventory, and orders.',
    preview: { label: 'Storefront / Catalog', rows: ['Electronics catalog', 'Guest checkout', 'Order tracking'], glyph: '↗' },
  },
  {
    name: 'Industria', subtitle: 'Industrial e-commerce', category: 'Commerce', color: '#9bb7ff',
    stack: ['React', 'Laravel', 'MySQL'], status: 'Live storefront', repo: repository('projecte-industria'),
    demo: 'https://projecte-industria.vercel.app/', screenshot: '/industria.webp',
    description: 'An e-commerce storefront for well-drilling machinery, pumps, and industrial equipment.',
    details: 'A React storefront presents the equipment range alongside a Laravel backend. The demo opens the public catalog; no checkout or payment claims are made.',
  },
  {
    name: 'EduSync', subtitle: 'Education database design', category: 'Data', color: '#f5cb87',
    stack: ['SQL', 'Relational design'], status: 'Schema only', repo: repository('EduSync'),
    description: 'A relational schema for academic roles, users, classes, courses, students, and enrollments.',
    details: 'The repository publishes the database structure. It does not document a deployed application or a web interface.',
    preview: { label: 'Database / Schema', rows: ['Roles and users', 'Classes and courses', 'Student enrollments'], glyph: '▤' },
  },
];

export const journey = [
  ['2025–2026', 'Education', 'PHP Web Development Specialization', 'ENAA — École Numérique Ahmed Al Hansali', 'Advanced PHP web development, building on the full-stack foundations from the ISTA program.'],
  ['2022–2024', 'Education', 'Specialized Diploma in Digital Infrastructure', 'ISTA NTIC Béni Mellal — Systems and Networks', 'Studies in networking, systems administration, virtualization, and web development.'],
  ['2023', 'Academy coursework', 'CCNAv7: Introduction to Networks', 'Cisco Networking Academy', 'OSI and TCP/IP models, IPv4 and IPv6 addressing, Ethernet, and routing and switching fundamentals.'],
  ['2023', 'Academy coursework', 'CCNAv7: Enterprise Networking, Security & Automation', 'Cisco Networking Academy', 'Enterprise routing, access control, VPNs, network security, and automation fundamentals.'],
];
