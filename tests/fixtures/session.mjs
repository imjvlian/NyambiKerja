export const fixture = {};

export const getItemAsync = async () => fixture.token;
export const setItemAsync = async (_key, token) => { fixture.token = token; };
export const deleteItemAsync = async () => {
  if (fixture.locked) throw Error('Locked');
  fixture.token = undefined;
};
export const Alert = { alert: text => fixture.alerts.push(text) };
export const AppState = {
  currentState: 'active',
  addEventListener: () => ({ remove() {} }),
};
export const useAppStore = {
  getState: () => ({ user: fixture.user, logout: () => { fixture.user = null; } }),
};
export const verifiedProfile = async (_, session) => {
  if (fixture.offline) throw Error('Offline');
  return { authId: session.user.id };
};
export const openAccount = async user => { fixture.user = user; };
export const getSupabase = () => ({
  auth: {
    getSession: async () => ({ data: { session: fixture.session } }),
    refreshSession: async () => ({ data: { session: fixture.session }, error: fixture.error }),
    onAuthStateChange(callback) {
      fixture.notify = callback;
      return { data: { subscription: { unsubscribe() {} } } };
    },
    startAutoRefresh() {},
    stopAutoRefresh() {},
    async signOut({ scope }) {
      fixture.signouts.push(scope);
      fixture.session = null;
      return { error: fixture.offline };
    },
  },
});
