'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { getSupabaseBrowser } from '@/lib/supabase/client';
const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx); // the signed-in customer, or null
export default function AuthProvider({ customer = null, children }) {
  const [current, setCurrent] = useState(customer);

  useEffect(() => {
    // Public routes must remain cacheable. Resolve the optional account state
    // in the browser; protected account pages still enforce access server-side.
    let active = true;
    const load = async () => {
      try {
        const supabase = getSupabaseBrowser();
        const { data: { user } } = await supabase.auth.getUser();
        if (!active || !user) return;
        const { data } = await supabase.from('profiles').select('id,email,first_name,last_name,phone,role,status,addresses(*)').eq('id', user.id).maybeSingle();
        if (active && data?.status === 'ACTIVE') setCurrent({
          ...data,
          email: user.email || data.email,
          addresses: (data.addresses || []).map((address) => ({
            ...address,
            address_1: address.address_line1,
            postal_code: address.postal_code,
            is_default_shipping: address.is_default,
          })),
        });
      } catch { /* The store remains usable when account hydration fails. */ }
    };
    load();
    return () => { active = false; };
  }, []);

  return <Ctx.Provider value={current}>{children}</Ctx.Provider>;
}
