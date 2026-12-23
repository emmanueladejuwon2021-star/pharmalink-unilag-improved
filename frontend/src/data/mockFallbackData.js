// Static academic reference catalog for BD-Pharm UNILAG.
// All dynamic mock content (posts, materials, announcements, users, verifications, reports, notifications) has been removed.

export const FALLBACK_DEPARTMENTS = [
  { code: 'CPH', name: 'Clinical Pharmacy and Biopharmacy', courseCount: 4 },
  { code: 'PCH', name: 'Pharmaceutical Chemistry', courseCount: 4 },
  { code: 'PCT', name: 'Pharmaceutics and Pharmaceutical Technology', courseCount: 4 },
  { code: 'PCG', name: 'Pharmacognosy', courseCount: 3 },
  { code: 'PCL', name: 'Pharmacology, Therapeutics and Toxicology', courseCount: 3 }
];

export const FALLBACK_SESSION = {
  _id: 'sess-current',
  name: '2026/2027',
  currentSemester: 'First Semester',
  isCurrent: true
};

export const FALLBACK_COURSES = [
  {
    _id: 'c-pch201',
    code: 'PCH 201',
    title: 'Pharmaceutical Inorganic Chemistry',
    department: 'PCH',
    level: '200L',
    semester: 'First Semester',
    units: 2,
    description: 'Systematic study of inorganic pharmaceutical compounds, gastrointestinal agents, and radiopharmaceuticals.'
  },
  {
    _id: 'c-pct201',
    code: 'PCT 201',
    title: 'Physical Pharmacy I',
    department: 'PCT',
    level: '200L',
    semester: 'First Semester',
    units: 3,
    description: 'Thermodynamics of pharmaceutical systems, solubility, distribution phenomena, and phase equilibria.'
  },
  {
    _id: 'c-pch301',
    code: 'PCH 301',
    title: 'Medicinal Chemistry I',
    department: 'PCH',
    level: '300L',
    semester: 'First Semester',
    units: 3,
    description: 'Structure-activity relationships (SAR) of autonomic drugs, cholinergic agonists, adrenergic agents, and antihistamines.'
  },
  {
    _id: 'c-pct301',
    code: 'PCT 301',
    title: 'Dosage Form Design & Liquid Formulations',
    department: 'PCT',
    level: '300L',
    semester: 'First Semester',
    units: 3,
    description: 'Colloidal dispersions, emulsions, suspensions, rheology, and preservation of pharmaceutical liquid systems.'
  },
  {
    _id: 'c-pcg301',
    code: 'PCG 301',
    title: 'Phytochemistry & Separation Techniques',
    department: 'PCG',
    level: '300L',
    semester: 'First Semester',
    units: 3,
    description: 'Extraction, separation, TLC isolation, and chemical evaluation of secondary plant metabolites including alkaloids and glycosides.'
  },
  {
    _id: 'c-pcl301',
    code: 'PCL 301',
    title: 'Autonomic & Cardiovascular Pharmacology',
    department: 'PCL',
    level: '300L',
    semester: 'First Semester',
    units: 3,
    description: 'Pharmacodynamics and pharmacokinetics of antihypertensives, antiarrhythmics, diuretics, and autonomic agents.'
  },
  {
    _id: 'c-cph401',
    code: 'CPH 401',
    title: 'Clinical Pharmacokinetics & Drug Monitoring',
    department: 'CPH',
    level: '400L',
    semester: 'First Semester',
    units: 3,
    description: 'One-compartment and two-compartment kinetic models, steady-state clearance, dosing in organ dysfunction, and therapeutic drug monitoring.'
  },
  {
    _id: 'c-pct401',
    code: 'PCT 401',
    title: 'Sterile Products & Industrial Formulation',
    department: 'PCT',
    level: '400L',
    semester: 'First Semester',
    units: 3,
    description: 'Aseptic processing, parenteral formulations, pyrogen testing, lyophilization, and pharmaceutical cleanroom standards.'
  },
  {
    _id: 'c-pcl401',
    code: 'PCL 401',
    title: 'Chemotherapy & Neuropharmacology',
    department: 'PCL',
    level: '400L',
    semester: 'Second Semester',
    units: 3,
    description: 'Mechanisms of antimicrobial agents, antiviral chemotherapy, and central nervous system psychopharmacology.'
  },
  {
    _id: 'c-cph501',
    code: 'CPH 501',
    title: 'Applied Therapeutics & Hospital Pharmacy',
    department: 'CPH',
    level: '500L',
    semester: 'First Semester',
    units: 4,
    description: 'Evidence-based clinical disease management, clinical rotations, ward rounds, adverse drug reaction monitoring, and patient counseling.'
  }
];

export const FALLBACK_POSTS = [];
export const FALLBACK_MATERIALS = [];
export const FALLBACK_ANNOUNCEMENTS = [];
export const FALLBACK_ADMIN_METRICS = {
  totalUsers: 0,
  verifiedStudents: 0,
  pendingVerifications: 0,
  totalPosts: 0,
  totalMaterials: 0,
  openReports: 0
};
export const FALLBACK_VERIFICATIONS = [];
export const FALLBACK_USERS = [];
export const FALLBACK_REPORTS = [];
export const FALLBACK_NOTIFICATIONS = [];
