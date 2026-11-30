/**
 * Mirror of PostgreSQL academic curriculum tables (026_student_academic_profile.sql)
 * with identical field names so frontend fallback and backend SQL stay 1:1.
 * Curriculum is pure data — never hardcoded in JSX.
 */

export const ACADEMIC_CONFIG = {
  ACTIVE_SY: '2026-2027',
  GRADE12_STRENGTHENED: false,
};

export const EDUCATION_LEVELS = [
  { code: 'ELEM', name: 'Elementary', sort: 1 },
  { code: 'JHS', name: 'Junior High School', sort: 2 },
  { code: 'SHS', name: 'Senior High School', sort: 3 },
  { code: 'COLLEGE', name: 'College', sort: 4 },
];

export const CURRICULUM_VERSIONS = [
  { id: 1, code: 'MATATAG', label: 'DepEd MATATAG Curriculum (Grades 1–9)', effective_sy: '2026-2027' },
  { id: 2, code: 'BEC2016', label: 'DepEd K to 12 BEC 2016 (Grade 10 until SY 2027-2028)', effective_sy: '2026-2027' },
  { id: 3, code: 'SHS_STRENGTHENED', label: 'DepEd Strengthened SHS Curriculum', effective_sy: '2026-2027' },
  { id: 4, code: 'CHED_2026', label: 'LCCB College CHED Curriculum', effective_sy: '2026-2027' },
];

export const DEPARTMENTS = [
  { code: 'SBIT', name: 'School of Business & Information Technology' },
  { code: 'SHTM', name: 'School of Hospitality & Tourism Management' },
  { code: 'SARFAID', name: 'School of Architecture, Fine Arts & Interior Design' },
  { code: 'SSLATE', name: 'School of Sciences, Liberal Arts & Teacher Education' },
];

export const PROGRAMS = [
  // SBIT
  { id: 1, department_code: 'SBIT', name: 'BSBA – Human Resource Management', years: 4 },
  { id: 2, department_code: 'SBIT', name: 'BSBA – Marketing Management', years: 4 },
  { id: 3, department_code: 'SBIT', name: 'BS Information Technology', years: 4 },
  { id: 4, department_code: 'SBIT', name: 'BS Entertainment & Multimedia Computing', years: 4 },
  { id: 5, department_code: 'SBIT', name: 'Bachelor of Library & Information Science (BLIS)', years: 4 },
  // SHTM
  { id: 6, department_code: 'SHTM', name: 'BS Hospitality Management', years: 4 },
  { id: 7, department_code: 'SHTM', name: 'BS Hospitality Management – Culinary Arts', years: 4 },
  { id: 8, department_code: 'SHTM', name: 'BS Tourism Management', years: 4 },
  // SARFAID
  { id: 9, department_code: 'SARFAID', name: 'BS Architecture', years: 5 },
  { id: 10, department_code: 'SARFAID', name: 'BS Interior Design', years: 4 },
  { id: 11, department_code: 'SARFAID', name: 'BFA – Advertising Arts', years: 4 },
  { id: 12, department_code: 'SARFAID', name: 'BFA – Digital Media Arts', years: 4 },
  { id: 13, department_code: 'SARFAID', name: 'BFA – Industrial Design', years: 4 },
  { id: 14, department_code: 'SARFAID', name: 'BFA – Studio Arts', years: 4 },
  { id: 15, department_code: 'SARFAID', name: 'BFA – Fashion Design', years: 4 },
  // SSLATE
  { id: 16, department_code: 'SSLATE', name: 'BS Psychology', years: 4 },
  { id: 17, department_code: 'SSLATE', name: 'BA English Language Studies', years: 4 },
  { id: 18, department_code: 'SSLATE', name: 'Bachelor of Elementary Education (BEEd)', years: 4 },
  { id: 19, department_code: 'SSLATE', name: 'BSEd – English', years: 4 },
  { id: 20, department_code: 'SSLATE', name: 'BSEd – Filipino', years: 4 },
  { id: 21, department_code: 'SSLATE', name: 'BSEd – Mathematics', years: 4 },
  { id: 22, department_code: 'SSLATE', name: 'BSEd – Science', years: 4 },
];

export const SHS_CLUSTERS = [
  { id: 1, track: 'ACADEMIC', name: 'Arts, Social Sciences, and Humanities' },
  { id: 2, track: 'ACADEMIC', name: 'Science, Technology, Engineering, and Mathematics (STEM)' },
  { id: 3, track: 'ACADEMIC', name: 'Sports, Health, and Wellness' },
  { id: 4, track: 'ACADEMIC', name: 'Business and Entrepreneurship' },
  { id: 5, track: 'ACADEMIC', name: 'Field Experience' },
  { id: 6, track: 'TECHPRO', name: 'Aesthetic, Wellness, and Human Care' },
  { id: 7, track: 'TECHPRO', name: 'Agri-Fishery Business and Food Innovation' },
  { id: 8, track: 'TECHPRO', name: 'Artisanry and Creative Enterprise' },
  { id: 9, track: 'TECHPRO', name: 'Automotive and Small Engine Technologies' },
  { id: 10, track: 'TECHPRO', name: 'Construction and Building Technologies' },
  { id: 11, track: 'TECHPRO', name: 'Creative Arts and Design Technologies' },
  { id: 12, track: 'TECHPRO', name: 'Hospitality and Tourism' },
  { id: 13, track: 'TECHPRO', name: 'Industrial Technologies' },
  { id: 14, track: 'TECHPRO', name: 'ICT Support and Computer Programming Technologies' },
  { id: 15, track: 'TECHPRO', name: 'Maritime Transport' },
];

// Build normalized curriculum_subjects + curriculum_entries once from declarative data tables.
const subjectIdByName = new Map();
export const CURRICULUM_SUBJECTS = [];
export const CURRICULUM_ENTRIES = [];

function ensureSubject(name) {
  if (!subjectIdByName.has(name)) {
    const id = CURRICULUM_SUBJECTS.length + 1;
    subjectIdByName.set(name, id);
    CURRICULUM_SUBJECTS.push({ id, name });
  }
  return subjectIdByName.get(name);
}

function addEntries({ version_id, level_code, year_level, semester = null, program_id = null, cluster_id = null, kind = 'core', subjects }) {
  subjects.forEach((name, idx) => {
    CURRICULUM_ENTRIES.push({
      id: CURRICULUM_ENTRIES.length + 1,
      version_id,
      level_code,
      year_level,
      semester,
      program_id,
      cluster_id,
      subject_id: ensureSubject(name),
      kind,
      sort: idx + 1,
    });
  });
}

// Elementary (MATATAG, version_id = 1)
addEntries({ version_id: 1, level_code: 'ELEM', year_level: 1, subjects: ['Language', 'Reading and Literacy', 'Mathematics', 'Makabansa', 'Good Manners and Right Conduct (GMRC)'] });
addEntries({ version_id: 1, level_code: 'ELEM', year_level: 2, subjects: ['Filipino', 'English', 'Mathematics', 'Makabansa', 'Good Manners and Right Conduct (GMRC)'] });
addEntries({ version_id: 1, level_code: 'ELEM', year_level: 3, subjects: ['Filipino', 'English', 'Mathematics', 'Science', 'Makabansa', 'Good Manners and Right Conduct (GMRC)'] });
for (const g of [4, 5, 6]) {
  addEntries({
    version_id: 1,
    level_code: 'ELEM',
    year_level: g,
    subjects: ['Filipino', 'English', 'Mathematics', 'Science', 'Araling Panlipunan', 'Music and Arts', 'Physical Education and Health', 'Edukasyong Pantahanan at Pangkabuhayan (EPP)', 'Good Manners and Right Conduct (GMRC)'],
  });
}

// JHS Grades 7–9 (MATATAG, version_id = 1) & Grade 10 (BEC2016, version_id = 2)
for (const g of [7, 8, 9]) {
  addEntries({
    version_id: 1,
    level_code: 'JHS',
    year_level: g,
    subjects: ['Filipino', 'English', 'Mathematics', 'Science', 'Araling Panlipunan', 'Music and Arts', 'Physical Education and Health', 'Technology and Livelihood Education (TLE)', 'Values Education'],
  });
}
addEntries({
  version_id: 2,
  level_code: 'JHS',
  year_level: 10,
  subjects: ['Filipino', 'English', 'Mathematics', 'Science', 'Araling Panlipunan', 'MAPEH', 'Edukasyon sa Pagpapakatao', 'Technology and Livelihood Education (TLE)'],
});

// SHS Grade 11 Core (Strengthened SHS, version_id = 3)
addEntries({
  version_id: 3,
  level_code: 'SHS',
  year_level: 11,
  kind: 'core',
  subjects: [
    'Effective Communication / Mabisang Komunikasyon',
    'Life and Career Skills',
    'General Mathematics',
    'General Science',
    'Pag-aaral ng Kasaysayan at Lipunang Pilipino',
  ],
});

const SHS_ELECTIVES_BY_CLUSTER = {
  1: [
    'Citizenship and Civic Engagement',
    'Contemporary Literature 1 and 2',
    'Creative Composition 1 and 2 (Malikhaing Pagsulat)',
    'Introduction to the Philosophy of the Human Person',
    'Philippine Politics and Governance',
    'The Social Sciences in Theory and Practice',
    'Leadership and Management in the Arts',
  ],
  2: [
    'Finite Mathematics 1 and 2',
    'Biology 1 and 2',
    'Chemistry 1 and 2',
    'Earth and Space Science 1 and 2',
    'Physics 1 and 2',
  ],
  3: [
    'Exercise and Sports Programming',
    'Introduction to Human Movement',
    'Safety and First Aid',
    'Sports Activity Management',
    'Sports Coaching',
    'Sports Officiating',
  ],
  4: [
    'Basic Accounting',
    'Business Finance and Income Taxation',
    'Business Economics',
    'Introduction to Organization and Management',
    'Contemporary Marketing',
    'Entrepreneurship',
  ],
  5: [
    'Field Exposure (in-campus and off-campus)',
    'Work Immersion',
  ],
};

for (const g of [11, 12]) {
  for (const [cid, list] of Object.entries(SHS_ELECTIVES_BY_CLUSTER)) {
    addEntries({ version_id: 3, level_code: 'SHS', year_level: g, cluster_id: Number(cid), kind: 'elective', subjects: list });
  }
  for (const cluster of SHS_CLUSTERS.filter((c) => c.track === 'TECHPRO')) {
    addEntries({
      version_id: 3,
      level_code: 'SHS',
      year_level: g,
      cluster_id: cluster.id,
      kind: 'elective',
      subjects: ['TODO: TechPro cluster electives (per DepEd Strengthened SHS guide)'],
    });
  }
}

// College Shared CHED General Education (Years 1 & 2, program_id = null, version_id = 4)
addEntries({ version_id: 4, level_code: 'COLLEGE', year_level: 1, semester: 1, subjects: ['Understanding the Self', 'Readings in Philippine History', 'Mathematics in the Modern World', 'Purposive Communication', 'Physical Education 1', 'NSTP 1'] });
addEntries({ version_id: 4, level_code: 'COLLEGE', year_level: 1, semester: 2, subjects: ['The Contemporary World', 'Art Appreciation', 'Science, Technology, and Society', 'Physical Education 2', 'NSTP 2'] });
addEntries({ version_id: 4, level_code: 'COLLEGE', year_level: 2, semester: 1, subjects: ['Ethics', 'Physical Education 3'] });
addEntries({ version_id: 4, level_code: 'COLLEGE', year_level: 2, semester: 2, subjects: ['The Life and Works of Rizal', 'Physical Education 4'] });

// College Program-specific majors (mirrors db/seed/college_curriculum.csv)
const COLLEGE_MAJORS = [
  [1, 1, 1, ['Basic Microeconomics']], [1, 1, 2, ['Financial Accounting and Reporting']],
  [1, 2, 1, ['Human Resource Management']], [1, 2, 2, ['Administrative and Office Management']],
  [1, 3, 1, ['Recruitment and Selection', 'Training and Development']], [1, 3, 2, ['Compensation Administration', 'Labor Relations and Negotiations']],
  [1, 4, 1, ['Strategic Human Resource Management', 'Business Research']], [1, 4, 2, ['HR Practicum / Internship']],

  [2, 1, 1, ['Basic Microeconomics']], [2, 1, 2, ['Principles of Marketing']],
  [2, 2, 1, ['Consumer Behavior']], [2, 2, 2, ['Professional Salesmanship']],
  [2, 3, 1, ['Marketing Research', 'Advertising and Brand Management']], [2, 3, 2, ['Retail and Distribution Management', 'Digital Marketing']],
  [2, 4, 1, ['Strategic Marketing Management']], [2, 4, 2, ['Marketing Practicum / Internship']],

  [3, 1, 1, ['Introduction to Computing', 'Computer Programming 1']], [3, 1, 2, ['Computer Programming 2', 'Discrete Mathematics']],
  [3, 2, 1, ['Data Structures and Algorithms', 'Information Management']], [3, 2, 2, ['Object-Oriented Programming', 'Web Systems and Technologies']],
  [3, 3, 1, ['Systems Analysis and Design', 'Networking 1']], [3, 3, 2, ['Information Assurance and Security', 'Application Development and Emerging Technologies']],
  [3, 4, 1, ['Capstone Project 1', 'System Administration and Maintenance']], [3, 4, 2, ['Capstone Project 2', 'IT Practicum / OJT']],

  [4, 1, 1, ['Introduction to Computing', 'Computer Programming 1']], [4, 1, 2, ['Drawing and Visual Design', 'Computer Programming 2']],
  [4, 2, 1, ['2D Animation and Digital Illustration']], [4, 2, 2, ['3D Modeling and Texturing']],
  [4, 3, 1, ['Game Design and Development 1']], [4, 3, 2, ['Audio-Video Production and Compositing']],
  [4, 4, 1, ['EMC Capstone Project 1']], [4, 4, 2, ['EMC Capstone Project 2 & Internship']],

  [5, 1, 1, ['Introduction to Library and Information Science']], [5, 1, 2, ['Collection Management of Information Resources']],
  [5, 2, 1, ['Organization of Information Resources 1 (Cataloging)']], [5, 2, 2, ['Information Sources and Services']],
  [5, 3, 1, ['Indexing and Abstracting']], [5, 3, 2, ['Digital Libraries and Information Systems']],
  [5, 4, 1, ['Library Management and Administration']], [5, 4, 2, ['Library Practicum']],

  [6, 1, 1, ['Macro Perspective of Tourism and Hospitality']], [6, 1, 2, ['Risk Management as Applied to Safety Security and Sanitation']],
  [6, 2, 1, ['Kitchen Essentials and Basic Food Preparation']], [6, 2, 2, ['Fundamentals in Lodging Operations']],
  [6, 3, 1, ['Food and Beverage Service Operations']], [6, 3, 2, ['Applied Business Tools and Technologies in Hospitality']],
  [6, 4, 1, ['Strategic Management in Hospitality']], [6, 4, 2, ['Hospitality Practicum / OJT']],

  [7, 1, 1, ['Macro Perspective of Tourism and Hospitality']], [7, 1, 2, ['Food Safety Hygiene and Sanitation']],
  [7, 2, 1, ['Culinary Fundamentals and Knife Skills']], [7, 2, 2, ['Baking and Pastry Arts']],
  [7, 3, 1, ['International and Asian Cuisine']], [7, 3, 2, ['Garde Manger and Menu Engineering']],
  [7, 4, 1, ['Culinary Entrepreneurship and Kitchen Management']], [7, 4, 2, ['Culinary Practicum / OJT']],

  [8, 1, 1, ['Macro Perspective of Tourism and Hospitality']], [8, 1, 2, ['Philippine Culture and Tourism Geography']],
  [8, 2, 1, ['Global Culture and Tourism Geography']], [8, 2, 2, ['Transportation Management and Tour Guiding']],
  [8, 3, 1, ['Tour and Travel Management']], [8, 3, 2, ['Sustainable Tourism and Events Management']],
  [8, 4, 1, ['Tourism Policy Planning and Development']], [8, 4, 2, ['Tourism Practicum / OJT']],

  [9, 1, 1, ['Architectural Design 1 (Introduction to Design)', 'Architectural Graphics and Visual Techniques 1']],
  [9, 1, 2, ['Architectural Design 2 (Creative Design Fundamentals)', 'History of Architecture 1']],
  [9, 2, 1, ['Architectural Design 3 (Creative Design in Architectural Interiors)', 'Building Technology 1 (Building Materials)']],
  [9, 2, 2, ['Architectural Design 4 (Space Planning 1)', 'Theory of Architecture 1']],
  [9, 3, 1, ['Architectural Design 5 (Space Planning 2)', 'Building Utilities 1 (Plumbing and Sanitary Systems)']],
  [9, 3, 2, ['Architectural Design 6 (Site Development Planning)', 'Computer-Aided Design and Drafting (CADD)']],
  [9, 4, 1, ['Architectural Design 7 (Community Architecture and Urban Design)', 'Professional Practice 1 (Laws Affecting Architecture)']],
  [9, 4, 2, ['Architectural Design 8 (Design of Complex Structures)', 'Research Methods for Architecture']],
  [9, 5, 1, ['Architectural Design 9 (Thesis Research Writing)']], [9, 5, 2, ['Architectural Design 10 (Thesis Research Application)']],

  [10, 1, 1, ['Interior Design 1 (Design Fundamentals)']], [10, 1, 2, ['Interior Graphics and Perspective Drawing']],
  [10, 2, 1, ['Interior Materials and Construction']], [10, 2, 2, ['History of Interiors and Furniture']],
  [10, 3, 1, ['Residential and Commercial Interior Design']], [10, 3, 2, ['Lighting Acoustics and Building Systems']],
  [10, 4, 1, ['Interior Design Thesis 1']], [10, 4, 2, ['Interior Design Thesis 2 & Apprenticeship']],

  [11, 1, 1, ['Drawing 1 (Fundamentals of Drawing)']], [11, 1, 2, ['Color Theory and 2D Design']],
  [11, 2, 1, ['Typography and Layout Design']], [11, 2, 2, ['Advertising Photography and Copywriting']],
  [11, 3, 1, ['Brand Identity and Packaging Design']], [11, 3, 2, ['Integrated Advertising Campaigns']],
  [11, 4, 1, ['Advertising Thesis 1']], [11, 4, 2, ['Advertising Thesis 2 & Portfolio']],

  [12, 1, 1, ['Drawing 1 (Fundamentals of Drawing)']], [12, 1, 2, ['Digital Imaging and Vector Graphics']],
  [12, 2, 1, ['Motion Graphics and Video Editing']], [12, 2, 2, ['Interactive UI and Web Media']],
  [12, 3, 1, ['3D Digital Modeling and Animation']], [12, 3, 2, ['Digital Storytelling and Visual Effects']],
  [12, 4, 1, ['Digital Media Thesis 1']], [12, 4, 2, ['Digital Media Thesis 2 & Portfolio']],

  [13, 1, 1, ['Drawing 1 (Fundamentals of Drawing)']], [13, 1, 2, ['3D Form Studies and Prototyping']],
  [13, 2, 1, ['Ergonomics and Human Factors']], [13, 2, 2, ['Materials and Manufacturing Processes']],
  [13, 3, 1, ['Product Design Studio 1']], [13, 3, 2, ['CAD Modeling for Industrial Design']],
  [13, 4, 1, ['Industrial Design Thesis 1']], [13, 4, 2, ['Industrial Design Thesis 2 & Internship']],

  [14, 1, 1, ['Drawing 1 (Fundamentals of Drawing)']], [14, 1, 2, ['Color Theory and Painting Fundamentals']],
  [14, 2, 1, ['Figure Drawing and Anatomy']], [14, 2, 2, ['Sculpture and Printmaking']],
  [14, 3, 1, ['Advanced Painting and Mixed Media']], [14, 3, 2, ['Art Criticism and Curatorial Practice']],
  [14, 4, 1, ['Studio Arts Thesis 1']], [14, 4, 2, ['Studio Arts Thesis 2 & Exhibition']],

  [15, 1, 1, ['Fashion Illustration and Drawing']], [15, 1, 2, ['Textiles and Pattern Drafting 1']],
  [15, 2, 1, ['Garment Construction and Draping']], [15, 2, 2, ['History of Costume and Fashion']],
  [15, 3, 1, ['Apparel Design Studio and Collection Development']], [15, 3, 2, ['Fashion Merchandising and Marketing']],
  [15, 4, 1, ['Fashion Design Thesis 1']], [15, 4, 2, ['Fashion Design Thesis 2 & Runway Portfolio']],

  [16, 1, 1, ['Introduction to Psychology']], [16, 1, 2, ['Psychological Statistics']],
  [16, 2, 1, ['Developmental Psychology', 'Theories of Personality']], [16, 2, 2, ['Experimental Psychology', 'Biopsychology']],
  [16, 3, 1, ['Abnormal Psychology', 'Psychological Assessment']], [16, 3, 2, ['Industrial / Organizational Psychology', 'Social Psychology']],
  [16, 4, 1, ['Research in Psychology 1']], [16, 4, 2, ['Research in Psychology 2 & Practicum']],

  [17, 1, 1, ['Introduction to the English Language System']], [17, 1, 2, ['Theories of Language and Language Acquisition']],
  [17, 2, 1, ['English Phonology and Morphology']], [17, 2, 2, ['English Syntax and Semantics']],
  [17, 3, 1, ['Discourse Analysis and Pragmatics']], [17, 3, 2, ['Stylistics and Technical Writing']],
  [17, 4, 1, ['Language Research 1']], [17, 4, 2, ['Language Research 2 & Practicum']],

  [18, 1, 1, ['The Child and Adolescent Learners and Learning Principles']], [18, 1, 2, ['The Teaching Profession']],
  [18, 2, 1, ['Facilitating Learner-Centered Teaching']], [18, 2, 2, ['Assessment in Learning 1']],
  [18, 3, 1, ['Teaching Math and Science in the Elementary Grades']], [18, 3, 2, ['Teaching English and Filipino in the Elementary Grades']],
  [18, 4, 1, ['Field Study 1 and 2']], [18, 4, 2, ['Teaching Internship']],

  [19, 1, 1, ['The Child and Adolescent Learners and Learning Principles']], [19, 1, 2, ['Introduction to Linguistics']],
  [19, 2, 1, ['Structure of English']], [19, 2, 2, ['Survey of Philippine and Afro-Asian Literature']],
  [19, 3, 1, ['Teaching and Assessment of Grammar and Literature']], [19, 3, 2, ['Language Education Research']],
  [19, 4, 1, ['Field Study 1 and 2']], [19, 4, 2, ['Teaching Internship']],

  [20, 1, 1, ['The Child and Adolescent Learners and Learning Principles']], [20, 1, 2, ['Introduksyon sa Pag-aaral ng Wika']],
  [20, 2, 1, ['Estruktura ng Wikang Filipino']], [20, 2, 2, ['Panitikan ng Pilipinas']],
  [20, 3, 1, ['Pagtuturo at Pagtataya sa Makrong Kasanayang Pangwika']], [20, 3, 2, ['Pananaliksik sa Edukasyong Pangwika']],
  [20, 4, 1, ['Field Study 1 and 2']], [20, 4, 2, ['Teaching Internship']],

  [21, 1, 1, ['The Child and Adolescent Learners and Learning Principles']], [21, 1, 2, ['College and Advanced Algebra']],
  [21, 2, 1, ['Trigonometry and Analytic Geometry']], [21, 2, 2, ['Calculus 1 and Probability']],
  [21, 3, 1, ['Linear Algebra and Abstract Algebra']], [21, 3, 2, ['Principles and Strategies in Teaching Mathematics']],
  [21, 4, 1, ['Field Study 1 and 2']], [21, 4, 2, ['Teaching Internship']],

  [22, 1, 1, ['The Child and Adolescent Learners and Learning Principles']], [22, 1, 2, ['Inorganic and Organic Chemistry']],
  [22, 2, 1, ['General Biology and Genetics']], [22, 2, 2, ['Electricity Magnetism and Optics']],
  [22, 3, 1, ['Earth Science and Astronomy']], [22, 3, 2, ['The Teaching of Science']],
  [22, 4, 1, ['Field Study 1 and 2']], [22, 4, 2, ['Teaching Internship']],
];

for (const [program_id, year_level, semester, subjects] of COLLEGE_MAJORS) {
  addEntries({ version_id: 4, level_code: 'COLLEGE', year_level, semester, program_id, kind: 'core', subjects });
}

export const DEFAULT_ACADEMIC_CATALOG = {
  config: ACADEMIC_CONFIG,
  education_levels: EDUCATION_LEVELS,
  departments: DEPARTMENTS,
  programs: PROGRAMS,
  shs_clusters: SHS_CLUSTERS,
  curriculum_versions: CURRICULUM_VERSIONS,
  curriculum_subjects: CURRICULUM_SUBJECTS,
  curriculum_entries: CURRICULUM_ENTRIES,
};

/**
 * Clears dependent fields whenever level_code changes so stale SHS/College fields never persist.
 */
export function sanitizeAcademicProfile(draft) {
  const level_code = String(draft?.level_code || '').toUpperCase();
  const year_level = Number(draft?.year_level) || null;
  if (level_code === 'ELEM' || level_code === 'JHS') {
    return {
      level_code,
      year_level,
      track: null,
      primary_cluster_id: null,
      extra_cluster_ids: [],
      department_code: null,
      program_id: null,
    };
  }
  if (level_code === 'SHS') {
    const primary_cluster_id = Number(draft?.primary_cluster_id) || null;
    const extra_cluster_ids = [...new Set(
      (draft?.extra_cluster_ids || []).map(Number).filter((id) => id > 0 && id !== primary_cluster_id),
    )];
    return {
      level_code,
      year_level,
      track: draft?.track || null,
      primary_cluster_id,
      extra_cluster_ids,
      department_code: null,
      program_id: null,
    };
  }
  if (level_code === 'COLLEGE') {
    return {
      level_code,
      year_level,
      track: null,
      primary_cluster_id: null,
      extra_cluster_ids: [],
      department_code: draft?.department_code || null,
      program_id: Number(draft?.program_id) || null,
    };
  }
  return {
    level_code: null,
    year_level: null,
    track: null,
    primary_cluster_id: null,
    extra_cluster_ids: [],
    department_code: null,
    program_id: null,
  };
}

/**
 * Pure subject resolver matching the exact PostgreSQL query semantics.
 */
export function resolveAcademicSubjects(profile, catalog = DEFAULT_ACADEMIC_CATALOG) {
  if (!profile?.level_code || !profile?.year_level) return [];
  const cfg = catalog.config || ACADEMIC_CONFIG;
  if (profile.level_code === 'SHS' && Number(profile.year_level) === 12 && !cfg.GRADE12_STRENGTHENED) {
    return [];
  }

  const versions = catalog.curriculum_versions || CURRICULUM_VERSIONS;
  const activeVersionIds = new Set(
    versions.filter((v) => v.effective_sy === cfg.ACTIVE_SY).map((v) => v.id),
  );
  const subjectsById = new Map((catalog.curriculum_subjects || CURRICULUM_SUBJECTS).map((s) => [s.id, s]));
  const clustersById = new Map((catalog.shs_clusters || SHS_CLUSTERS).map((c) => [c.id, c]));
  const profileClusters = profile.level_code === 'SHS'
    ? new Set([profile.primary_cluster_id, ...(profile.extra_cluster_ids || [])].filter(Boolean).map(Number))
    : new Set();

  const entries = (catalog.curriculum_entries || CURRICULUM_ENTRIES).filter((e) => (
    e.level_code === profile.level_code
    && Number(e.year_level) === Number(profile.year_level)
    && activeVersionIds.has(e.version_id)
    && (e.program_id == null || Number(e.program_id) === Number(profile.program_id))
    && (e.cluster_id == null || profileClusters.has(Number(e.cluster_id)))
  ));

  return entries
    .map((e) => ({
      ...e,
      name: subjectsById.get(e.subject_id)?.name || '',
      cluster_name: e.cluster_id ? (clustersById.get(e.cluster_id)?.name || null) : null,
    }))
    .filter((e) => e.name)
    .sort((a, b) => (
      (a.semester ?? 0) - (b.semester ?? 0)
      || (a.kind === 'core' ? 0 : 1) - (b.kind === 'core' ? 0 : 1)
      || a.sort - b.sort
      || a.name.localeCompare(b.name)
    ));
}

export function formatAcademicSummary(profile, catalog = DEFAULT_ACADEMIC_CATALOG) {
  if (!profile?.level_code) return 'Not set';
  const levels = catalog.education_levels || EDUCATION_LEVELS;
  const programs = catalog.programs || PROGRAMS;
  const clusters = catalog.shs_clusters || SHS_CLUSTERS;
  const levelName = levels.find((l) => l.code === profile.level_code)?.name || profile.level_code;

  if (profile.level_code === 'ELEM' || profile.level_code === 'JHS') {
    return `${levelName} · Grade ${profile.year_level}`;
  }
  if (profile.level_code === 'SHS') {
    const primary = clusters.find((c) => Number(c.id) === Number(profile.primary_cluster_id))?.name;
    const extraCount = (profile.extra_cluster_ids || []).length;
    return `Grade ${profile.year_level} · ${primary || profile.track}${extraCount ? ` (+${extraCount})` : ''}`;
  }
  if (profile.level_code === 'COLLEGE') {
    const prog = programs.find((p) => Number(p.id) === Number(profile.program_id))?.name;
    return `${prog || profile.department_code} · Year ${profile.year_level}`;
  }
  return levelName;
}
