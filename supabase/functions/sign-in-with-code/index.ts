import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const genericError = () => Response.json(
  { error: 'No se pudo iniciar sesión. Revisa tus datos o inténtalo más tarde.' },
  { status: 401, headers: corsHeaders },
);

const sha256 = async (value: string) => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
};

function getKeys(value?: string) {
  try {
    const parsed = JSON.parse(value || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: corsHeaders });
  }

  const publishableKeys = getKeys(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS'));
  const secretKeys = getKeys(Deno.env.get('SUPABASE_SECRET_KEYS'));
  const publishableKey = Deno.env.get('SUPABASE_ANON_KEY')
    || publishableKeys.default
    || Deno.env.get('SUPABASE_PUBLISHABLE_KEY');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    || secretKeys.default
    || Deno.env.get('SUPABASE_SECRET_KEY');
  const url = Deno.env.get('SUPABASE_URL');
  const suppliedKey = request.headers.get('apikey');
  const allowedKeys = new Set([
    ...Object.values(publishableKeys),
    Deno.env.get('SUPABASE_ANON_KEY'),
    Deno.env.get('SUPABASE_PUBLISHABLE_KEY'),
  ].filter(Boolean));

  if (!url || !publishableKey || !serviceKey || !suppliedKey || !allowedKeys.has(suppliedKey)) {
    return Response.json({ error: 'Servicio de acceso no disponible.' }, { status: 503, headers: corsHeaders });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return genericError();
  }

  const code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (!/^[A-Z][0-9]{8}$/.test(code) || password.length < 1 || password.length > 256) {
    return genericError();
  }

  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const client = createClient(url, publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  try {
    const codeHash = await sha256(code);
    const { data: accessCode, error: codeError } = await admin
      .from('membership_login_codes')
      .select('membership_id')
      .eq('code_hash', codeHash)
      .eq('status', 'active')
      .maybeSingle();

    if (codeError) {
      console.error('Access-code lookup failed:', codeError.message);
      return Response.json({ error: 'Servicio de acceso temporalmente no disponible.' }, { status: 503, headers: corsHeaders });
    }
    if (!accessCode?.membership_id) return genericError();

    const { data: membership, error: membershipError } = await admin
      .from('memberships')
      .select('id, user_id, institution_id, status')
      .eq('id', accessCode.membership_id)
      .eq('status', 'active')
      .maybeSingle();

    if (membershipError || !membership?.user_id) return genericError();

    const { data: roleAssignments, error: rolesError } = await admin
      .from('membership_roles')
      .select('roles(code)')
      .eq('membership_id', membership.id);

    if (rolesError) {
      console.error('Membership role lookup failed:', rolesError.message);
      return genericError();
    }

    const hasStudentRole = (roleAssignments || []).some(item => item.roles?.code === 'STUDENT');
    if (!hasStudentRole) return genericError();

    const { data: userData, error: userError } = await admin.auth.admin.getUserById(membership.user_id);
    const email = userData?.user?.email;
    if (userError || !email || userData?.user?.banned_until) return genericError();

    const { data: authData, error: authError } = await client.auth.signInWithPassword({ email, password });
    if (authError || !authData.session?.access_token || !authData.session?.refresh_token) {
      return genericError();
    }

    await admin
      .from('membership_login_codes')
      .update({ last_used_at: new Date().toISOString() })
      .eq('membership_id', membership.id)
      .eq('code_hash', codeHash)
      .eq('status', 'active');

    return Response.json({ session: authData.session }, { status: 200, headers: corsHeaders });
  } catch (error) {
    console.error('Access-code sign-in failed:', error?.message || 'Unknown error');
    return genericError();
  }
});
