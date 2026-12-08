-- reset.sql — ways to reset the community garden.
-- Run ONE of these in Supabase: SQL Editor → New query → paste → Run.
-- Your three starter flowers are part of the website itself, so they always stay.


-- OPTION A: hide everything (undo-able)
-- Takes every piece out of the garden, but keeps them saved.
-- To bring a piece back, tick its "approved" box again in the Table Editor.
update public.garden_pieces set approved = false;


-- OPTION B: delete everything (permanent, cannot be undone)
-- Erases every visitor's piece for good. Remove the two dashes in front
-- of the next line before running it.
-- delete from public.garden_pieces;
