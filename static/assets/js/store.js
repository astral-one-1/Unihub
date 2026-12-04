/* UniHub production client state.
 * Demo fixtures are kept separately under demo_fixtures/ and are never loaded here.
 */
const UNIHUB_STORAGE_KEY = 'unihub_ecosystem_v1';
const EMPTY_DATA = Object.freeze({
  users: [], groups: [], survey_templates: [], surveys: [], applications: [],
  startups: [], social_activities: [], messages: [], notifications: [], activity_logs: []
});
let legacyStateCleared = false;

const Store = {
  get() {
    // Remove old demo/local mock state once; server data is authoritative.
    if (!legacyStateCleared) {
      localStorage.removeItem(UNIHUB_STORAGE_KEY);
      localStorage.removeItem('unihub_current_user_id');
      legacyStateCleared = true;
    }
    return {
      users: [], groups: [], survey_templates: [], surveys: [], applications: [],
      startups: [], social_activities: [], messages: [], notifications: [], activity_logs: []
    };
  },
  save() {
    // Production data must be persisted through the authenticated Django API.
    return false;
  },
  reset() {
    localStorage.removeItem(UNIHUB_STORAGE_KEY);
    localStorage.removeItem('unihub_current_user_id');
    legacyStateCleared = true;
    return this.get();
  },
  getCurrentUser() {
    // Never authenticate from browser-controlled demo/localStorage records.
    return window.UNIHUB_SERVER_USER || null;
  },
  setCurrentUser() {
    // Login state is managed exclusively by the Django session.
    return false;
  },
  logout() {
    localStorage.removeItem('unihub_current_user_id');
  },
  getGroupById() {
    return null;
  },
  getUserById() {
    return null;
  },
  getStudentStartupsCount() {
    return 0;
  },
  logActivity() {
    // Activity records must be created through the backend API.
    return false;
  }
};
