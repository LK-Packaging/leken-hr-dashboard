const ROLE_RULES = {
  super_admin: { label: 'Super Admin', permissions: ['dashboard','candidates','export','edit_candidate','users','settings'] },
  executive: { label: 'ผู้บริหาร', permissions: ['dashboard','candidates','export','users'] },
  hr_manager: { label: 'HR Manager', permissions: ['dashboard','candidates','export','edit_candidate','users'] },
  recruiter: { label: 'Recruiter', permissions: ['dashboard','candidates','edit_candidate'] },
  interviewer: { label: 'ผู้สัมภาษณ์', permissions: ['dashboard','candidates'] },
  viewer: { label: 'Viewer', permissions: ['dashboard','candidates'] },
};
const split = (value = '') => value.split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
function resolveRole(email, env) {
  const e = email.toLowerCase();
  if (split(env.SUPER_ADMIN_EMAILS).includes(e)) return 'super_admin';
  if (split(env.EXECUTIVE_EMAILS).includes(e)) return 'executive';
  if (split(env.HR_MANAGER_EMAILS).includes(e)) return 'hr_manager';
  if (split(env.RECRUITER_EMAILS).includes(e)) return 'recruiter';
  if (split(env.INTERVIEWER_EMAILS).includes(e)) return 'interviewer';
  if (split(env.VIEWER_EMAILS).includes(e)) return 'viewer';
  return null;
}
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Cloudflare Access must protect every hostname/path that reaches this Worker.
    const email = request.headers.get('Cf-Access-Authenticated-User-Email');
    if (!email) return url.pathname.startsWith('/api/') ? json({ error: 'unauthenticated' }, 401) : new Response('กรุณาเข้าสู่ระบบผ่าน LEKEN HR Access', { status: 401 });
    const role = resolveRole(email, env);
    if (!role) return url.pathname.startsWith('/api/') ? json({ error: 'forbidden' }, 403) : new Response('บัญชีนี้ยังไม่ได้รับสิทธิ์เข้าใช้งาน กรุณาติดต่อผู้ดูแลระบบ', { status: 403 });
    if (url.pathname === '/api/me') return json({ email, role, roleLabel: ROLE_RULES[role].label, permissions: ROLE_RULES[role].permissions });
    if (url.pathname.startsWith('/api/')) return json({ error: 'not_found' }, 404);
    return env.ASSETS.fetch(request);
  },
};
