-- =============================================================================
-- Regression test for the waitlist table (#822).
--
-- The pre-launch page writes the waitlist through the server (service role).
-- The list is a set of emails, so no client role may read or write it.
--
-- Covers:
--   W1  anon can't read, insert, update or delete
--   W2  a signed-in user can't read or insert
--   W3  the service role stores every role the form offers
--   W4  a role outside the enum is refused (22P02)
--   W5  a second sign-up with the same email is refused (23505)
--
-- HOW TO RUN: paste into the Supabase SQL editor (service role) AFTER applying
-- the current migrations. Runs inside a transaction that ROLLBACKs, so it
-- persists NOTHING. A failing assertion RAISEs (and rolls back); on success it
-- prints "ALL SCENARIOS PASSED" via NOTICE.
-- =============================================================================

BEGIN;

DO $$
DECLARE
  v_count integer;
  v_role  text;
BEGIN
  INSERT INTO waitlist (email, user_type)
    VALUES ('waitlist-existing@test.local', 'player');

  -- ===== W1: anon ============================================================
  PERFORM set_config('request.jwt.claims', '{}', true);
  BEGIN
    SET LOCAL ROLE anon;
    SELECT count(*) INTO v_count FROM waitlist;
    RAISE EXCEPTION 'W1 FAIL: anon read the waitlist';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
  RESET ROLE;

  BEGIN
    SET LOCAL ROLE anon;
    INSERT INTO waitlist (email, user_type)
      VALUES ('waitlist-anon@test.local', 'player');
    RAISE EXCEPTION 'W1 FAIL: anon inserted into the waitlist';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
  RESET ROLE;

  BEGIN
    SET LOCAL ROLE anon;
    UPDATE waitlist SET user_type = 'other';
    RAISE EXCEPTION 'W1 FAIL: anon updated the waitlist';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
  RESET ROLE;

  BEGIN
    SET LOCAL ROLE anon;
    DELETE FROM waitlist;
    RAISE EXCEPTION 'W1 FAIL: anon deleted from the waitlist';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
  RESET ROLE;
  RAISE NOTICE 'W1 PASS — anon has no access';

  -- ===== W2: a signed-in user ================================================
  BEGIN
    SET LOCAL ROLE authenticated;
    SELECT count(*) INTO v_count FROM waitlist;
    RAISE EXCEPTION 'W2 FAIL: a signed-in user read the waitlist';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
  RESET ROLE;

  BEGIN
    SET LOCAL ROLE authenticated;
    INSERT INTO waitlist (email, user_type)
      VALUES ('waitlist-user@test.local', 'player');
    RAISE EXCEPTION 'W2 FAIL: a signed-in user inserted into the waitlist';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
  RESET ROLE;
  RAISE NOTICE 'W2 PASS — a signed-in user has no access';

  -- ===== W3: every role the form offers ======================================
  FOREACH v_role IN ARRAY ARRAY['player', 'organizer', 'parent', 'coach', 'arbiter', 'other']
  LOOP
    INSERT INTO waitlist (email, user_type)
      VALUES ('waitlist-' || v_role || '@test.local', v_role::waitlist_user_type);
  END LOOP;
  RAISE NOTICE 'W3 PASS — the server stores all six roles';

  -- ===== W4: unknown role ====================================================
  BEGIN
    INSERT INTO waitlist (email, user_type)
      VALUES ('waitlist-bad@test.local', 'grandmaster'::waitlist_user_type);
    RAISE EXCEPTION 'W4 FAIL: an unknown role was stored';
  EXCEPTION WHEN invalid_text_representation THEN
    NULL;
  END;
  RAISE NOTICE 'W4 PASS — an unknown role is refused';

  -- ===== W5: duplicate email =================================================
  BEGIN
    INSERT INTO waitlist (email, user_type)
      VALUES ('waitlist-existing@test.local', 'coach');
    RAISE EXCEPTION 'W5 FAIL: a duplicate email was stored';
  EXCEPTION WHEN unique_violation THEN
    NULL;
  END;
  RAISE NOTICE 'W5 PASS — a duplicate email is refused';

  RAISE NOTICE 'ALL SCENARIOS PASSED';
END;
$$;

ROLLBACK;
