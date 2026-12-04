-- =============================================================================
-- The waitlist is written again, by the pre-launch page on production (#822).
--
-- Roles: the page offers the six roles in src/lib/waitlist-roles.ts, as the
-- coming-soon site on master does, but this schema only had 'player' and
-- 'organizer'. A role outside the enum is refused with 22P02.
--
-- Privileges: the table had no row level security, and anon and authenticated
-- kept Supabase's default grants, so anyone holding the public key could read,
-- change or delete every email on the list. Only the server writes it now,
-- with the service role (src/app/coming-soon/_actions/joinWaitlist.ts), so the
-- client roles lose every privilege and RLS is on with no policy.
--
-- user_type loses its 'player' default: the form always sends a role, and a
-- missing one should fail rather than be filed as a player.
-- =============================================================================

ALTER TYPE waitlist_user_type ADD VALUE IF NOT EXISTS 'parent';
ALTER TYPE waitlist_user_type ADD VALUE IF NOT EXISTS 'coach';
ALTER TYPE waitlist_user_type ADD VALUE IF NOT EXISTS 'arbiter';
ALTER TYPE waitlist_user_type ADD VALUE IF NOT EXISTS 'other';

ALTER TABLE waitlist ALTER COLUMN user_type DROP DEFAULT;

ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON waitlist FROM anon, authenticated;
