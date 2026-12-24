-- M31: the theme may also be one of the colour schemes borrowed from Monkeytype (docs/milestones/M31-more-colour-schemes.md).
-- The same list as THEMES in src/lib/profile.ts, which src/app/api/profile/settings/route.db.test.ts sets one by one. No
-- grant changes: plor_app's update of this column alone stands.
alter table private.profile drop constraint profile_theme;
alter table private.profile add constraint profile_theme check (theme in (
    'device', 'paper', 'night', 'sky', 'moonlit', 'ink', 'anti-hero', 'comic', 'red-dragon', 'ryujinscales',
    'sunset', 'bliss', 'olivia', 'carbon', 'hanok', 'vesper', 'horizon', 'grape', 'voc', 'iv-spade', 'moonlight',
    'dark-note', 'incognito', 'rudy', 'gruvbox-dark', 'sewing-tin', 'nautilus', 'floret', 'serika-dark', 'alduin',
    'repose-dark', 'night-runner', 'solarized-osaka', 'terminal', 'slime', 'sonokai', 'terra', 'matcha-moccha',
    'wavez', 'everblush', 'hacker', 'peach-blossom', 'commit', 'mint', 'viridescent', 'aurora', 'superuser',
    'cyberspace', 'terror-below', 'hammerhead', 'metropolis', 'modern-dolch', 'arch', 'pulse', 'laser', 'rose-pine',
    'nord', 'dev', 'onedark', 'iceberg-dark', 'iceberg-light', 'phantom', 'milkshake', 'slambook',
    'sewing-tin-light', 'dracula', 'catppuccin', 'husqy', 'fruit-chew', 'chaos-theory', '80s-after-dark',
    'miami-nights', 'dark-magic-girl', 'cheesecake', 'luna', 'bento', '9009', 'aether', 'dots', 'future-funk',
    'mountain', 'newsprint', 'rainbow-trail', 'repose-light', 'retro', 'shadow'
));
