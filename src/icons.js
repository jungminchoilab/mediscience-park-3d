const paths={
  search:'M20.5 20.5 16 16 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
  menu:'M4 5h16M4 12h16M4 19h16',close:'M6 6l12 12M18 6 6 18',
  map:'m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2z M9 3v15M15 6v15',
  cube:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
  hill:'M2 19 9 4l5 9 3-5 5 11z M7 9l3 1 1-2',
  layers:'m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2 M12 17h.01',
  all:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  cap:'m1 9 11-5 11 5-11 5zM5 11v5q7 6 14 0v-5M22 10v6',
  office:'M2 21h20M5 21V3h10v18M15 9h5v12M9 7h2M9 11h2M9 15h2M9 21v-2h2v2',
  tree:'M12 15v7M9 18h6a5 5 0 0 0 3-9 6 6 0 1 0-12 0 5 5 0 0 0 3 9M12 16l3-3M12 15l-2-2',
  bus:'M6 3h12q2 0 2 3v11q0 2-2 2H6q-2 0-2-2V6q0-3 2-3M4 7h16M4 13h16M7 16h1M16 16h1M7 19v2M17 19v2',
  park:'M8 20V4h5a5 5 0 1 1 0 10H8',door:'M3 21h18M6 21V3h12v18M10 12h.1',
  flask:'M8 3h8M10 3v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
  dna:'M3 3c0 17 18 1 18 18M3 21C3 4 21 20 21 3M4 7h5M15 17h5M7 17h4M13 7h4',
  plus:'M4 12h16M12 4v16',minus:'M4 12h16',
  fit:'M3 9V5q0-2 2-2h4M15 3h4q2 0 2 2v4M21 15v4q0 2-2 2h-4M9 21H5q-2 0-2-2v-4',
  rotate:'M20 6v5h-5M4 18v-5h5M20 11a8 8 0 0 0-14-4M4 13a8 8 0 0 0 14 4',
  arrow:'m9 5 7 7-7 7',swap:'M7 20V4L3 8M17 4v16l4-4',
  route:'M6 17a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5M18 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5M9 19.5h8a3.75 3.75 0 0 0 0-7.5H7a3.75 3.75 0 0 1 0-7.5h8',
  external:'M14 3h7v7M21 3 10 14M10 5H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-5'
}
export const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[id]+'"/></svg>'
