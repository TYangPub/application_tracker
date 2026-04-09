// Elements
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');
const openSidebarBtn = document.getElementById('openSidebar');
const closeSidebarBtn = document.getElementById('closeSidebar');
const appForm = document.getElementById('appForm');
const appTableBody = document.getElementById('appTableBody');
const emptyState = document.getElementById('emptyState');

const statTotal = document.getElementById('statTotal');
const statResponses = document.getElementById('statResponses');
const statRate = document.getElementById('statRate');

// State
let applications = JSON.parse(localStorage.getItem('applications') || '[]');

// Init
function init() {
  // Set default date
  appForm.elements['dateApplied'].value = new Date().toISOString().split('T')[0];
  renderApplications();
  updateDashboard();
}

// Sidebar Logic
function openSidebar() {
  sidebar.classList.add('active');
  sidebarOverlay.classList.add('active');
}
function closeSidebar() {
  sidebar.classList.remove('active');
  sidebarOverlay.classList.remove('active');
}
openSidebarBtn.addEventListener('click', openSidebar);
closeSidebarBtn.addEventListener('click', closeSidebar);
sidebarOverlay.addEventListener('click', closeSidebar);

// Form Submission
appForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const formData = new FormData(appForm);
  
  const app = {
    id: Date.now().toString(),
    position: formData.get('position'),
    company: formData.get('company'),
    perHour: formData.get('perHour'),
    salary: formData.get('salary'),
    jobBoard: formData.get('jobBoard'),
    applicationSite: formData.get('applicationSite'),
    applicationSiteUrl: formData.get('applicationSiteUrl'),
    resumeUsed: formData.get('resumeUsed'),
    coverLetter: formData.get('coverLetter') === 'on',
    dateApplied: formData.get('dateApplied'),
    daysPassed: formData.get('daysPassed'),
    initialResponse: formData.get('initialResponse'),
    initialVerdict: formData.get('initialVerdict'),
    mostRecentResponse: formData.get('mostRecentResponse'),
    notes: formData.get('notes'),
  };

  applications.unshift(app);
  saveData();
  renderApplications();
  updateDashboard();
  
  appForm.reset();
  appForm.elements['dateApplied'].value = new Date().toISOString().split('T')[0];
  closeSidebar();
});

// Delete Application
function deleteApp(id) {
  if (confirm('Are you sure you want to delete this application?')) {
    applications = applications.filter(app => app.id !== id);
    saveData();
    renderApplications();
    updateDashboard();
  }
}

// Persist Data
function saveData() {
  localStorage.setItem('applications', JSON.stringify(applications));
}

// Render Logic
function renderApplications() {
  if (applications.length === 0) {
    appTableBody.innerHTML = '';
    emptyState.style.display = 'block';
    return;
  }
  
  emptyState.style.display = 'none';
  appTableBody.innerHTML = applications.map(app => `
    <tr>
      <td><strong>${escapeHtml(app.position)}</strong></td>
      <td>${escapeHtml(app.company)}</td>
      <td>${app.dateApplied}</td>
      <td>${app.initialResponse ? app.initialResponse : '-'}</td>
      <td>${escapeHtml(app.initialVerdict || 'Pending')}</td>
      <td>${escapeHtml(app.jobBoard || '-')}</td>
      <td><button class="delete-btn" onclick="deleteApp('${app.id}')">Delete</button></td>
    </tr>
  `).join('');
}

function updateDashboard() {
  const total = applications.length;
  const responses = applications.filter(app => app.initialResponse).length;
  const rate = total > 0 ? Math.round((responses / total) * 100) : 0;
  
  statTotal.textContent = total;
  statResponses.textContent = responses;
  statRate.textContent = `${rate}%`;
}

// Util to prevent XSS
function escapeHtml(unsafe) {
  if (!unsafe) return '';
  return unsafe
    .toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

init();
