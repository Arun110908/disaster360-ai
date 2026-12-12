export const SEVERITIES = ['Critical', 'High', 'Medium', 'Low'];

const CRITICAL_WORDS = ['explosion', 'collapse', 'trapped', 'wildfire', 'chemical', 'gas leak', 'surge', 'flash flood', 'mass casualty', 'unconscious'];
const HIGH_WORDS = ['fire', 'flood', 'accident', 'injury', 'injured', 'bleeding', 'outage', 'storm', 'evacuate', 'severe', 'smoke'];

export function classifySeverity({ category, title = '', description = '', peopleAffected = 0 }) {
const text = `${title} ${description}`.toLowerCase();
const people = Number(peopleAffected) || 0;
let score = 10;
const reasons = [];

if (category === 'collapse' || category === 'fire' || category === 'flood') {
score += 25;
reasons.push(`High-impact category: ${category}`);
} else if (category === 'medical' || category === 'accident') {
score += 18;
reasons.push(`Urgent response category: ${category}`);
}

for (const w of CRITICAL_WORDS) {
if (text.includes(w)) {
  score += 30;
  reasons.push(`Critical keyword detected: "${w}"`);
}
}

for (const w of HIGH_WORDS) {
if (text.includes(w)) {
  score += 15;
  reasons.push(`Elevated risk keyword: "${w}"`);
}
}

if (people >= 50) {
score += 35;
reasons.push(`Large crowd affected (${people} people)`);
} else if (people >= 10) {
score += 20;
reasons.push(`Multiple people affected (${people} people)`);
} else if (people > 0) {
score += 8;
reasons.push(`${people} person(s) affected`);
}

let severity = 'Low';
if (score >= 65) severity = 'Critical';
else if (score >= 40) severity = 'High';
else if (score >= 22) severity = 'Medium';

if (!reasons.length) reasons.push('Baseline emergency assessment');
return { severity, score, reasons };
}
