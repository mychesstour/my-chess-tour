-- =============================================================================
-- One player profile per FIDE ID and per MCF ID (#781).
--
-- player_profiles.fide_id and mcf_id had no uniqueness, and the app never
-- checked for a duplicate, so a second account or a duplicate dependent could
-- claim an ID already in use. Seeding, eligibility, participant exports and
-- pairing software all assume one ID per player.
--
-- Partial indexes, so any number of profiles can still leave the ID empty.
-- PATCH /api/v1/profile and PATCH /api/v1/me/dependents/[id] check for a
-- taken ID before the FIDE lookup and map a 23505 from these indexes (the
-- race between two saves) to a 409.
--
-- The build fails if duplicates already exist. Find them first with:
--   SELECT fide_id, count(*) FROM player_profiles
--   WHERE fide_id IS NOT NULL GROUP BY 1 HAVING count(*) > 1;
--   SELECT mcf_id, count(*) FROM player_profiles
--   WHERE mcf_id IS NOT NULL GROUP BY 1 HAVING count(*) > 1;
-- =============================================================================

CREATE UNIQUE INDEX player_profiles_fide_id_key
  ON public.player_profiles (fide_id)
  WHERE fide_id IS NOT NULL;

CREATE UNIQUE INDEX player_profiles_mcf_id_key
  ON public.player_profiles (mcf_id)
  WHERE mcf_id IS NOT NULL;
