// Created by the Lovable Auth integration. Edit to tune SDK options; it is
// only re-created when deleted.
import { createAuthServer, type AuthServer } from "@lovable.dev/lovable-auth-js/server";

import { AUTH_SETUP } from "@/integrations/auth/setup";

let instance: AuthServer | null = null;

// Grants a role to an account whose email has an unused admin invitation.
// A used invitation never grants again, so a revoked role does not come back.
async function applyInvitation(user: { id: string; email?: string | null }) {
  const email = user.email?.trim().toLowerCase();
  if (!email) return;
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: invitations, error } = await supabaseAdmin
      .from("admin_invitations")
      .select("id, role")
      .is("used_at", null)
      .ilike("email", email);
    if (error) {
      console.error("Could not read admin invitations", error);
      return;
    }
    for (const invitation of invitations ?? []) {
      const { error: roleError } = await supabaseAdmin
        .from("user_roles")
        .upsert(
          { user_id: user.id, role: invitation.role },
          { onConflict: "user_id,role", ignoreDuplicates: true },
        );
      if (roleError) {
        console.error("Could not grant invited role", roleError);
        continue;
      }
      await supabaseAdmin
        .from("admin_invitations")
        .update({ used_at: new Date().toISOString() })
        .eq("id", invitation.id);
    }
  } catch (error) {
    console.error("Could not apply admin invitation", error);
  }
}

export function getAuth(): AuthServer {
  if (!instance) {
    instance = createAuthServer({
      setup: AUTH_SETUP,
      trustRequestOrigin: true,
      errorURL: "/connexion",
      hooks: {
        session: {
          create: {
            before: async ({ user }) => {
              await applyInvitation(user);
            },
          },
        },
      },
    });
  }
  return instance;
}
