"""The other thirty-five frames of 34n, drawn again in the shop's basic style (the human: "definitely the basic ones"): one solid line and a few flat shapes,
each frame with a layout of its own, drawings up to 28px tall and strips that fill an edge however wide the row is. MOTIF holds the small drawings, below it each frame lays its own out."""
from flat_i_kit import *
from flat_d import uri
from flat_a import MASK
P, C, L = p, ci, st
def D(x, y, r, c): return ci(x, y, r, c)
E = lambda x, y, rx, ry, c, a=0: el(x, y, rx, ry, c, a)
R = lambda x, y, w, h, c, r=0: rc(x, y, w, h, c, r)
W = '#ffffff'
MOTIF = {}
shirt = lambda x: g(x, 3, 0, P('M4 0L0 3L2 7L4 6V13H14V6L16 7L18 3L14 0C12 2.500 6 2.500 4 0Z', '#f2a65a'))
sock = lambda x, c: g(x, 3, 0, P('M0 0H6V7L10 9.500C12 11 11 13 9 13H4C1.500 13 0 11.500 0 9Z', c) + L('M0 3H6', '#ffffff', 1.600))
pick = lambda c, d: P('M2 9C1 4 6 1 12 2C18 3 22 1 27 2C32 3 33 9 28 11C22 13 18 11 13 12C7 13 3 13 2 9Z', c) + ''.join(D(x, y, 1, d) for x, y in ((8, 6), (13, 8.500), (18, 5.500), (23, 8), (27, 5.500)))
MOTIF[4] = {
    0: (20, 23, P('M2 7H18V21C18 22 17 23 16 23H4C3 23 2 22 2 21Z', '#bfe6d8') + P('M5 11C5 9 9 9 9 11V20H5ZM11 11C11 9 15 9 15 11V20H11Z', '#4c9a3f') + P('M1 2H19V7H1Z', '#e8604c')),
    1: (34, 14, pick('#4c9a3f', '#a9d06a')),
}
rubber = P('M5 9C2 9 0 7 0 5C-1 12 3 17 10 17H16C22 17 25 13 24 9C22 11 20 10 18 9Z', '#ffc83d') + C(18, 6, 5.300, '#ffc83d') + P('M22 4L28 6L22.500 8.500Z', '#f28b30') + D(19.5, 4.8, 1, '#3a3148')
MOTIF[6] = {
    0: (30, 18, rubber),
}
R_ = lambda x, y, w, h: rc(x, y, w, h, '#ead7b0', 1)
pin = P('M0 18C-3 14 -3.500 11 -1.800 7.500C-1 5.500 -2.500 4 -2.300 2.300C-2 -.6 2 -.6 2.300 2.300C2.500 4 1 5.500 1.800 7.500C3.500 11 3 14 0 18Z', '#f5ead2') + L('M-1.500 5.800H1.500', '#e8604c', 1.600)
pin = P('M-2.500 18C-4 14 -4 11 -2 7.500C-1.200 5.500 -2.700 4 -2.500 2.300C-2.200 -.6 2.200 -.6 2.500 2.300C2.700 4 1.200 5.500 2 7.500C4 11 4 14 2.500 18Z', '#ead7b0') + L('M-1.500 5.800H1.500', '#e8604c', 1.800)
MOTIF[16] = {
    1: (24, 22, C(12, 11, 10.500, '#5d45a8') + D(10, 6, 1.400, '#d9cdf5') + D(15, 7, 1.400, '#d9cdf5') + D(11.500, 10.500, 1.400, '#d9cdf5')),
    3: (48, 14, ''.join(g(x, 1, 0, P('M1 0H8C9 3 13 4 17 5C20 6 20 9 20 10H1Z', c) + R_(0, 9.500, 21, 2.300) + L('M9 2.500L7.500 5M12 3.800L10.500 6.300', '#fff', 1.300)) for x, c in ((1, '#e8604c'), (26, '#3fb0aa')))),
}
def duck(k, c, h, b): return sc(P('M4 9C2 9 0 8 -1 5C-2 12 2 16 9 16H14C20 16 23 13 23 9C20 10 18 9.500 16 9Z', c) + C(17.500, 5, 4.800, h) + P('M21.500 3.500L27 5.500L21.800 7.500Z', b) + D(18.800, 4, 1, '#2a2a2a'), k)
bat = lambda c='#6a55b5': P('M15 5L16.500 2L18 4H20L21.500 2L23 5C27 1 33 1 37 4C33 5 32 8 32 11C29 9 26 9.500 24 12C22 11 20.500 13 19 15C17.500 13 16 11 14 12C12 9.500 9 9 6 11C6 8 5 5 1 4C5 1 11 1 15 5Z', c) + D(17.5, 6.5, .9, '#ffd75e') + D(20.500, 6.500, .9, '#ffd75e')
MOTIF[38] = {
    1: (40, 16, bat()),
    2: (24, 10, sc(bat('#8f7bd0'), .6)),
}
toast = lambda x, y=0: g(x, y, 0, P('M2.500 7C-1.500 4 1 0 8.500 0C16 0 18.500 4 14.500 7V16H2.500Z', '#b8672c') + P('M4.300 6.500C1.500 4 3 1.800 8.500 1.800C14 1.800 15.500 4 12.700 6.500V14.200H4.300Z', '#f0c083'))
MOTIF[2] = {
    0: (48, 15, L('M28 8.500H45', '#6a555e', 3.400) + E(14, 8.500, 14, 6.500, '#6a555e') + E(14, 7.800, 9.500, 4.300, W) + C(14.500, 7.300, 2.800, '#ffbc18')),
    2: (34, 13, P('M7 0H25L28 8H4Z', '#ffcf4a') + P('M4 5H28V9H4Z', '#f0b429') + R(0, 9, 32, 3, '#a9bcc7', 1.500)),
}
screw = lambda x, y: g(x, y, 0, P('M0 0H3.500V3H14L18 5L14 7H3.500V10H0Z', '#8197a5') + L('M7 3L6 7M10.500 3L9.500 7M14 3L13 7', '#54697a', 1))
MOTIF[3] = {
    0: (44, 16, P('M1 2L7 5V10L1 13C5 16 11 14 12.500 10H31C33 14 39 15 43 12L37 9.500V5.500L43 3C39 0 33 1 31 5H12.500C11 1 5 -1 1 2Z', '#54697a')),
    3: (48, 13, L('M4 6.500H26', '#8197a5', 3) + P('M24 3.500L28 1.500H42C46 1.500 46 11.500 42 11.500H28L24 9.500Z', '#ec6237') + L('M31 5H41M31 8H41', '#b8431f', 1.300)),
}
MOTIF[5] = {
    1: (34, 16, P('M8 1H33L27 15H2Z', '#f38696') + P('M18 1H33L27 15H12Z', '#4b8fd0')),
    2: (46, 14, L('M2 8C6 0 12 0 11 6C10 12 4 11 8 5C13 -1 20 1 18 7C16 12 11 10 15 5C20 0 27 2 25 7C24 11 32 9 43 4', '#7d76a8', 1.800)),
}
paw = lambda x, y: g(x, y, 0, E(4, 6.500, 3, 2.500, '#cf7740') + ''.join(ci(a, b, 1.300, '#cf7740') for a, b in ((.8, 3.500), (3, 1.600), (5.500, 1.700), (7.500, 3.700))))
MOTIF[7] = {
    0: (30, 22, P('M6 4C-1 3 -1 14 3 17C6 17 7 12 7 8Z', '#8a4b2b') + P('M24 4C31 3 31 14 27 17C24 17 23 12 23 8Z', '#8a4b2b') + P('M15 1C22 1 24 6 24 11C24 18 20 21 15 21C10 21 6 18 6 11C6 6 8 1 15 1Z', '#cf8a4c') + E(15, 15.500, 5.500, 4.700, '#ffe6bd') + D(11, 9, 1.400, '#3a2a30') + D(19, 9, 1.400, '#3a2a30') + E(15, 13.300, 2.200, 1.600, '#3a2a30')),
    2: (24, 18, R(10, 10, 4, 8, '#8a5a3a') + C(6.500, 8, 5, '#3f9a55') + C(17.500, 8, 5, '#3f9a55') + C(12, 5.500, 5.500, '#55b56a')),
    3: (34, 13, P('M5 1C8 -1 10 2 9 4H25C24 2 26 -1 29 1C31 2 31 5 29 6.500C31 8 31 11 29 12C26 14 24 11 25 9H9C10 11 8 14 5 12C3 11 3 8 5 6.500C3 5 3 2 5 1Z', '#e0bd85')),
}
box = lambda x, y, w, h: g(x, y, 0, R(0, 0, w, h, '#c28b54') + R(w/2-1.700, 0, 3.400, h, '#f0d08c'))
MOTIF[8] = {
    0: (36, 16, P('M7 5H29V16H7Z', '#c28b54') + P('M7 5L1 1H13L18 5Z', '#dba96e') + P('M29 5L35 1H23L18 5Z', '#dba96e') + R(16.300, 5, 3.400, 5, '#f0d08c')),
    2: (40, 14, L('M7 13H36', '#e0a93c', 2.400) + f'<circle cx="8" cy="7" r="4.6" fill="none" stroke="#e0a93c" stroke-width="4.4"/>'),
    3: (30, 16, P('M6 5C9 2 19 2 22 5L24 15H4Z', '#c64938') + L('M7 4C8 -.5 20 -.5 21 4', '#9a6a55', 1.800) + P('M23 7L29 5L27 9L23.500 12Z', '#c64938')),
}
MOTIF[9] = {
    1: (50, 12, P('M9 2H40C44 2 44 10 40 10H9Z', '#3979c6') + P('M9 2L0 6L9 10Z', '#5f618a') + R(34, 2, 3, 8, '#e1664d') + L('M20 1H33', '#7fb0e6', 1.800)),
}
lem = lambda x: g(x, 0, 0, P('M0 8C2 6 3 1 11 1C19 1 20 6 23 8C20 10 19 15 11 15C3 15 2 10 0 8Z', '#f7cf1d') + P('M15 2C17 -2 23 -1 25 0C23 4 18 4 15 2Z', '#55a860'))
MOTIF[10] = {
    0: (28, 16, lem(1)),
    1: (24, 20, L('M12 4L14.500 1.200H19', '#e8604c', 1.800) + P('M3 3H19L17 20H5Z', '#a9dbe8') + P('M4 8H18L17 20H5Z', '#f9d94a') + R(7, 10, 4, 4, '#fdf0a6', .8)),
}
wheel = lambda x: f'<circle cx="{x}" cy="13" r="6" fill="none" stroke="#5a7fa6" stroke-width="2"/>'
MOTIF[11] = {
    0: (38, 20, wheel(7.500) + wheel(29) + L('M7.500 13L13 5H25L18 13ZM13 5L18 13M25 5L29 13M25 5L24 1.500H28.500M10.500 2.500H15M12.500 2.500L13 5', '#ea5544', 1.900)),
}
bag = lambda x, c: g(x, 0, 0, P('M6 4L4 0L7.500 1.500L11 0L9 4C14 6 16 11 14 16H1C-1 11 1 6 6 4Z', c))
MOTIF[13] = {
    2: (34, 16, ''.join(P(f'M{x+1.500} 0H{x+4.500}V4L{x+6} 7V11H{x}V7L{x+1.500} 4Z', c) for x, c in ((5, '#66b893'), (14, '#c98545'), (23, '#66b893'))) + P('M1 8H33L31 16H3Z', '#628cc4')),
}
MOTIF[14] = {
    1: (22, 18, P('M5 1H15L14 3.500V8L18 11H2L6 8V3.500Z', '#f5bb42') + L('M10 11V17', '#7d8894', 1.800)),
    3: (24, 18, L('M12 16L3.500 8C0 3.500 7 -1.500 12 4C17 -1.500 24 3.500 20.500 8L13.500 14.500M12 12L7 7C6 5 9 4 12 7.500', '#ed5770', 2)),
}
apple = lambda x, y=0: g(x, y, 0, P('M7 4C3 1 0 4 0 8C0 13 4 16 7 14.500C10 16 14 13 14 8C14 4 11 1 7 4Z', '#e94f3d') + L('M7 4C7 2 8 1 9 .5', '#7a4a2a', 1.500))
MOTIF[17] = {
    1: (32, 18, P('M5 1L9 1C8 8 14 13 28 12C24 18 8 19 5 10C4 7 4 4 5 1Z', '#ffc44b') + P('M7 1L10 1C12 6 18 9 30 7C25 12 14 12 10 8C8 6 7 4 7 1Z', '#f0a92e') + R(4.500, 0, 6, 2, '#7a5a2a', .8)),
    3: (28, 16, C(12, 9, 7, '#ffa66b') + L('M12 3C9 7 9 11 12 15', '#e8784a', 1.400) + P('M13 3C15 -1 22 -1 25 1C22 5 16 5 13 3Z', '#55944e')),
}
cloud = lambda k, c: sc(P('M4 12C-1 12 -1 6 4 6C5 -1 14 -1 16 4C21 1 27 4 26 7C31 7 31 12 27 12Z', c), k)
MOTIF[18] = {
    0: (78, 17, L('M2 9H26M10 13H24', '#afcdf0', 2) + g(32, 0, 0, P('M0 1H5L11 6H3Z', '#ee6b43') + P('M2 6H30C37 6 42 9 42 11C42 13 37 14 30 14H10C5 14 3 10 2 6Z', '#7f97c4') + P('M18 10H26L17 17H12Z', '#4a669c') + ''.join(ci(x, 8.800, .9, W) for x in (14, 18, 22, 26, 30)))),
}
pig = P('M0 9L8 5.500C11 5 12 0 16 0C19 0 20.500 2 20.300 4.500C20 10 16 13.500 10 13.500C7 13.500 4 12 0 9Z', '#78859c') + P('M12.500 4C15 6 18 6.500 20.200 5.500C20 7.500 19 9 17.800 10C15 9.500 13 7 12.500 4Z', '#2f9a93') + P('M20 2L24 3.700L20 4.800Z', '#ef8a4a') + P('M3 9C7 6.500 11 7 13 9C10 11.500 6 11 3 9Z', '#a9b4c6') + D(17.500, 2.700, .9, '#2a2a3a') + L('M9 13V16M12 13V16', '#ef7250', 1.400)
MOTIF[19] = {
    2: (60, 15, P('M0 1H22L25 3.500L22 6L25 8.500L22 11L25 14H0Z', '#d3a468') + ''.join(P(f'M{x} {y}l4 -1.500l1.500 3l-4 1.500Z', '#e0a93c') for x, y in ((31, 10), (41, 6), (50, 11)))),
}
MOTIF[20] = {
    0: (34, 20, P('M7 4H32L29 13H10Z', '#8f9ab8') + L('M1 1H5L10 15H29', '#ee7f96', 2) + L('M14 5L15.500 12M20 5V12M26 5L24.500 12', '#dfe4ef', 1.300) + C(13, 17.700, 2, '#373858') + C(26, 17.700, 2, '#373858')),
    1: (44, 18, P('M2 6L5 1H13L16 6V18H2Z', '#4b8fd0') + P('M2 6H16V11H2Z', '#d8e8f5') + C(32, 9.500, 8.500, '#5fa84f') + L('M29 2C26 7 26 12 29 17M35 2C38 7 38 12 35 17M32 1V18', '#8fd070', 1.500)),
}
MOTIF[22] = {
    0: (48, 20, P('M4 12L12 11L17 6H33L38 11L44 12.500V17H4Z', '#ef5252') + P('M18.500 7.500H24V11H15.500ZM26 7.500H32L35 11H26Z', '#cfe8f0') + C(12, 17, 3, '#2a3a4a') + C(36, 17, 3, '#2a3a4a') + C(19, 4, 3, '#8fd6ee') + C(25, 3, 3, '#b5e4f4') + C(31, 4, 2.800, '#8fd6ee')),
}
rack = lambda c: f'<ellipse cx="10" cy="8" rx="9" ry="6.800" fill="none" stroke="{c}" stroke-width="2.2"/>' + L('M6 2.500V13.500M10 2V14M14 2.500V13.500M2 6H18M2 10H18', '#9fb0a8', .8) + L('M19 8H29', '#7d8894', 2) + L('M29 8H40', c, 3.600)
MOTIF[23] = {
    0: (44, 16, rack('#de5b47')),
    2: (26, 18, g(4, 0, 0, P('M3 11L0 1L5 2.500L9 0L13 2.500L18 1L15 11Z', '#b9c9d6') + L('M5 3L7 11M9 1.500V11M13 3L11 11', '#8397a8', 1) + P('M3.500 11H14.500C14.500 18 3.500 18 3.500 11Z', '#f5b531'))),
}
MOTIF[24] = {
    0: (24, 20, P('M7 4C7 -1 17 -1 17 4V9C17 14 7 14 7 9Z', '#8f93b8') + L('M8.500 4H15.500M8.500 7H15.500', '#4b4d6b', 1.200) + L('M4 7V9C4 17 20 17 20 9V7M12 15.500V19M7 19H17', '#4b4d6b', 1.800)),
    2: (36, 20, L('M8 7L20 .5', '#7d8894', 1.500) + R(1, 7, 34, 13, '#e84f4d', 2.500) + ci(9, 13.500, 4, '#fae3c8') + R(17, 10, 14, 3.500, '#fae3c8', 1) + D(20, 17, 1.300, '#fae3c8') + D(27, 17, 1.300, '#fae3c8')),
}
acorn = lambda x, y=0, a=0: g(x, y, a, P('M1.500 6H11.500C12 11 9 14 6.500 16C4 14 1 11 1.500 6Z', '#e0a05c') + P('M0 6.500C0 2 13 2 13 6.500Z', '#7a4a2a') + L('M6.500 3V.8', '#7a4a2a', 1.600))
MOTIF[25] = {
    0: (34, 20, P('M14 19C5 20 1 15 3 9C4 4 9 2 12 5C14 8 11 10 9 9C9 13 13 14 15 16Z', '#cf7f45') + P('M13 19C12 12 15 9 20 8.500C18 5 20 2 21 0L23.500 2.500C27 2.500 30 5 30 7.500C30 9.500 27 10.500 25.500 10.500C27 13 27 17 26 19Z', '#b45d32') + E(22.500, 15, 2.700, 3.800, '#f3cf9f') + D(25.500, 5.700, 1, '#2a1c1c') + ci(28, 13, 2.300, '#e0a05c')),
}
cone = lambda x: g(x, 0, 0, P('M6 0H9L13 14H2Z', '#ee6a2e') + P('M4.600 5H10.400L11.500 9H3.500Z', '#ffe7c0') + R(0, 13, 15, 3, '#c94f1c', 1))
MOTIF[26] = {
    1: (34, 16, P('M4 13C4 -3 30 -3 30 13Z', '#f0a01c') + R(13.500, 0, 7, 12, '#ffcf66', 2.500) + R(0, 12, 34, 4, '#d98814', 2)),
    2: (52, 16, P('M2 1L27 3L25 11H7Z', '#8192a1') + P('M30 3H40L46 8V13H30Z', '#ee6a2e') + P('M37 5H40L43.500 8.500H37Z', '#d8ecf4') + R(5, 10.500, 41, 2.500, '#4b5666') + C(13, 13, 3, '#303745') + C(39, 13, 3, '#303745')),
}
crab = L('M10 12L4 14.500M11 14L6.500 17M28 12L34 14.500M27 14L31.500 17M9 9L5 6M29 9L33 6', '#d9472f', 1.800) + E(19, 11.500, 10.500, 5.500, '#f15b41') + P('M6 7C1 7 0 1 4 0L4.500 3.500L8 1C10 4 9 7 6 7ZM32 7C37 7 38 1 34 0L33.500 3.500L30 1C28 4 29 7 32 7Z', '#f15b41') + L('M16 7V4.500M22 7V4.500', '#d9472f', 1.400) + ci(16, 3.800, 2.100, '#fff') + ci(22, 3.800, 2.100, '#fff') + D(16.300, 3.800, 1.200, '#2a2a3a') + D(22.300, 3.800, 1.200, '#2a2a3a')
MOTIF[27] = {
    0: (38, 18, crab),
    1: (40, 19, L('M20 5V0', '#8a6a4a', 1.300) + P('M20 0L27 2L20 4Z', '#f15b41') + P('M2 8H5V10H8V8H11V11H14V5H17V7H19V5H21V7H23V5H26V11H29V8H32V10H35V8H38V19H2Z', '#edbd6d') + P('M17 19V15C17 12 23 12 23 15V19Z', '#b9803a')),
}
MOTIF[28] = {
    0: (46, 17, L('M14 11L44 2M14 6L44 15', '#8f9ab8', 2.600) + f'<circle cx="8" cy="4.500" r="3.6" fill="none" stroke="#ee7f96" stroke-width="2.4"/><circle cx="8" cy="12.500" r="3.6" fill="none" stroke="#ee7f96" stroke-width="2.4"/>' + D(28, 8.500, 1.300, '#54597a')),
    1: (46, 18, L('M1 3C4 1 6 5 9 3M1 7.500C4 5.500 6 9.500 9 7.500M1 12C4 10 6 14 9 12', '#b9b0ee', 1.700) + P('M13 3L22 2C32 -1 37 3 37 8C37 13 32 15 22 12L13 11.500Z', '#3fb8bd') + P('M27 12L33 12L35 18H30Z', '#2a8d93') + ci(29.500, 7, 2.700, '#c4eef0')),
}
MOTIF[29] = {
    0: (30, 20, L('M13 9L23 .8M16 9L27 2.500', '#c98545', 1.800) + P('M3 6H25L22 20H6Z', '#f0dcae') + P('M3 6L14 10L25 6L23.800 11L14 13L4.200 11Z', '#dcbf83') + C(14, 15.500, 2.300, '#da4236')),
    1: (40, 19, L('M26 8L37 .8M22 8L33 .8', '#c98545', 1.800) + P('M6 8C8 3 12 7 15 4C18 7 22 3 25 6C28 4 32 6 33 8Z', '#f3b442') + P('M2 8H37C36 15 31 18 26 19H13C8 18 3 15 2 8Z', '#b5332a') + L('M7 11.500H32', '#f0dcae', 1.500)),
}
boot = lambda x: g(x, 0, 0, P('M1 0H8V8C13 9 15 10.500 15 13H1Z', '#f2b632') + R(0, 12.500, 16, 2.500, '#3a3f55', 1) + R(1, 1.500, 7, 2, '#c98a1c'))
MOTIF[31] = {
    0: (62, 20, L('M3 4H42', '#94a3b8', 3) + L('M8 2.500V5.500M15 2.500V5.500M22 2.500V5.500M29 2.500V5.500M36 2.500V5.500', '#e8edf3', 1.200) + P('M1 7H40V4H52L57 10V17H1Z', '#e44c54') + P('M43 6H51L54 10H43Z', '#d2e8f0') + R(1, 12, 56, 1.800, '#f8d9a0') + C(13, 17, 3, '#2f3650') + C(45, 17, 3, '#2f3650')),
    1: (34, 16, P('M1 13C5 11 6 9 7 7C9 0 25 0 27 7C28 9 29 11 33 13C30 16 4 16 1 13Z', '#f2b632') + L('M17 1V6', '#c98a1c', 2.400) + P('M13 5H21V9L17 12L13 9Z', '#e44c54')),
    2: (40, 15, boot(1) + boot(20)),
    3: (112, 12, L('M2 3C12 3 12 9 22 9S34 3 44 3S56 9 66 9S78 4 88 5', '#41b398', 2.800) + P('M87 2.500H95L104 .5V9.500L95 7.500H87Z', '#8a97a8')),
}
a, b, c, d, e = '#33294c', '#863452', '#d64b54', '#ffbc54', '#fff0b1'
oval = lambda w: el(w / 2, 13.500, w / 2, 13, '#c9822a') + el(w / 2, 13.500, w / 2 - 1.200, 11.900, d) + el(w / 2, 13.500, w / 2 - 4, 9.500, e)
rab = oval(36) + p('M10 25C9 17 13 15 17 15C13 11 13 3 16 1C19 3 20 8 20.500 12C21 8 24 3 27 3C28 7 26 12 23 14.500C28 16 29 20 26 21.500C25 23 23 23 23 25.500C19 27 13 27 10 25Z', a) + ci(24, 18, .9, e)
wolf = oval(36) + p('M9 24.500C5 22 5 17 8.500 15.500C8 18 9 20 11.500 20.500C11 15 14 12 17 10.500L15.500 6L20 7L25.500 1.500L27.500 3L25 6.500L27.500 7.500L23 10.500C23 14 23 16 24 18L25.500 23L28 24.500H22.500L21 19L20 24.500Z', a) + ci(21.300, 7.800, .7, e)
cube = lambda x, y: g(x, y, 0, R(0, 0, 8, 8, '#ffc23c', 1.200) + ci(2.700, 5.300, 1.200, '#e8952a') + ci(5.700, 2.700, 1, '#e8952a'))
MOTIF[37] = {
    0: (44, 18, L('M8 14C2 15 1 10 4 7', '#ee9fb0', 1.700) + P('M6 17C5 9 13 6 22 6C31 6 37 11 40 15C40 17 38 17 36 17Z', '#8f88ad') + C(24, 6, 5, '#8f88ad') + ci(24, 6, 3, '#eeb0bf') + D(32.500, 10.500, 1.200, '#251e38') + D(40, 14.500, 1.400, '#ee7f96')),
    2: (40, 17, P('M1 8L29 0C35 0 39 4 39 8V16H1Z', '#ffb52e') + P('M1 8H39V16H1Z', '#ffd062') + ci(10, 12, 2.200, '#e8952a') + ci(21, 13, 1.700, '#e8952a') + ci(31, 11, 2.500, '#e8952a')),
}
tuft = lambda x, c='#4c9a52': P(f'M{x} 11L{x+1} 4L{x+4} 8L{x+6} 0L{x+8} 8L{x+11} 3L{x+12} 11Z', c)
MOTIF[40] = {
    0: (52, 20, P('M0 20C4 11 12 9 18 9H34C40 9 48 11 52 20Z', '#a8744c') + P('M14 17C13 5 18 1 26 1C34 1 39 5 38 17Z', '#54486a') + E(26, 9.500, 4, 2.800, '#f48fa6') + D(20.500, 6.500, 1.100, '#fff') + D(31.500, 6.500, 1.100, '#fff') + P('M9 17C8 12 13 11 15 13L17 18H10ZM43 17C44 12 39 11 37 13L35 18H42Z', '#f2ae8a')),
    2: (46, 13, L('M3 9C7 1 13 1 16 6S25 12 29 6S37 2 41 4', '#f08aa0', 4.200) + D(41, 3.400, .8, '#54343c')),
}
ball = lambda x, y, c, r=3.7: ci(x, y, r, c)
MOTIF[43] = {
    0: (36, 20, P('M18 0L35 20H1Z', '#8a4b2b') + ball(18, 6.500, '#ffbc3a', 3) + ball(14.500, 11.700, '#e04a5a', 3) + ball(21.500, 11.700, '#4b8fd0', 3) + ''.join(ball(x, 16.900, c, 2.900) for x, c in ((11, '#55a860'), (18, '#a98ae0'), (25, '#ef8a4a')))),
    1: (22, 20, C(11, 10, 9.700, '#3a3546') + ci(11, 9.500, 4.700, W) + f'<path d="M11 9.300C8.500 8 9.500 5.900 11 5.900S13.500 8 11 9.300C8 10.600 9.300 13 11 13S14 10.600 11 9.300Z" fill="none" stroke="#3a3546" stroke-width="1.3"/>'),
}

# The layouts
def M(n, i): return MOTIF[n][i]
def k_(m, k): return (m[0] * k, m[1] * k, sc(m[2], k))
def flipm(m): return (m[0], m[1], f'<g transform="translate({m[0]} 0) scale(-1 1)">{m[2]}</g>')
def cor(where, m, k=1, side=6): w, h, b = k_(m, k); return corner(where, w, h, b, 4, side)
def on(edge, pct, m, k=1, over=4): w, h, b = k_(m, k); return at(edge, pct, w, h, b, over)
def strip(edge, tiles, k=1, pad=0, l=0, r=0, gap=None, how='space'):
    """tiles side by side make one tile; it repeats along the whole edge, whole tiles only."""
    if isinstance(tiles, tuple): tiles = [tiles]
    H = max(t[1] for t in tiles); x = pad / 2; out = ''
    for w, h, b in tiles: out += g(x, H - h if edge == 'top' else 0, 0, b); x += w + pad
    w, h, b = k_((x - pad / 2, H, out), k)
    if gap is None: gap = -4 if h <= 24 else 20 - h
    gap = min(gap, 20 - h)
    pr = 'preserveAspectRatio=%22none%22 ' if how == 'round' else ''
    px = lambda v: v if isinstance(v, str) else f'{v}px'
    return ('css', f'left:{px(l)};right:{px(r)};{edge}:{f(-(h+gap))}px;height:{f(h)}px;background:{uri(f(w), f(h), b).replace("viewBox", pr + "viewBox")} 0 0/{f(w)}px {f(h)}px {how} no-repeat;clip-path:inset(.6px 0)')
def bar(edge, l, r, y, h, bg, more=''): return ('css', f'left:{l}px;right:{r}px;{edge}:{f(-y)}px;height:{h}px;background:{bg};{more}')
def solid(c, w=6, rad=None): return ('css', f'inset:-{w-1}px;border:{w}px solid {c};border-radius:{11+w if rad is None else rad}px')
def stitch(c, w=1.5, d=2.8): return ('css', f'inset:-{d}px;border:{w}px dashed {c};border-radius:{11+d}px')
def hazard(c1, c2, w=8): return ('css', f'inset:-{w-1}px;padding:{w}px;border-radius:{11+w}px;background:repeating-linear-gradient(-55deg,{c1} 0 12px,{c2} 12px 24px);{MASK}')
fr = frame

# 1 Wash Day: the machine froths over along the top, the sun dries three things on the line below
sh = (18, 16, shirt(0).replace('translate(0 3)', 'translate(0 0)')); so = lambda c: (11.5, 14, sock(0, c).replace('translate(0 3)', 'translate(0 0)'))
towel = (15, 16, R(0, 0, 15, 16, '#ffc65c', 1) + R(0, 10, 15, 2.500, '#e8604c'))
washer = (30, 28, R(1, 0, 28, 28, '#dfe9ee', 3) + R(1, 0, 28, 7, '#8fb0bf', 3) + R(1, 4, 28, 3, '#8fb0bf') + R(4, 2, 9, 2.500, '#dfe9ee', 1) + ci(21, 3.300, 1.500, '#e8604c') + ci(25.500, 3.300, 1.500, '#ffc65c')
    + ci(15, 17.500, 9, '#5d8696') + ci(15, 17.500, 7, '#bfe9f3') + P('M8 17.500C11 15 13 20 16 17.500C18.500 15.500 20 17 22 17.500A7 7 0 0 1 8 17.500Z', '#45b8d0') + ci(12.500, 14.500, 1.500, '#fff') + ci(17, 13.500, 1, '#fff'))
suds = (86, 18, ''.join(ci(x, y, q, c) + ci(x - q * .3, y - q * .35, q * .25, '#fff') for x, y, q, c in ((7, 11, 6, '#a9dfe6'), (19, 5, 3.500, '#cdeff6'), (28, 13, 4, '#8fd3de'), (41, 8, 5.500, '#cdeff6'), (53, 13.500, 3, '#a9dfe6'), (63, 5, 3, '#8fd3de'), (74, 11, 5, '#a9dfe6'))))
sun = (28, 28, ''.join(g(14, 14, a, R(-1.300, -14, 2.600, 5, '#f5b82e', 1.300)) for a in range(0, 360, 45)) + ci(14, 14, 7.500, '#ffc94d'))
def hung(m): return (m[0], m[1] + 2, g(0, 2, 0, m[2]) + R(m[0] * .2, 0, 2, 5, '#b98a54', .8) + R(m[0] * .8 - 2, 0, 2, 5, '#b98a54', .8))
fr(1, [solid('#55b7bd')], [strip('top', suds, 1, 0, 62, 46, 1), corner('tl', 30, 28, washer[2], 8, -18), corner('tr', 28, 28, sun[2], 8, 6),
    on('bottom', 25, hung(sh), 1.45, 7), on('bottom', 50, (12, 18, g(0, 2, 0, so('#e8604c')[2]) + R(2.800, 0, 2.200, 5, '#b98a54', .8)), 1.45, 7), on('bottom', 75, hung(towel), 1.45, 7)])
# 2 Sunny Side: two slices jump up in the middle, the pan slides in at the corner
egg = (34, 16, P('M3 9C0 4 6 0 13 1C18 -1 27 0 30 4C35 7 34 13 27 14C21 17 14 14 9 15C4 15 1 12 3 9Z', '#fff') + L('M3 10C1 13 5 15 9 15C14 14 21 17 27 14C31 13 33 11 33 9', '#f1d9a8', 1.400) + ci(17, 7.500, 4.600, '#ffbc18') + ci(15.500, 6, 1.200, '#ffe08a'))
fr(2, [solid('#d9762f', 6)], [strip('top', [(17, 16, toast(0)), egg], 1.6, 12, 14, 14, -5.5), cor('bl', M(2, 0), 1.8), cor('br', M(2, 2), 1.7, -16)])
# 3 Hardware Drawer: a screw in every corner, one big wrench
head = lambda a: (22, 22, C(11, 11, 10.500, '#7d95a5') + ci(11, 11, 8, '#a9bfcb') + g(11, 11, a, L('M-5 0H5M0 -5V5', '#4d6374', 2.600)))
fr(3, [solid('#7d95a5', 5)], [corner('tl', 22, 22, head(20)[2], 6, 8), corner('tr', 22, 22, head(50)[2], 6, 8), corner('bl', 22, 22, head(70)[2], 6, 8), corner('br', 22, 22, head(10)[2], 6, 8),
 on('top', 34, M(3, 0), 1.75), strip('bottom', (18, 11, screw(0, .5)), 1.5, 20, 26, 130, 1), cor('br', M(3, 3), 1.8, -28)])
# 4 Pickles: slices all along the bottom, the jar at the end
slc = (15, 15, C(7.500, 7.500, 7.300, '#5fa843') + ci(7.500, 7.500, 5.400, '#cfe78a') + ''.join(E(7.5 + 2.6 * math.cos(t), 7.5 + 2.6 * math.sin(t), 1.500, .8, '#5fa843', math.degrees(t)) for t in (0, 1.257, 2.513, 3.770, 5.027)))
fr(4, [solid('#4c9a3f', 7)], [strip('bottom', slc, 1.4, 9, 14, 14), cor('tr', M(4, 0), 1.2, 2), on('top', 28, M(4, 1), 1.9, 0)])
# 5 Pencil Case: one pencil as long as the row
tip = (30, 16, P('M30 0L0 8L30 16Z', '#f3d3a2') + P('M10.500 5.200L0 8L10.500 10.800Z', '#5c567c'))
end = (22, 16, R(0, 0, 7, 16, '#a9b4c2') + P('M7 0H15C23 0 23 16 15 16H7Z', '#f38696') + L('M2.500 0V16M5 0V16', '#7f8b9c', 1))
fr(5, [solid('#efb02e', 5)], [bar('bottom', 33, 22, 20, 16, 'linear-gradient(#3b78b5 0 30%,#5b9ddb 30% 70%,#4b8fd0 70%)'), corner('bl', 30, 16, tip[2], -4, -4), corner('br', 22, 16, end[2], -4, -1), on('top', 22, M(5, 2), 1.6, -4), cor('tr', M(5, 1), 1.5, -14)])
# 6 Bath Time: foam to the brim, the duck in it
foam = (72, 14, ''.join(ci(x, y, q, c) for x, y, q, c in ((0, 11, 7, '#cdeff6'), (72, 11, 7, '#cdeff6'), (12, 9, 8, '#a9e2ee'), (25, 11, 7, '#cdeff6'), (37, 8, 7.500, '#bfe9f3'), (49, 11, 7, '#a9e2ee'), (61, 9, 7.500, '#cdeff6'))) + ''.join(ci(x, y, 1.600, '#fff') for x, y in ((9, 6), (35, 5), (58, 6))))
fr(6, [solid('#45b8d0', 6)], [strip('top', foam, 1, 0, 14, 14, 2, 'round'), on('top', 70, M(6, 0), 1.45, 3), strip('bottom', (12, 14.500, g(6, .5, 0, P('M0 0C3.500 5 5 6.500 5 8.500A5 5 0 0 1 -5 8.500C-5 6.500 -3.500 5 0 0Z', '#45b8d0'))), 1.1, 26, 20, 20, 3)])
# 7 Dog Walk: a stitched collar, paw prints the whole way
fr(7, [solid('#2fa39e', 7), stitch('#d6f2ee')], [cor('tr', M(7, 0), 1.25, 4), strip('bottom', [(9, 12, paw(0, 0)), (9, 12, paw(0, 3))], 1.35, 12, 20, 20, 3), cor('tl', M(7, 3), 1.7, 6), on('top', 36, M(7, 2), 1.4), on('top', 66, M(7, 2), 1.4)])
# 8 Moving Day: everything stacked at one end
stack = (92, 28, box(0, 10, 24, 18) + box(25, 0, 22, 28) + box(48, 14, 20, 14) + box(51, 2, 15, 12) + g(70, 13, 0, sc(M(8, 3)[2], .95)))
tape = (40, 12, P('M0 0L3 2L0 4L3 6L0 8L3 10L0 12H40L37 10L40 8L37 6L40 4L37 2L40 0Z', '#f0d08c'))
fr(8, [solid('#b98a5a', 7)], [cor('tr', stack, 1, -10), on('bottom', 16, M(8, 2), 1.7), on('bottom', 52, tape, 1, 8), on('top', 38, M(8, 0), 1.6)])
# 9 Crossword: the squares are the frame
sq = lambda ch, x: R(x, 0, 12, 12, '#4d4f74' if ch == '#' else '#c3cde0', 1)
cells = lambda s: (13 * len(s), 12, ''.join(sq(ch, i * 13 + .5) for i, ch in enumerate(s)))
fr(9, [solid('#4d4f74', 5, 5)], [strip('top', cells('oo#oooo#o'), 1, 0, 0, 0, 5, 'round'), strip('bottom', cells('o#ooo#ooo'), 1, 0, 0, 0, 5, 'round'), corner('br', 72, 27, g(4, 6, 7, sc(M(9, 1)[2], 1.3)), 8, 2)])
# 10 Lemonade: half slices along the bottom, a tall glass in the middle
hs = (26, 13, P('M0 0H26A13 13 0 0 1 0 0Z', '#f0b91c') + P('M2.500 0H23.500A10.500 10.500 0 0 1 2.500 0Z', '#fff3a8') + L('M13 0V9.500M13 0L6.500 7M13 0L19.500 7', '#f0b91c', 1.400))
fr(10, [solid('#f0c419', 6)], [strip('bottom', hs, 1.2, 9, 16, 16), on('top', 50, M(10, 1), 1.4), on('top', 33, M(10, 0), 1.45, -3), on('top', 67, flipm(M(10, 0)), 1.45, -3)])
# 11 Bike Ride: a road below, the rider ahead of the wind
fr(11, [solid('#58b5b1', 5)], [on('top', 74, M(11, 0), 1.4), strip('top', (46, 14, L('M2 3H30M12 11H40', '#a9d8d6', 2.200)), 1, 14, 20, 'calc(26% + 34px)', 5), bar('bottom', 0, 0, 20, 14, 'repeating-linear-gradient(90deg,#f4d35e 0 22px,#0000 22px 40px) 9px 50%/100% 2.5px no-repeat,#6a7487', 'border-radius:4px')])
# 12 Jigsaw: a row of joined pieces with one missing
def jig(x, c): return P(f'M{x} 0H{x+26}V5.500A4 4 0 1 1 {x+26} 12.500V18H{x}Z', c)
joined = (130, 18, ''.join(jig(x, c) for x, c in ((104, '#ef7358'), (78, '#a98ae0'), (52, '#49b9af'), (26, '#ffb92e'), (0, '#8763c5'), (-26, '#ef7358'))))
fr(12, [solid('#8763c5', 5)], [strip('top', joined, 1, 0, 14, 84, 2, 'round'), corner('tr', 30, 18, jig(0, '#ffb92e'), -2, -14), on('bottom', 76, (40, 27, g(9, 1, 14, sc(jig(0, '#49b9af'), 1.1))), 1, 7)])
# 13 Bin Night: the truck is already at the first house, and everything is out
def bin_(c, d, l): return (20, 21, g(2, 4, -8, R(-1, -2, 18, 3.200, l, 1.200)) + P('M2 5H18L16 20H4Z', c) + L('M7 8V16M10 8V16M13 8V16', d, 1.500) + ci(15, 19, 2, '#39505a'))
truck = (54, 27, R(0, 1, 33, 19, '#58a97f', 3) + R(4, 5, 25, 3, '#3a7d5b', 1) + R(4, 11, 25, 3, '#3a7d5b', 1) + P('M35 6H45L51 13V20H35Z', '#f5c34d') + P('M38 8.500H44L48 13H38Z', '#d3ecf3') + R(0, 19, 52, 3, '#5b6b75', 1) + ''.join(ci(x, 22.500, 4.500, '#39505a') + ci(x, 22.500, 1.800, '#b9c6cc') for x in (10, 22, 43)))
papers = (22, 15, ''.join(R(x, y, 20, 3.200, c, .8) for x, y, c in ((1, 0, '#e9e2cf'), (0, 4, '#d3c9b0'), (2, 8, '#e9e2cf'), (0, 12, '#d3c9b0'))) + R(10, 0, 2, 15, '#c0683f'))
coon = (28, 19, P('M4 1L10 4H18L24 1L25 9C25 15 20 19 14 19C8 19 3 15 3 9Z', '#8793a0') + P('M3.500 9C7 6 11 8 14 11C17 8 21 6 24.500 9C24 13 19 14.500 14 12C9 14.500 4 13 3.500 9Z', '#3f4a55') + ci(9, 10, 1.500, '#fff') + ci(19, 10, 1.500, '#fff') + P('M10 14C12 12.500 16 12.500 18 14C17 17.500 11 17.500 10 14Z', '#e6ebee') + ci(14, 14, 1.500, '#2c343c'))
peel = (22, 13, P('M11 1C13 5 19 6 21 11C16 12 12 9 11 6C10 9 6 12 1 11C3 6 9 5 11 1Z', '#f5c34d') + P('M9.500 5C9 8 9.500 11 11 13C12.500 11 13 8 12.500 5Z', '#ffdc7a') + R(10, 0, 2, 3, '#8a6a2c', .8))
fr(13, [solid('#409870', 6)], [strip('top', [bin_('#5b86c4', '#a9c4e6', '#3e64a0'), (17, 17, bag(1, '#66727e')), papers, bin_('#2c8c63', '#8fd3b0', '#f5c34d')], 1.25, 8, 76, 14, -5), corner('tl', 54, 27, truck[2], 7, -12),
    strip('bottom', (30, 4, R(0, 0, 30, 4, '#94a3ad', 1)), 1, 16, 14, 14, 8), on('bottom', 22, peel, 1.3, 4), on('bottom', 50, coon, 1.35, 6), on('bottom', 80, M(13, 2), 1.5)])
# 14 Paper Clips: a chain of clips, a heart at the end
cl = lambda c, x: g(x, 0, 0, L('M7 3H29A5.500 5.500 0 0 1 29 14H6A4 4 0 0 1 6 6H27', c, 2.600))
fr(14, [solid('#86a9da', 5)], [strip('bottom', (124, 17, cl('#ed5770', 0) + cl('#4f6bb5', 31) + cl('#f5bb42', 62) + cl('#4bb39c', 93) + cl('#4bb39c', -31)), 1, 0, 14, 14, 2, 'round'), cor('tr', M(14, 3), 1.5, -16), on('top', 24, M(14, 1), 1.5)])
# 16 Bowling Alley: the ball on its way to the pins
rack_ = (58, 20, ''.join(g(x, 1, 0, pin) for x in (5, 17, 29, 41, 53)))
spd = lambda y, w: bar('top', 14, 0, y, 2.4, '#c3b3ea', f'right:auto;width:calc(26% - {w}px);border-radius:2px')
fr(16, [solid('#7a5cc0', 6)], [spd(16, 42), spd(10, 56), on('top', 26, M(16, 1), 1.2), cor('tr', rack_, 1.4, -8), on('bottom', 50, M(16, 3), 1.7)])
# 17 Fruit Stand: an awning over the row, fruit under it
aw = (40, 18, ''.join(P(f'M{x} 0H{x+20}V10A10 8 0 0 1 {x} 10Z', c) for x, c in ((0, '#e94f3d'), (20, '#fbe3c0'))) + R(0, 0, 40, 3, '#b8392c'))
ap, ba, pe = (15, 16, apple(0)), M(17, 1), (27, 16, M(17, 3)[2])
fr(17, [solid('#55944e', 5)], [strip('top', aw, 1, 0, 0, 0, 2, 'round'), strip('bottom', [ap, ba, pe], 1.3, 8, 14, 14)])
# 18 Window Seat: a trail across the sky, clouds below
plane = (44, 17, M(18, 0)[2][M(18, 0)[2].index('<g '):].replace('translate(32 0)', 'translate(0 0)'))
cl1, cl2 = (31, 12, cloud(1, '#b3d8ee')), (22, 9, cloud(.7, '#d3e9f6'))
fr(18, [solid('#578ad1', 7), ('css', 'inset:-1.5px;border:1.5px solid #cfe1f7;border-radius:12.5px')], [bar('top', 16, 84, 13, 3, 'linear-gradient(90deg,#afcdf000,#afcdf0)', 'border-radius:2px'), bar('top', 60, 84, 7.500, 2, 'linear-gradient(90deg,#afcdf000,#afcdf0)'), cor('tr', plane, 1.6, -8), strip('bottom', [cl1, cl2], 1.4, 12, 10, 10, 3)])
# 19 City Pigeons: a full wire, and the bag they are waiting for
pg = (25, 16, pig); pgf = flipm(pg)
bagp = (60, 15, M(19, 2)[2])
fr(19, [solid('#8391a8', 5)], [strip('top', [pg, pgf], 1.4, 13, 14, 14, -3.5), on('bottom', 74, bagp, 1.7)])
# 20 Grocery Run: a barcode as long as the row
bc = ((0, 4), (6, 2), (10, 6), (19, 2), (23, 4), (30, 2), (34, 2), (39, 6), (48, 4), (55, 2), (59, 2), (64, 5))
melon = (18, 18, M(20, 1)[2][M(20, 1)[2].index('<circle'):].replace('cx="32"', 'cx="9"').replace('M29 2C26 7 26 12 29 17M35 2C38 7 38 12 35 17M32 1V18', 'M6 2C3 7 3 12 6 17M12 2C15 7 15 12 12 17M9 1V18'))
milk = (18, 18, M(20, 1)[2][:M(20, 1)[2].index('<circle')])
bread = (24, 14, P('M2 13C-1 9 1 3 6 2H18C23 3 25 9 22 13Z', '#d9924a') + L('M7 4L10 9M12 4L15 9M17 4L20 9', '#f6d3a0', 1.700))
carrot = (14, 20, P('M7 8L5 1M7 8L9 0', 'none') + L('M7 7L3.500 1.500M7 7V.8M7 7L10.500 1.500', '#5fa84f', 2) + P('M2.500 7H11.500L8 19C7.500 20 6.500 20 6 19Z', '#ee8a3a') + L('M4 10H7M7 14H9', '#c9651f', 1.200))
jam = (15, 18, R(1, 0, 13, 4, '#f29bac', 1) + R(0, 4.500, 15, 13.500, '#d94f68', 3) + R(2.500, 8, 10, 6, '#fff2d2', 1))
eggs = (28, 13, ''.join(E(x, 6, 3.600, 5, '#f4dfc3') for x in (5, 14, 23)) + P('M0 6H28L26 13H2Z', '#8f9ab8'))
tag = (34, 17, P('M0 8.500L8 0H33V17H8Z', '#ffc94d') + ci(8, 8.500, 2, '#8a6a1c') + L('M15 5.500H28M15 11.500H24', '#b57f12', 2))
fr(20, [solid('#5aa7be', 6)], [strip('bottom', (74, 15, ''.join(R(x, 0, w, 15, '#6d7596') for x, w in bc)), 1, 0, 14, 14, 5, 'round'), cor('tl', M(20, 0), 1.4, -10), strip('top', [milk, bread, carrot, jam, eggs, melon], 1.3, 8.500, 70, 10, -4.300), on('bottom', 78, tag, 1.45, 4.700)])
# 21 Alpine Lift: cabins and chairs share the cable; trees, skis and a chalet under the peaks
cable = lambda w: L(f'M0 1.500H{w}', '#6a7f92', 1.600)
cabin = L('M13 1.500V6', '#6a7f92', 1.800) + R(1, 5.500, 24, 14.500, '#eb5442', 3) + R(4, 8, 8, 5.500, '#d8ecf4', 1) + R(14, 8, 8, 5.500, '#d8ecf4', 1)
chair = L('M10 1.500V9H4V15H15', '#6a7f92', 1.800) + ci(11, 6.500, 2.600, '#f3c9a0') + P('M8.500 5.500A2.800 2.800 0 0 1 14 5.500Z', '#f0b43c') + R(7.500, 9, 7, 6, '#3d9c8c', 1.500) + L('M14 14L17 18', '#35516b', 2.400) + L('M12 19.300L22 17.300', '#eb5442', 1.500)
lift = (142, 20, cable(142) + g(20, 0, 0, cabin) + g(97, 0, 0, chair))
pine = lambda x, y, k: g(x, y, 0, sc(P('M6 0L11 7H8.500L12 13H0L3.500 7H1Z', '#3f8f6d') + R(5, 13, 2, 3, '#8a6244'), k))
rng = (142, 20, P('M0 20L22 3L44 20Z', '#86b3cb') + P('M26 20L56 0L86 20Z', '#5d8fae') + P('M56 0L67.500 7.700L62 7L56 10.500L50 7L44.500 7.700Z', '#fff') + P('M22 3L30.500 9.600L26 8.500L22 11L18 8.500L13.500 9.600Z', '#fff') + P('M100 20L122 5L142 20Z', '#86b3cb') + P('M122 5L130 10.500L126 10L122 12.500L118 10L114 10.500Z', '#fff') + pine(82, 3, 1.060) + pine(94, 7, .8) + pine(8, 9, .68))
chalet = (36, 26, R(25, 2, 4, 9, '#8a5a3c') + R(5, 11, 26, 15, '#c98545') + P('M0 13L18 0L36 13L33.500 16L18 5L2.500 16Z', '#fff') + R(9, 16, 6, 5, '#ffe08a', .5) + R(20, 15, 7, 11, '#7a4a2a', .8))
skis = (30, 27, g(15, 14, 24, R(-2, -13, 4, 26, '#eb5442', 2) + R(-2, -3, 4, 5, '#ffd0c6')) + g(15, 14, -24, R(-2, -13, 4, 26, '#f0b43c', 2) + R(-2, -3, 4, 5, '#fff0c4')))
fr(21, [solid('#4382a2', 5)], [strip('top', lift, 1, 0, 8, 8, 0, 'round'), strip('bottom', rng, 1, 0, 6, 6, 0, 'round'), on('bottom', 82, chalet, 1, 6), corner('bl', 30, 27, skis[2], 7, -4)])
# 22 Car Wash: strips hang along the bottom, the car comes out in foam
cur = (48, 15, ''.join(P(f'M{x} 0H{x+8}V12A4 3 0 0 1 {x} 12Z', c) for x, c in ((0, '#ef5252'), (8, '#2d96c8'), (16, '#ffd359'), (24, '#ef5252'), (32, '#2d96c8'), (40, '#ffd359'))))
suds = (40, 12, C(6, 7, 5, '#8fd6ee') + C(16, 5, 4, '#b5e4f4') + C(25, 8, 3.500, '#8fd6ee') + C(34, 5, 2.500, '#b5e4f4'))
fr(22, [solid('#2d96c8', 7)], [strip('bottom', cur, 1, 0, 12, 12, 5, 'round'), on('top', 78, M(22, 0), 1.4), on('top', 57, suds, 1.35, -4), on('top', 38, suds, .9, -4)])
# 23 Badminton: the net runs the length of the court
net = (32, 16, R(0, 0, 32, 3, '#26735c') + L('M0 7.500H32M0 11.500H32M0 15.500H32M4 3V16M12 3V16M20 3V16M28 3V16', '#7dbfa8', 1.100))
fr(23, [solid('#38a17f', 5)], [strip('bottom', net, 1, 0, 12, 12, 4, 'round'), corner('tl', 74, 28, g(6, 3, 8, sc(M(23, 0)[2], 1.5)), 8, 5), ('css', "left:84px;right:44px;top:-19px;height:15px;background:url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 15%22 preserveAspectRatio=%22none%22%3E%3Cpath d=%22M1 14C28 -3 72 -3 99 12%22 fill=%22none%22 stroke=%22%2394a3ad%22 stroke-width=%222%22 stroke-dasharray=%226 7%22 vector-effect=%22non-scaling-stroke%22/%3E%3C/svg%3E') 0 0/100% 100% no-repeat"), corner('tr', 32, 28, g(30, 6, 62, sc(M(23, 2)[2], 1.3)), 8, 0)])
# 24 On Air: a sound wave the length of the row
wv = [(3, '#8bcdb8'), (6, '#e84f4d'), (9, '#ffc154'), (5, '#8bcdb8'), (8, '#e84f4d'), (4, '#ffc154'), (7, '#8bcdb8'), (9, '#e84f4d'), (5, '#ffc154'), (2.500, '#8bcdb8')]
fr(24, [solid('#646687', 6)], [strip('top', (70, 18, ''.join(R(i * 7 + 1.500, 9 - h, 4, 2 * h, c, 2) for i, (h, c) in enumerate(wv))), 1, 0, 16, 16, 2, 'round'), cor('br', M(24, 2), 1.4, -12), on('bottom', 22, M(24, 0), 1.4)])
# 25 Squirrel Cache: the map, all the way to the X
fr(25, [solid('#b8673a', 6)], [cor('tl', M(25, 0), 1.4, -8), strip('top', [(13, 16, acorn(0))], 1.25, 26, 90, 16, 0), bar('bottom', 24, 56, 13, 3, 'repeating-linear-gradient(90deg,#b39a88 0 10px,#0000 10px 18px)'), corner('br', 26, 20, L('M5 4L21 18M21 4L5 18', '#ed5152', 4.500), 0, -22)])
# 26 Under Construction: hazard tape for a frame
fr(26, [hazard('#f6ae23', '#4a5266')], [on('top', 50, M(26, 1), 1.65), cor('br', M(26, 2), 1.6, -8), strip('bottom', (18, 16, cone(1)), 1.45, 14, 10, 100, -4)])
# 27 Beachcomber Crab: footprints lead to the crab, sand below
fp = (24, 9, E(4, 2, 2.700, 1.400, '#d99a4a', 25) + E(4, 7.500, 2.700, 1.400, '#d99a4a', -25) + E(15, 2.500, 2.700, 1.400, '#d99a4a', 25) + E(15, 7, 2.700, 1.400, '#d99a4a', -25))
sand = (90, 12, P('M0 0H90V6C80 13 66 11 56 7C46 3 38 12 24 11C12 11 6 6 0 6Z', '#f0c987') + ''.join(ci(x, y, 1.100, '#d9a55c') for x, y in ((12, 5), (27, 7), (43, 3), (62, 6), (78, 6))))
fr(27, [solid('#2bafb8', 6)], [strip('bottom', sand, 1.2, 0, 14, 14, 5, 'round'), cor('tr', M(27, 0), 1.55, 0), strip('top', fp, 1.2, 0, 90, 78, 6), cor('tl', M(27, 1), 1.45, -2)])
# 28 Hair Salon: a comb the length of the row, and the barber's pole
pole = (18, 28, R(2.500, 5, 13, 18, '#fff') + '<svg x="2.5" y="5" width="13" height="18" viewBox="0 0 10 18" preserveAspectRatio="none">' + ''.join(P(f'M0 {y+5}L10 {y}V{y+3.200}L0 {y+8.200}Z', c) for y, c in ((-8, '#4b7fd0'), (-2, '#e8504a'), (4, '#4b7fd0'), (10, '#e8504a'), (16, '#4b7fd0'))) + '</svg>' + R(1, 3, 16, 3.500, '#a9b4c6', 1.200) + R(1, 21.500, 16, 3.500, '#a9b4c6', 1.200) + ci(9, 2.200, 2.200, '#c9d2df') + R(6, 25, 6, 3, '#8492a8', 1))
cmb = (24, 18, R(0, 0, 24, 6, '#6a63c0') + ''.join(R(x, 5, 3, 13, '#6a63c0', 1.500) for x in (1.500, 7.500, 13.500, 19.500)))
fr(28, [solid('#9486de', 5)], [strip('bottom', cmb, 1, 0, 16, 16, 2, 'round'), corner('tl', 78, 28, sc(M(28, 0)[2], 1.6), 8, 4), on('top', 80, M(28, 1), 1.5), on('top', 42, pole, 1, 8), on('top', 61, pole, 1, 8)])
cookie = (46, 18, g(22, 2, 12, R(0, 0, 23, 6.500, '#c9b48c', .8) + R(.8, .8, 21.400, 4.900, '#fff', .4) + R(10, 2.600, 10, 1.300, '#da4236')) + P('M3 14C-2 6 5 0 16 0C27 0 34 6 29 14C26 18 20 15 18.500 10L16 6.500L13.500 10C12 15 6 18 3 14Z', '#e0a556') + P('M16 6.500C15 4 16 1.500 18 .3C27 1 33 7 29 14C26 18 20 15 18.500 10Z', '#cc8c3e'))
# 29 Takeout: chopsticks as long as the row
fr(29, [solid('#da4236', 6)], [on('top', 50, M(29, 1), 1.45), bar('bottom', 14, 24, 12, 4, 'linear-gradient(90deg,#c98545 80%,#a9452f 80%)', 'border-radius:2px'), bar('bottom', 24, 14, 19, 4, 'linear-gradient(90deg,#d99a58 80%,#a9452f 80%)', 'border-radius:2px'), cor('tl', M(29, 0), 1.35, -6), cor('tr', cookie, 1.45, -2)])
# 30 Duck Crossing: ducklings the whole way across
ck = (19, 10, sc(duck(1, '#ffc83d', '#ffc83d', '#f28b30'), .68).replace('scale(0.7)', 'scale(0.68)'))
ck = (21, 12, g(1, 0, 0, duck(.7, '#ffc83d', '#ffc83d', '#f28b30')))
fr(30, [solid('#4aa06a', 6)], [strip('top', ck, 1.1, 12, 14, 72, 4.500), corner('tr', 48, 28, g(2, 2, 0, duck(1.6, '#a9825a', '#2f7d55', '#ffc83d')), 8, -12), strip('bottom', (30, 15, P('M7 0H24L17 15H0Z', '#aeb9c1')), 1, 6, 12, 12, 5)])
# 31 Fire Station: the ladder reaches the far end
lad = (18, 10, R(0, 0, 18, 2.600, '#8a9ab3') + R(0, 7.400, 18, 2.600, '#8a9ab3') + R(8, 0, 2.600, 10, '#8a9ab3'))
fr(31, [solid('#7588a6', 5)], [strip('top', lad, 1, 0, 70, 50, 8, 'round'), cor('tl', M(31, 0), 1.35, -4), cor('tr', M(31, 1), 1.6, 2), on('bottom', 76, M(31, 2), 1.7), on('bottom', 34, M(31, 3), 1.45, -2.600)])
# 34 Shadow Theatre: curtain above, footlights below
sw = (44, 15, P('M0 0H44V3C41 16 25 16 22 5C19 16 3 16 0 3Z', '#d64b54') + P('M0 0H44V2.500H0Z', '#ffbc54') + R(20.500, 3, 3, 11, '#ffbc54', 1.500))
fl = (18, 12, P('M1 9C1 -2 17 -2 17 9Z', '#ffbc54') + ci(9, 6, 2.600, '#fff0b1') + R(0, 9, 18, 3, '#c9822a', 1))
fr(34, [solid('#863452', 6)], [strip('top', sw, 1, 0, 40, 40, 5, 'round'), strip('bottom', fl, 1.2, 22, 14, 14, 3.500), corner('tl', 36, 27, rab, 7, 5), corner('tr', 36, 27, wolf, 7, 5)])
# 37 Cheese Heist: a trail of cheese, and who is following it
rind = (96, 12, R(0, 0, 96, 12, '#ffc23c') + ''.join(ci(x, y, q, '#d98a1c') for x, y, q in ((14, 7, 3.500), (40, 4, 2.200), (62, 8, 3), (84, 5, 2.400))))
fr(37, [solid('#ffc23c', 6)], [strip('bottom', rind, 1, 0, 4, 4, 3, 'round'), strip('top', cube(0, 0) and (8, 8, cube(0, 0)), 1.5, 14, 96, 84, 5), cor('tl', M(37, 0), 1.55, -4), cor('tr', M(37, 2), 1.6, 0)])
# 38 Bat Cave: rock teeth along the roof, one big bat
tee = (86, 18, P('M0 0H86V2L76 14L66 3L56 18L44 3L36 11L28 2L15 16L4 2L0 3Z', '#8f7bd0'))
fr(38, [solid('#58459c', 7)], [strip('bottom', tee, 1, 0, 10, 10, 2, 'round'), on('top', 50, M(38, 1), 1.75, 0), on('top', 26, M(38, 2), 1.5, -4), on('top', 76, M(38, 2), 1.2, -8), ])
# 40 Mole Patrol: a lawn on top, carrots below
lawn = (48, 14, tuft(0) + tuft(12, '#86c25a') + tuft(24) + tuft(36, '#6fb24f') + R(0, 10.500, 48, 3.500, '#4c9a52'))
car_ = (13, 16, P('M0 0H13C13 7 9 12 6.500 16C4 12 0 7 0 0Z', '#ee8a3a') + L('M3 4H7M6.500 8H10', '#c9641c', 1.400))
wm = M(40, 2)
fr(40, [solid('#93603f', 7)], [strip('top', lawn, 1, 0, 12, 12, 4, 'round'), strip('bottom', [car_, car_, (wm[0] * .8, 13, sc(wm[2], .8))], 1.35, 15, 16, 16), on('top', 64, M(40, 0), 1.4)])
# 43 Pool Hall: the cue lies along the rail
bl_ = lambda c, x: g(x, 0, 0, ci(8, 8, 8, c) + ci(8, 8, 3.400, '#fff') + ci(5.500, 4, 1.200, '#ffffff99'))
fr(43, [solid('#8a4b2b', 8), ('css', 'inset:-3px;border:4px solid #2f9d96;border-radius:14px')], [bar('bottom', 12, 30, 18, 8, 'linear-gradient(90deg,#7a3a3a 28%,#f0dcae 28% 29.5%,#c98545 29.5%)', 'clip-path:polygon(0 0,100% 25%,100% 75%,0 100%)'), corner('br', 18, 12, R(0, 4, 4, 6, '#f0dcae') + R(4, 4, 4, 6, '#4b8fd0', 1), -6, -18), cor('tr', M(43, 0), 1.4, -10), on('top', 14, M(43, 1), 1.35), on('top', 34, (16, 16, bl_('#ffbc3a', 0)), 1.1, 0), on('top', 50, (16, 16, bl_('#e04a5a', 0)), 1.1, 0), on('top', 66, (16, 16, bl_('#4b8fd0', 0)), 1.1, 0)])
if __name__=='__main__':
    from kit import build
    build('N2',141,[FRAMES[n] for n in sorted(FRAMES)],'35 of the 50 named by GPT')
