-- Planted, the second live game (docs/milestones/M36-36b-match.md): a room is made for one game and keeps it. Its match
-- and its moves are rows of private.live_match and private.live_move as Biggest Fan's are (20261225080000_live_match.sql),
-- so no table, role, grant or policy is new: plor_app sets the game with the insert it already has, and can't change it,
-- as its updates on a room are host_id and settings alone. Rooms made before this are Biggest Fan's ('favorites', the
-- name it was built under).
alter table private.live_room add column game text not null default 'favorites' check (game in ('favorites', 'planted'));
