/**
 * HappyNewYear 2027 — Handcrafted Vietnamese Woodblock & Lacquerware Inline SVG Artworks
 * Aesthetic Lineage: Đông Hồ · Hàng Trống · Thủy Mặc Giấy Dó · Sơn Mài Thếp Vàng
 *
 * Palette Tokens:
 * - Sumi ink:         #221914
 * - Sepia:            #574234
 * - Vermilion:        #B82B1E / #A22015
 * - Antique gold:     #DFB153 / #FAE3A7 / #F2CF7E
 * - Aged giấy dó:     #FAF3E3
 * - Deep lacquer:     #7F1811 / #4A110E / #4E110E
 * - Jade:             #255748
 *
 * Security: Pure CSP-safe inline SVG strings (zero <script>, zero event handlers, zero inline styles).
 */

function buildEnvelopeSvg(uid, motifMarkup) {
  const goldId = `lixi-${uid}-gold`;
  const foilId = `lixi-${uid}-foil`;
  const rubyId = `lixi-${uid}-ruby`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 220" class="envelope-art-svg" aria-hidden="true">
  <defs>
    <linearGradient id="${goldId}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAE3A7"/>
      <stop offset="46%" stop-color="#F2CF7E"/>
      <stop offset="100%" stop-color="#DFB153"/>
    </linearGradient>
    <linearGradient id="${foilId}" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#DFB153"/>
      <stop offset="52%" stop-color="#FAE3A7"/>
      <stop offset="100%" stop-color="#F2CF7E"/>
    </linearGradient>
    <radialGradient id="${rubyId}" cx="50%" cy="46%" r="54%">
      <stop offset="0%" stop-color="#4E110E" stop-opacity="0.46"/>
      <stop offset="72%" stop-color="#4E110E" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#4E110E" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <!-- Double-hairline woodblock outer & inner border -->
  <rect x="6" y="6" width="128" height="208" rx="6" fill="none" stroke="url(#${goldId})" stroke-width="1" opacity="0.82"/>
  <rect x="10.5" y="10.5" width="119" height="199" rx="3.5" fill="none" stroke="#FAE3A7" stroke-width="0.55" opacity="0.46"/>

  <!-- Four corner hồi văn (Vietnamese L-fret woodblock meanders, compact at bottom for calligraphy breathing room) -->
  <g fill="none" stroke="url(#${goldId})" stroke-width="1.05" stroke-linecap="square" stroke-linejoin="miter" opacity="0.88">
    <path d="M10.5 28 V10.5 H28 V16.2 H16.2 V23.4 H21.8 V19.5 H19.4"/>
    <path d="M129.5 28 V10.5 H112 V16.2 H123.8 V23.4 H118.2 V19.5 H120.6"/>
    <path d="M10.5 194.5 V209.5 H25.5 V204.4 H15.6 V198.4 H20.4 V201.6 H18.2"/>
    <path d="M129.5 194.5 V209.5 H114.5 V204.4 H124.4 V198.4 H119.6 V201.6 H121.8"/>
  </g>

  <!-- Corner jewel studs & side filigree ticks -->
  <g fill="#FAE3A7" opacity="0.72">
    <circle cx="14" cy="14" r="0.9"/>
    <circle cx="126" cy="14" r="0.9"/>
    <circle cx="14" cy="206" r="0.9"/>
    <circle cx="126" cy="206" r="0.9"/>
    <path d="M10.5 104 L13 112 L10.5 120" fill="none" stroke="#F2CF7E" stroke-width="0.75"/>
    <path d="M129.5 104 L127 112 L129.5 120" fill="none" stroke="#F2CF7E" stroke-width="0.75"/>
  </g>

  <!-- Subtle embossed medallion frame (breathing room above y=58 for 3D flap & below y=170 for calligraphy) -->
  <g>
    <circle cx="70" cy="112" r="47.5" fill="url(#${rubyId})"/>
    <circle cx="70" cy="112" r="49.5" fill="none" stroke="url(#${goldId})" stroke-width="0.95" opacity="0.76"/>
    <circle cx="70" cy="112" r="46.4" fill="none" stroke="#FAE3A7" stroke-width="0.65" stroke-dasharray="1.6 3.1" opacity="0.58"/>
    <circle cx="70" cy="112" r="43.5" fill="none" stroke="#F2CF7E" stroke-width="0.55" opacity="0.46"/>
    <!-- Cardinal floral diamond studs on medallion ring -->
    <g fill="#FAE3A7" opacity="0.82">
      <polygon points="70,60.2 72.2,62.5 70,64.8 67.8,62.5"/>
      <polygon points="70,159.2 72.2,161.5 70,163.8 67.8,161.5"/>
      <polygon points="18.2,112 20.5,109.8 22.8,112 20.5,114.2"/>
      <polygon points="117.2,112 119.5,109.8 121.8,112 119.5,114.2"/>
    </g>
  </g>

  <!-- Woodblock Gold-Foil Engraving Motif -->
  ${motifMarkup.replaceAll('__GOLD__', `url(#${goldId})`).replaceAll('__FOIL__', `url(#${foilId})`)}

  <!-- Delicate filigree divider above bottom calligraphy label zone -->
  <g opacity="0.74">
    <path d="M29 175.5 H59 M81 175.5 H111" fill="none" stroke="url(#${goldId})" stroke-width="0.75" stroke-linecap="round"/>
    <path d="M62 175.5 Q66 172.8 70 175.5 Q74 178.2 78 175.5" fill="none" stroke="#FAE3A7" stroke-width="0.85" stroke-linecap="round"/>
    <polygon points="70,173.4 72.1,175.5 70,177.6 67.9,175.5" fill="#FAE3A7"/>
  </g>
</svg>`;
}

const MOTIF_CARP = `
  <!-- 0. Cá Chép Trông Trăng (Lý Ngư Vọng Nguyệt — Đông Hồ woodblock) -->
  <g stroke-linecap="round" stroke-linejoin="round">
    <!-- Delicate sky cloud scroll behind moon -->
    <path d="M63 75 C67 71 76 71 79 75 C83 74 87 76 86 79 C81 80 73 79 65 79" fill="none" stroke="#FAE3A7" stroke-width="0.85" opacity="0.62"/>
    <circle cx="38" cy="79" r="0.9" fill="#FAE3A7" opacity="0.8"/>
    <circle cx="63" cy="83" r="0.8" fill="#FAE3A7" opacity="0.7"/>
    <circle cx="44" cy="98" r="0.75" fill="#F2CF7E" opacity="0.65"/>

    <!-- Golden crescent moon with subtle aura (clean separation from leaping carp snout) -->
    <circle cx="46.5" cy="82.5" r="11.8" fill="none" stroke="#FAE3A7" stroke-width="0.45" stroke-dasharray="1.2 2.4" opacity="0.45"/>
    <path d="M50.8 72.8 C39.8 72.8 35.6 83.8 42.2 90.6 C47 94.8 54.6 92.6 57.2 87.8 C51.4 90.1 45.6 87 44.6 81.2 C43.9 76.6 46.8 73.8 50.8 72.8 Z" fill="__FOIL__" stroke="#4E110E" stroke-width="0.7"/>

    <!-- Leaping Đông Hồ carp dorsal fin -->
    <path d="M74 87 C82 81 93 84 98 92 C94 96 95 104 93 112 C88 106 83 96 74 87 Z" fill="#4E110E" fill-opacity="0.58" stroke="__GOLD__" stroke-width="1.05"/>
    <path d="M79 88 L90 88 M83 93 L94 94 M86 99 L93 101 M88 105 L93 107" fill="none" stroke="#FAE3A7" stroke-width="0.65" opacity="0.8"/>

    <!-- Pectoral & ventral fins -->
    <path d="M68 104 C59 105 51 111 49 117 C55 117 62 115 68 111 Z" fill="#4E110E" fill-opacity="0.55" stroke="__GOLD__" stroke-width="1"/>
    <path d="M65 108 L54 114 M66 110 L58 115" fill="none" stroke="#FAE3A7" stroke-width="0.6" opacity="0.78"/>
    <path d="M74 118 C67 121 63 126 64 130 C69 129 73 126 76 122 Z" fill="#4E110E" fill-opacity="0.48" stroke="__GOLD__" stroke-width="0.85"/>

    <!-- Sweeping forked carp tail fin -->
    <path d="M81 124 C89 122 99 122 105 127 C99 130 94 132 88 132 C93 135 96 140 94 145 C86 142 80 137 77 129 Z" fill="#4E110E" fill-opacity="0.6" stroke="__GOLD__" stroke-width="1.1"/>
    <path d="M83 126 C90 125 96 126 101 127.5 M82 128 C88 130 92 130.5 96 130.5 M81 130 C86 134 90 138 92 142 M79 131 C82 135 85 138 88 140.5" fill="none" stroke="#FAE3A7" stroke-width="0.65" opacity="0.82"/>

    <!-- Graceful S-curve carp body -->
    <path d="M58 94 C61 87 70 84 79 87 C88 91 92 101 90 113 C88 120 84 126 80 129 C76 128 74 124 75 117 C76 111 71 106 64 103 C59 101 57 98 58 94 Z" fill="#4E110E" fill-opacity="0.72" stroke="__FOIL__" stroke-width="1.35"/>

    <!-- Carp head details: gill arch, almond eye, whiskers (râu cá chép) -->
    <path d="M68 89 C72 93 72 99 67 103" fill="none" stroke="#FAE3A7" stroke-width="1.05"/>
    <path d="M70.5 90.5 C73.5 94 73.5 98.5 70 102" fill="none" stroke="#F2CF7E" stroke-width="0.65" opacity="0.78"/>
    <circle cx="64" cy="93.5" r="2.1" fill="#FAE3A7"/>
    <circle cx="63.7" cy="93.4" r="1.05" fill="#4E110E"/>
    <path d="M58.5 95.5 C53 96.5 49 100 47 104.5 M59 97.5 C55 100 53 103.5 53 107.5" fill="none" stroke="#FAE3A7" stroke-width="0.9"/>

    <!-- Engraved Đông Hồ scalloped carp scales -->
    <g fill="none" stroke="#F2CF7E" stroke-width="0.72" opacity="0.88">
      <path d="M73 91 A3.4 3.4 0 0 1 75 96 M77.5 92.5 A3.4 3.4 0 0 1 79.5 97.5 M82 95 A3.4 3.4 0 0 1 83.5 100"/>
      <path d="M73.5 97.5 A3.4 3.4 0 0 1 75.5 102.5 M78 99.5 A3.4 3.4 0 0 1 80 104.5 M82.5 102 A3.4 3.4 0 0 1 84 107"/>
      <path d="M75.5 104.5 A3.3 3.3 0 0 1 77.5 109.5 M80 107 A3.3 3.3 0 0 1 81.5 112 M84 109.5 A3.1 3.1 0 0 1 85 114.2"/>
      <path d="M77.5 112.5 A3 3 0 0 1 79 117 M81.5 114.8 A3 3 0 0 1 82.5 119.2 M78 119.5 A2.8 2.8 0 0 1 79.5 123.5"/>
    </g>

    <!-- Stylized thủy ba water waves & crescent moon reflection -->
    <g fill="none" stroke="__GOLD__" stroke-width="1.05">
      <path d="M30 139 C35 133 43 133 48 139 C53 133 61 133 66 139 C71 134 79 134 84 139 C89 134 97 133 102 138 C105 135 108 135 110 138"/>
      <path d="M33 145 C39 140 47 140 53 145 C59 140 67 140 73 145 C79 140 87 140 93 145 C98 141 103 141 107 144.5" stroke-width="0.9" opacity="0.86"/>
      <path d="M40 150.5 C46 146.5 54 146.5 60 150.5 C66 146.5 74 146.5 80 150.5 C86 146.5 94 146.5 100 150.5" stroke-width="0.8" opacity="0.72"/>
      <!-- Curling spray crests -->
      <path d="M34 135 C31 131 35 126 39 129 C37 131 36 132 37 133.5" stroke="#FAE3A7" stroke-width="0.85"/>
      <path d="M104 135 C107 131 104 127 100 129.5" stroke="#FAE3A7" stroke-width="0.85"/>
    </g>
    <!-- Shimmering moon reflection on water -->
    <path d="M46 148 H56 M48.5 152.5 H53.5 M50 155.8 H52.5" fill="none" stroke="#FAE3A7" stroke-width="0.9" opacity="0.84"/>
  </g>
`;

const MOTIF_KAPOK = `
  <!-- 1. Cành Hoa Gạo Khai Xuân (Gnarled Kapok Branch, 5-Petal Blossom, 2 Buds & Corner Clouds) -->
  <g stroke-linecap="round" stroke-linejoin="round">
    <!-- Auspicious corner clouds balancing diagonal branch -->
    <g fill="none" stroke="#FAE3A7" stroke-width="0.9" opacity="0.72">
      <path d="M30 85 C30 80 37 78 40 81 C43 76 52 77 53 82 C57 82 59 86 55 88 H34 C30 88 29 86 30 85 Z"/>
      <path d="M35 84.5 C37 82.5 41 82.5 43 84.5" stroke-width="0.65" opacity="0.78"/>
      <path d="M84 146 C84 142 90 140 93 142.5 C96 138 104 139 105 143.5 C108.5 144 110 147.5 106.5 149 H88 C84.5 149 83.5 147.5 84 146 Z"/>
      <path d="M90 145.5 C92 143.5 96 143.5 98 145.5" stroke-width="0.65" opacity="0.78"/>
    </g>

    <!-- Gnarled calligraphic kapok branch & spurs -->
    <path d="M22 144 C34 139 43 130 53 125 C61 121 67 117 75 111 C84 104 94 94 110 83" fill="none" stroke="#4E110E" stroke-width="4.4" opacity="0.6"/>
    <path d="M22 144 C34 139 43 130 53 125 C61 121 67 117 75 111 C84 104 94 94 110 83" fill="none" stroke="__GOLD__" stroke-width="2.1"/>
    <!-- Woodblock bark hatch texture & gnarl knots -->
    <path d="M38 135 C37 126 39 119 44 114 M54 124 C56 132 61 137 68 140 M85 103 C92 104 98 107 104 112 M96 93 C97 86 99 81 103 77" fill="none" stroke="__GOLD__" stroke-width="1.25"/>
    <path d="M29 140 L33 138 M47 127 L50 125.5 M80 107 L84 104" fill="none" stroke="#4E110E" stroke-width="0.9"/>

    <!-- Bud 1 (upper-right on twig) -->
    <g transform="translate(101 80) rotate(26)">
      <path d="M-4.5 2 C-5 -5 -2.5 -10 0 -12.5 C2.5 -10 5 -5 4.5 2 Z" fill="__FOIL__" stroke="#4E110E" stroke-width="0.75"/>
      <path d="M0 -12 V1" fill="none" stroke="#4E110E" stroke-width="0.6" opacity="0.7"/>
      <path d="M-5.5 0 C-5.5 5 -2.5 7.5 0 7.5 C2.5 7.5 5.5 5 5.5 0 C3 2 -3 2 -5.5 0 Z" fill="#4E110E" stroke="__GOLD__" stroke-width="0.95"/>
    </g>

    <!-- Bud 2 (left spur) -->
    <g transform="translate(44 110) rotate(-32)">
      <path d="M-4 1.5 C-4.4 -4.5 -2.2 -9 0 -11 C2.2 -9 4.4 -4.5 4 1.5 Z" fill="__FOIL__" stroke="#4E110E" stroke-width="0.75"/>
      <path d="M-4.8 0 C-4.8 4.4 -2.2 6.5 0 6.5 C2.2 6.5 4.8 4.4 4.8 0 C2.6 1.8 -2.6 1.8 -4.8 0 Z" fill="#4E110E" stroke="__GOLD__" stroke-width="0.9"/>
    </g>

    <!-- Small delicate spring leaves on lower spur -->
    <path d="M64 137 C68 134 73 135 76 139 C71 141 66 140 64 137 Z" fill="#4E110E" fill-opacity="0.55" stroke="#F2CF7E" stroke-width="0.8"/>
    <path d="M98 109 C103 107 109 109 111 114 C106 115 101 113 98 109 Z" fill="#4E110E" fill-opacity="0.55" stroke="#F2CF7E" stroke-width="0.8"/>

    <!-- Hero 5-Petal Hoa Gạo (Kapok Blossom) centered at (70, 108) -->
    <g transform="translate(70 108)">
      <!-- Subtle ruby calyx backing -->
      <circle cx="0" cy="0" r="8.5" fill="#4E110E" opacity="0.65"/>
      <!-- 5 velvety recurved woodblock petals (72 deg spacing) -->
      <g>
        <g transform="rotate(0)">
          <path d="M0 -3 C-7.5 -7 -10.5 -17.5 -4.2 -23.5 C-1.5 -25.8 1.5 -25.8 4.2 -23.5 C10.5 -17.5 7.5 -7 0 -3 Z" fill="#4E110E" fill-opacity="0.52" stroke="__FOIL__" stroke-width="1.25"/>
          <path d="M0 -5 V-21.5 M0 -11 L-3.8 -16.5 M0 -11 L3.8 -16.5" fill="none" stroke="#FAE3A7" stroke-width="0.68" opacity="0.85"/>
        </g>
        <g transform="rotate(72)">
          <path d="M0 -3 C-7.5 -7 -10.5 -17.5 -4.2 -23.5 C-1.5 -25.8 1.5 -25.8 4.2 -23.5 C10.5 -17.5 7.5 -7 0 -3 Z" fill="#4E110E" fill-opacity="0.52" stroke="__FOIL__" stroke-width="1.25"/>
          <path d="M0 -5 V-21.5 M0 -11 L-3.8 -16.5 M0 -11 L3.8 -16.5" fill="none" stroke="#FAE3A7" stroke-width="0.68" opacity="0.85"/>
        </g>
        <g transform="rotate(144)">
          <path d="M0 -3 C-7.5 -7 -10.5 -17.5 -4.2 -23.5 C-1.5 -25.8 1.5 -25.8 4.2 -23.5 C10.5 -17.5 7.5 -7 0 -3 Z" fill="#4E110E" fill-opacity="0.52" stroke="__FOIL__" stroke-width="1.25"/>
          <path d="M0 -5 V-21.5 M0 -11 L-3.8 -16.5 M0 -11 L3.8 -16.5" fill="none" stroke="#FAE3A7" stroke-width="0.68" opacity="0.85"/>
        </g>
        <g transform="rotate(216)">
          <path d="M0 -3 C-7.5 -7 -10.5 -17.5 -4.2 -23.5 C-1.5 -25.8 1.5 -25.8 4.2 -23.5 C10.5 -17.5 7.5 -7 0 -3 Z" fill="#4E110E" fill-opacity="0.52" stroke="__FOIL__" stroke-width="1.25"/>
          <path d="M0 -5 V-21.5 M0 -11 L-3.8 -16.5 M0 -11 L3.8 -16.5" fill="none" stroke="#FAE3A7" stroke-width="0.68" opacity="0.85"/>
        </g>
        <g transform="rotate(288)">
          <path d="M0 -3 C-7.5 -7 -10.5 -17.5 -4.2 -23.5 C-1.5 -25.8 1.5 -25.8 4.2 -23.5 C10.5 -17.5 7.5 -7 0 -3 Z" fill="#4E110E" fill-opacity="0.52" stroke="__FOIL__" stroke-width="1.25"/>
          <path d="M0 -5 V-21.5 M0 -11 L-3.8 -16.5 M0 -11 L3.8 -16.5" fill="none" stroke="#FAE3A7" stroke-width="0.68" opacity="0.85"/>
        </g>
      </g>
      <!-- Radiating kapok stamen crown -->
      <g stroke="#FAE3A7" stroke-width="0.85">
        <line x1="0" y1="0" x2="0" y2="-11.5"/>
        <line x1="0" y1="0" x2="7.2" y2="-9"/>
        <line x1="0" y1="0" x2="11" y2="-3.4"/>
        <line x1="0" y1="0" x2="9.4" y2="5.4"/>
        <line x1="0" y1="0" x2="4.4" y2="10.2"/>
        <line x1="0" y1="0" x2="-4.4" y2="10.2"/>
        <line x1="0" y1="0" x2="-9.4" y2="5.4"/>
        <line x1="0" y1="0" x2="-11" y2="-3.4"/>
        <line x1="0" y1="0" x2="-7.2" y2="-9"/>
      </g>
      <g fill="#FAE3A7">
        <circle cx="0" cy="-12" r="1.25"/>
        <circle cx="7.6" cy="-9.4" r="1.15"/>
        <circle cx="11.5" cy="-3.6" r="1.15"/>
        <circle cx="9.8" cy="5.7" r="1.15"/>
        <circle cx="4.6" cy="10.7" r="1.15"/>
        <circle cx="-4.6" cy="10.7" r="1.15"/>
        <circle cx="-9.8" cy="5.7" r="1.15"/>
        <circle cx="-11.5" cy="-3.6" r="1.15"/>
        <circle cx="-7.6" cy="-9.4" r="1.15"/>
      </g>
      <circle cx="0" cy="0" r="3.6" fill="#4E110E" stroke="#FAE3A7" stroke-width="1"/>
      <circle cx="0" cy="0" r="1.2" fill="#FAE3A7"/>
    </g>
  </g>
`;

const MOTIF_COIN = `
  <!-- 2. Kim Tiền & Mây Ngũ Sắc (Ancient Square-Hole Bronze Coin, Clouds & Silk Tassel) -->
  <g stroke-linecap="round" stroke-linejoin="round">
    <!-- Left & Right Scrolling Mây Ngũ Sắc (Auspicious Ruyi Clouds) -->
    <g fill="#4E110E" fill-opacity="0.36" stroke="__GOLD__" stroke-width="1">
      <!-- Left layered cloud scroll -->
      <path d="M41 94 C33 91 26 95.5 26 102 C22 104.5 22 111.5 27 114 C25 119.5 30.5 125 37.5 122.5 C40.5 125.5 44.5 124.5 45.5 120.5"/>
      <path d="M35 100 C30.8 100 29.6 104.5 32.8 106.8 C35 108 37.2 106.2 36.6 104" fill="none" stroke="#FAE3A7" stroke-width="0.8"/>
      <path d="M35.5 114.5 C31 114.5 30.8 119 34.4 119.5" fill="none" stroke="#FAE3A7" stroke-width="0.75"/>
      <path d="M31 89 C36.5 84.5 44 83.5 49 86.5 M29 127 C35 132 43 133 48.5 129.5" fill="none" stroke="#F2CF7E" stroke-width="0.82" opacity="0.85"/>
      <path d="M34 86.5 C37 84 41.5 83.8 44 85.2" fill="none" stroke="#FAE3A7" stroke-width="0.65" opacity="0.7"/>

      <!-- Right layered cloud scroll -->
      <path d="M99 94 C107 91 114 95.5 114 102 C118 104.5 118 111.5 113 114 C115 119.5 109.5 125 102.5 122.5 C99.5 125.5 95.5 124.5 94.5 120.5"/>
      <path d="M105 100 C109.2 100 110.4 104.5 107.2 106.8 C105 108 102.8 106.2 103.4 104" fill="none" stroke="#FAE3A7" stroke-width="0.8"/>
      <path d="M104.5 114.5 C109 114.5 109.2 119 105.6 119.5" fill="none" stroke="#FAE3A7" stroke-width="0.75"/>
      <path d="M109 89 C103.5 84.5 96 83.5 91 86.5 M111 127 C105 132 97 133 91.5 129.5" fill="none" stroke="#F2CF7E" stroke-width="0.82" opacity="0.85"/>
      <path d="M106 86.5 C103 84 98.5 83.8 96 85.2" fill="none" stroke="#FAE3A7" stroke-width="0.65" opacity="0.7"/>
    </g>

    <!-- Top Mystic Silk Cord & Knot -->
    <g fill="none" stroke="__FOIL__" stroke-width="1.05">
      <line x1="70" y1="65" x2="70" y2="79"/>
      <path d="M64 71.5 C61 68.5 65 65.5 70 69.5 C75 65.5 79 68.5 76 71.5 C79 74.5 75 77.5 70 73.5 C65 77.5 61 74.5 64 71.5 Z" fill="#4E110E" fill-opacity="0.5"/>
      <circle cx="70" cy="71.5" r="1.6" fill="#FAE3A7" stroke="none"/>
    </g>

    <!-- Bottom Knot & Flowing Ceremonial Silk Tassel -->
    <g>
      <path d="M70 135 V141" stroke="__GOLD__" stroke-width="1.2"/>
      <polygon points="70,138.5 74.5,142.5 70,146.5 65.5,142.5" fill="#4E110E" stroke="__FOIL__" stroke-width="1"/>
      <path d="M65.5 147.5 Q70 145.5 74.5 147.5 L75.5 150 Q70 151.2 64.5 150 Z" fill="__GOLD__" stroke="#4E110E" stroke-width="0.55"/>
      <!-- Combed golden tassel strands -->
      <g fill="none" stroke="#FAE3A7" stroke-width="0.75" opacity="0.9">
        <path d="M65.8 150.5 C64.5 154 63.8 157.5 63.5 160"/>
        <path d="M67.6 150.8 C67 154.8 66.6 158 66.5 160.8"/>
        <path d="M70 151 V161.5" stroke-width="0.9"/>
        <path d="M72.4 150.8 C73 154.8 73.4 158 73.5 160.8"/>
        <path d="M74.2 150.5 C75.5 154 76.2 157.5 76.5 160"/>
      </g>
    </g>

    <!-- Ornate Ancient Square-Hole Bronze Coin centered at (70, 107) -->
    <g transform="translate(70 107)">
      <circle cx="0" cy="0" r="28" fill="#4E110E" fill-opacity="0.7" stroke="__FOIL__" stroke-width="2.1"/>
      <circle cx="0" cy="0" r="24.5" fill="none" stroke="#FAE3A7" stroke-width="0.9"/>
      <circle cx="0" cy="0" r="22" fill="none" stroke="#F2CF7E" stroke-width="0.65" stroke-dasharray="1.3 2.4" opacity="0.72"/>

      <!-- Four Engraved Auspicious Petals (N, S, E, W) -->
      <g fill="#F2CF7E" fill-opacity="0.22" stroke="#FAE3A7" stroke-width="0.9">
        <path d="M0 -9.5 C-4.8 -12.5 -5.2 -18.5 0 -21.2 C5.2 -18.5 4.8 -12.5 0 -9.5 Z"/>
        <path d="M0 9.5 C-4.8 12.5 -5.2 18.5 0 21.2 C5.2 18.5 4.8 12.5 0 9.5 Z"/>
        <path d="M-9.5 0 C-12.5 -4.8 -18.5 -5.2 -21.2 0 C-18.5 5.2 -12.5 4.8 -9.5 0 Z"/>
        <path d="M9.5 0 C12.5 -4.8 18.5 -5.2 21.2 0 C18.5 5.2 12.5 4.8 9.5 0 Z"/>
      </g>
      <!-- Petal midribs & diagonal auspicious coin beads -->
      <g stroke="#FAE3A7" stroke-width="0.65" opacity="0.85">
        <line x1="0" y1="-11.5" x2="0" y2="-19"/>
        <line x1="0" y1="11.5" x2="0" y2="19"/>
        <line x1="-11.5" y1="0" x2="-19" y2="0"/>
        <line x1="11.5" y1="0" x2="19" y2="0"/>
      </g>
      <g fill="#FAE3A7" opacity="0.85">
        <circle cx="-12.5" cy="-12.5" r="1.4"/>
        <circle cx="12.5" cy="-12.5" r="1.4"/>
        <circle cx="-12.5" cy="12.5" r="1.4"/>
        <circle cx="12.5" cy="12.5" r="1.4"/>
      </g>

      <!-- Raised Square Center Hole -->
      <rect x="-8.4" y="-8.4" width="16.8" height="16.8" rx="1" fill="#4E110E" stroke="__FOIL__" stroke-width="1.6"/>
      <rect x="-6.2" y="-6.2" width="12.4" height="12.4" fill="none" stroke="#FAE3A7" stroke-width="0.6" opacity="0.7"/>
    </g>
  </g>
`;

const MOTIF_GOAT = `
  <!-- 3. Bé Dê Đinh Mùi 2027 (Folk Woodblock Zodiac Goat Medallion with Ridged Horns & Collar Bell) -->
  <g stroke-linecap="round" stroke-linejoin="round">
    <!-- Crown solar ornament above horns -->
    <g fill="#FAE3A7" opacity="0.84">
      <circle cx="70" cy="73.5" r="2.2"/>
      <path d="M62 75.5 Q66 72 70 73.5 Q74 72 78 75.5" fill="none" stroke="#FAE3A7" stroke-width="0.8"/>
    </g>

    <!-- Surrounding 5-petal spring blossoms -->
    <g transform="translate(36 116)" stroke="#FAE3A7" stroke-width="0.75" fill="#4E110E" fill-opacity="0.45">
      <circle cx="0" cy="-4.2" r="2.6"/><circle cx="4" cy="-1.3" r="2.6"/><circle cx="2.5" cy="3.4" r="2.6"/><circle cx="-2.5" cy="3.4" r="2.6"/><circle cx="-4" cy="-1.3" r="2.6"/>
      <circle cx="0" cy="0" r="1.5" fill="#FAE3A7" stroke="none"/>
    </g>
    <g transform="translate(104 116)" stroke="#FAE3A7" stroke-width="0.75" fill="#4E110E" fill-opacity="0.45">
      <circle cx="0" cy="-4.2" r="2.6"/><circle cx="4" cy="-1.3" r="2.6"/><circle cx="2.5" cy="3.4" r="2.6"/><circle cx="-2.5" cy="3.4" r="2.6"/><circle cx="-4" cy="-1.3" r="2.6"/>
      <circle cx="0" cy="0" r="1.5" fill="#FAE3A7" stroke="none"/>
    </g>
    <g transform="translate(46 144)" stroke="#F2CF7E" stroke-width="0.7" fill="#4E110E" fill-opacity="0.45">
      <circle cx="0" cy="-3.2" r="2"/><circle cx="3" cy="-1" r="2"/><circle cx="1.9" cy="2.6" r="2"/><circle cx="-1.9" cy="2.6" r="2"/><circle cx="-3" cy="-1" r="2"/>
      <circle cx="0" cy="0" r="1.2" fill="#FAE3A7" stroke="none"/>
    </g>
    <g transform="translate(94 144)" stroke="#F2CF7E" stroke-width="0.7" fill="#4E110E" fill-opacity="0.45">
      <circle cx="0" cy="-3.2" r="2"/><circle cx="3" cy="-1" r="2"/><circle cx="1.9" cy="2.6" r="2"/><circle cx="-1.9" cy="2.6" r="2"/><circle cx="-3" cy="-1" r="2"/>
      <circle cx="0" cy="0" r="1.2" fill="#FAE3A7" stroke="none"/>
    </g>

    <!-- Stylized folk shoulders with swirling Đông Hồ wool curls -->
    <path d="M47 148 C48 136 55 130 62 128 H78 C85 130 92 136 93 148 C85 153 55 153 47 148 Z" fill="#4E110E" fill-opacity="0.62" stroke="__GOLD__" stroke-width="1.15"/>
    <path d="M54 144 C52 141 55 138 58 140 C59 141 58.5 143 57 143 M86 144 C88 141 85 138 82 140 C81 141 81.5 143 83 143" fill="none" stroke="#F2CF7E" stroke-width="0.8" opacity="0.85"/>

    <!-- Curved ridged horns (sừng dê có đốt) -->
    <g>
      <path d="M62 91 C58 78 46 73 39 80 C36 83 37 89 41 89 C42 84 46 82 51 84 C54 86 56 89 57 93 Z" fill="__FOIL__" stroke="#4E110E" stroke-width="0.9"/>
      <path d="M78 91 C82 78 94 73 101 80 C104 83 103 89 99 89 C98 84 94 82 89 84 C86 86 84 89 83 93 Z" fill="__FOIL__" stroke="#4E110E" stroke-width="0.9"/>
      <!-- Engraved transverse woodblock horn ridges -->
      <g stroke="#4E110E" stroke-width="0.85" opacity="0.85">
        <path d="M56 88 L59 84 M51 84 L54 79 M46 82 L47 77 M41 83 L40 79"/>
        <path d="M84 88 L81 84 M89 84 L86 79 M94 82 L93 77 M99 83 L100 79"/>
      </g>
    </g>

    <!-- Leaf-shaped folk goat ears -->
    <path d="M56 97 C48 94 42 97 41 102 C46 105 52 104 56 102 Z" fill="#4E110E" fill-opacity="0.7" stroke="__GOLD__" stroke-width="1.1"/>
    <path d="M53 99.5 C49 98.5 46 99.5 44.5 101" fill="none" stroke="#FAE3A7" stroke-width="0.7"/>
    <path d="M84 97 C92 94 98 97 99 102 C94 105 88 104 84 102 Z" fill="#4E110E" fill-opacity="0.7" stroke="__GOLD__" stroke-width="1.1"/>
    <path d="M87 99.5 C91 98.5 94 99.5 95.5 101" fill="none" stroke="#FAE3A7" stroke-width="0.7"/>

    <!-- Sculpted auspicious folk goat head (gentle rounded cheeks & joyful woodblock expression) -->
    <path d="M54.5 96.5 C54.5 87.5 62 85 70 85 C78 85 85.5 87.5 85.5 96.5 C86.5 104.5 84.5 112 79.8 117.5 C76.6 121.2 73.5 123.4 70 123.4 C66.5 123.4 63.4 121.2 60.2 117.5 C55.5 112 53.5 104.5 54.5 96.5 Z" fill="#4E110E" fill-opacity="0.78" stroke="__FOIL__" stroke-width="1.35"/>

    <!-- Decorative woodblock wool tuft on crown -->
    <path d="M62.5 87.2 C63.8 82 67.8 81 70 83.4 C72.2 81 76.2 82 77.5 87.2 C74.2 89.2 65.8 89.2 62.5 87.2 Z" fill="__GOLD__" stroke="#4E110E" stroke-width="0.75"/>
    <path d="M66.8 85.6 C68.5 84 71.5 84 73.2 85.6" fill="none" stroke="#4E110E" stroke-width="0.6"/>

    <!-- Joyful arched eyes, delicate cheek swirls, gentle smile & goatee -->
    <path d="M59.8 103.8 Q63.5 100 67 103.8 M73 103.8 Q76.5 100 80.2 103.8" fill="none" stroke="#FAE3A7" stroke-width="1.3"/>
    <circle cx="59.4" cy="109.5" r="1.45" fill="#F2CF7E" opacity="0.45"/>
    <circle cx="80.6" cy="109.5" r="1.45" fill="#F2CF7E" opacity="0.45"/>
    <path d="M67.6 112.5 L70 115 L72.4 112.5 M70 115 V117.8 M66.2 117.4 Q70 120.4 73.8 117.4" fill="none" stroke="#FAE3A7" stroke-width="1.1"/>
    <!-- Folk curled goatee beard -->
    <path d="M67.2 123 C67.2 126.6 68.6 128.8 70 130.2 C71.4 128.8 72.8 126.6 72.8 123" fill="#4E110E" stroke="__GOLD__" stroke-width="0.95"/>

    <!-- Festive Embroidered Collar & Golden Jingle Bell -->
    <path d="M54 127.5 Q70 136.5 86 127.5 L87.5 133 Q70 142 52.5 133 Z" fill="#4E110E" stroke="__FOIL__" stroke-width="1.05"/>
    <g fill="#FAE3A7">
      <circle cx="58.5" cy="132" r="0.95"/>
      <circle cx="64" cy="134.5" r="0.95"/>
      <circle cx="76" cy="134.5" r="0.95"/>
      <circle cx="81.5" cy="132" r="0.95"/>
    </g>
    <!-- Hanging Bell -->
    <circle cx="70" cy="142.8" r="6.2" fill="__FOIL__" stroke="#4E110E" stroke-width="0.95"/>
    <path d="M65 143.5 H75" stroke="#4E110E" stroke-width="0.85"/>
    <circle cx="70" cy="145.4" r="1.45" fill="#4E110E"/>
    <path d="M66.5 148.5 C63.5 150.5 60.5 151.4 58.2 150.4 M73.5 148.5 C76.5 150.5 79.5 151.4 81.8 150.4" fill="none" stroke="#F2CF7E" stroke-width="0.95"/>
  </g>
`;

const MOTIF_LOTUS = `
  <!-- 4. Liên Hoa Cát Tường (Multi-Layered Sacred Lotus, Curved Leaves & Water Ripples) -->
  <g stroke-linecap="round" stroke-linejoin="round">
    <!-- Subtle luminous pollen halo above lotus crown -->
    <g fill="#FAE3A7" opacity="0.72">
      <circle cx="70" cy="69.5" r="1.3"/>
      <circle cx="62" cy="72" r="0.9"/>
      <circle cx="78" cy="72" r="0.9"/>
    </g>

    <!-- Slender rising lotus bud (right) & curled young leaf (left) -->
    <g>
      <path d="M97 95 C95 109 91 122 86 138" fill="none" stroke="__GOLD__" stroke-width="1.05"/>
      <path d="M98.5 81 C94 86 93 92 96.5 96.5 C100.5 94 102.5 87 98.5 81 Z" fill="#4E110E" fill-opacity="0.6" stroke="__FOIL__" stroke-width="1.05"/>
      <path d="M98.3 83 C97 88 96.8 92 97.2 95" fill="none" stroke="#FAE3A7" stroke-width="0.6"/>

      <path d="M41 96 C44 109 49 122 54 138" fill="none" stroke="__GOLD__" stroke-width="1"/>
      <path d="M36 93 C40 89 45 92 44 97 C41 98 37 97 36 93 Z" fill="#4E110E" fill-opacity="0.55" stroke="__GOLD__" stroke-width="0.95"/>
    </g>

    <!-- Curved Lotus Leaves (Lá Sen) flanking lower bloom -->
    <g>
      <!-- Left lotus pad -->
      <path d="M27 128 C29 118 42 114 54 119 C60 122 64 128 60 135 C52 138 35 137 27 128 Z" fill="#4E110E" fill-opacity="0.58" stroke="__GOLD__" stroke-width="1.1"/>
      <path d="M45 129 L33 125 M45 129 L38 120 M45 129 L48 119 M45 129 L56 124 M45 129 L55 132" fill="none" stroke="#F2CF7E" stroke-width="0.62" opacity="0.8"/>
      <!-- Right lotus pad -->
      <path d="M113 128 C111 118 98 114 86 119 C80 122 76 128 80 135 C88 138 105 137 113 128 Z" fill="#4E110E" fill-opacity="0.58" stroke="__GOLD__" stroke-width="1.1"/>
      <path d="M95 129 L107 125 M95 129 L102 120 M95 129 L92 119 M95 129 L84 124 M95 129 L85 132" fill="none" stroke="#F2CF7E" stroke-width="0.62" opacity="0.8"/>
    </g>

    <!-- Multi-Layered Sacred Lotus Flower centered at (70, 106) -->
    <g transform="translate(70 106)">
      <!-- Main stem down to water -->
      <line x1="0" y1="12" x2="0" y2="38" stroke="__GOLD__" stroke-width="1.35"/>

      <!-- Outer Tier: 4 broad fanned petals -->
      <path d="M-4 12 C-18 11 -30 4 -33 -6 C-22 -8 -11 -2 -4 6 Z" fill="#4E110E" fill-opacity="0.62" stroke="__GOLD__" stroke-width="1.1"/>
      <path d="M4 12 C18 11 30 4 33 -6 C22 -8 11 -2 4 6 Z" fill="#4E110E" fill-opacity="0.62" stroke="__GOLD__" stroke-width="1.1"/>
      <path d="M-6 13 C-16 18 -24 19 -28 15 C-22 10 -13 9 -6 11 Z" fill="#4E110E" fill-opacity="0.5" stroke="#F2CF7E" stroke-width="0.9"/>
      <path d="M6 13 C16 18 24 19 28 15 C22 10 13 9 6 11 Z" fill="#4E110E" fill-opacity="0.5" stroke="#F2CF7E" stroke-width="0.9"/>

      <!-- Middle Tier: 4 tall sculpted boat petals -->
      <path d="M-3 10 C-16 4 -24 -10 -20 -22 C-10 -18 -3 -7 -1 7 Z" fill="#4E110E" fill-opacity="0.72" stroke="__FOIL__" stroke-width="1.15"/>
      <path d="M3 10 C16 4 24 -10 20 -22 C10 -18 3 -7 1 7 Z" fill="#4E110E" fill-opacity="0.72" stroke="__FOIL__" stroke-width="1.15"/>
      <path d="M-16 -16 C-12 -8 -8 -1 -4 6 M16 -16 C12 -8 8 -1 4 6" fill="none" stroke="#FAE3A7" stroke-width="0.6" opacity="0.75"/>

      <!-- Inner Crown: Golden seedpod peeking behind inner petals -->
      <ellipse cx="0" cy="-12" rx="6.5" ry="3.2" fill="__FOIL__" stroke="#4E110E" stroke-width="0.7"/>
      <circle cx="-2.6" cy="-12.2" r="0.75" fill="#4E110E"/>
      <circle cx="0" cy="-12.6" r="0.75" fill="#4E110E"/>
      <circle cx="2.6" cy="-12.2" r="0.75" fill="#4E110E"/>

      <!-- Inner Left & Right Petals -->
      <path d="M-2 11 C-12 3 -14 -14 -8 -25 C-1 -19 1 -7 0 9 Z" fill="#4E110E" fill-opacity="0.78" stroke="__FOIL__" stroke-width="1.2"/>
      <path d="M2 11 C12 3 14 -14 8 -25 C1 -19 -1 -7 0 9 Z" fill="#4E110E" fill-opacity="0.78" stroke="__FOIL__" stroke-width="1.2"/>

      <!-- Hero Front Central Lotus Petal -->
      <path d="M0 13 C-9.5 4 -10 -15 0 -29 C10 -15 9.5 4 0 13 Z" fill="#4E110E" fill-opacity="0.86" stroke="__FOIL__" stroke-width="1.35"/>
      <path d="M0 -25 V9 M0 -16 C-3 -10 -4 -4 -3 3 M0 -16 C3 -10 4 -4 3 3" fill="none" stroke="#FAE3A7" stroke-width="0.7" opacity="0.85"/>
    </g>

    <!-- Calm Concentric Water Ripples -->
    <g fill="none" stroke="__GOLD__" stroke-linecap="round">
      <path d="M40 144 C52 141.5 88 141.5 100 144" stroke-width="0.9" opacity="0.82"/>
      <path d="M33 148.5 C49 145.2 91 145.2 107 148.5" stroke-width="0.85" opacity="0.72"/>
      <path d="M45 153 C56 150.8 84 150.8 95 153" stroke-width="0.75" opacity="0.62"/>
      <path d="M58 156.5 H82" stroke="#FAE3A7" stroke-width="0.7" opacity="0.52"/>
    </g>
  </g>
`;

const MOTIF_SWALLOWS = `
  <!-- 5. Song Én Báo Xuân (Twin Swallows, Rising Sun Medallion & Cloud Fretwork) -->
  <g stroke-linecap="round" stroke-linejoin="round">
    <!-- Top & Bottom Cloud Fretwork (Mây Hồi Văn) -->
    <g fill="none" stroke="__GOLD__" stroke-width="0.95" opacity="0.78">
      <path d="M44 74 H56 C58 70 64 69 67 72 C70 68.5 76 69.5 78 72.5 C81 70 86 71 87 74 H96"/>
      <path d="M36 149 H50 C52 145.5 58 145 61 148 C65 144 75 144 79 148 C82 145 88 145.5 90 149 H104"/>
      <path d="M48 154 H92" stroke="#FAE3A7" stroke-width="0.7" opacity="0.68"/>
    </g>

    <!-- Radiant Rising Sun Medallion centered at (70, 111) -->
    <g transform="translate(70 111)">
      <!-- 16 alternating long/short sharp woodblock sunbeams -->
      <g stroke="#FAE3A7" stroke-width="0.85" opacity="0.82">
        <line x1="0" y1="-17.5" x2="0" y2="-26"/><line x1="0" y1="17.5" x2="0" y2="26"/>
        <line x1="-17.5" y1="0" x2="-26" y2="0"/><line x1="17.5" y1="0" x2="26" y2="0"/>
        <line x1="-12.4" y1="-12.4" x2="-18.4" y2="-18.4"/><line x1="12.4" y1="-12.4" x2="18.4" y2="-18.4"/>
        <line x1="-12.4" y1="12.4" x2="-18.4" y2="18.4"/><line x1="12.4" y1="12.4" x2="18.4" y2="18.4"/>
      </g>
      <g stroke="#F2CF7E" stroke-width="0.65" opacity="0.62">
        <line x1="6.7" y1="-16.2" x2="8.8" y2="-21.4"/><line x1="16.2" y1="-6.7" x2="21.4" y2="-8.8"/>
        <line x1="16.2" y1="6.7" x2="21.4" y2="8.8"/><line x1="6.7" y1="16.2" x2="8.8" y2="21.4"/>
        <line x1="-6.7" y1="16.2" x2="-8.8" y2="21.4"/><line x1="-16.2" y1="6.7" x2="-21.4" y2="8.8"/>
        <line x1="-16.2" y1="-6.7" x2="-21.4" y2="-8.8"/><line x1="-6.7" y1="-16.2" x2="-8.8" y2="-21.4"/>
      </g>
      <!-- Concentric Sun Core -->
      <circle cx="0" cy="0" r="15.2" fill="#4E110E" fill-opacity="0.56" stroke="__FOIL__" stroke-width="1.4"/>
      <circle cx="0" cy="0" r="12" fill="none" stroke="#FAE3A7" stroke-width="0.7" opacity="0.78"/>
      <circle cx="0" cy="0" r="6.5" fill="__GOLD__" fill-opacity="0.22" stroke="#FAE3A7" stroke-width="0.75"/>
    </g>

    <!-- Upper-Left Swallow swooping gracefully rightward-up -->
    <g>
      <!-- Far swept wing -->
      <path d="M56 89 C52 80 42 74 33 75 C39 81 44 86 50 91 Z" fill="#4E110E" fill-opacity="0.7" stroke="__GOLD__" stroke-width="1"/>
      <!-- Sleek body + forked scissor tail -->
      <path d="M77 83 C72 82 67 84 62 87 C55 91 49 92 43 93 L28 91 L39 96 L31 102 L45 97 C53 96 61 95 68 91 C72 89 75 86 77 83 Z" fill="#4E110E" fill-opacity="0.86" stroke="__FOIL__" stroke-width="1.2"/>
      <!-- Near sweeping crescent wing -->
      <path d="M62 89 C57 96 52 103 44 108 C54 105 63 99 68 91 Z" fill="__FOIL__" stroke="#4E110E" stroke-width="0.85"/>
      <path d="M58 95 L49 103 M62 94 L55 101" fill="none" stroke="#4E110E" stroke-width="0.65" opacity="0.78"/>
      <!-- Swallow beak & eye -->
      <path d="M76.5 83.2 L81 82.4 L77 85" fill="__FOIL__"/>
      <circle cx="72.5" cy="84.8" r="0.95" fill="#FAE3A7"/>
    </g>

    <!-- Lower-Right Companion Swallow banking leftward-up -->
    <g>
      <!-- Far swept wing -->
      <path d="M84 132 C88 141 98 146 107 145 C101 139 96 134 90 130 Z" fill="#4E110E" fill-opacity="0.7" stroke="__GOLD__" stroke-width="1"/>
      <!-- Sleek body + forked scissor tail -->
      <path d="M63 137 C68 138 73 136 78 133 C85 129 91 128 97 127 L112 129 L101 124 L109 118 L95 123 C87 124 79 125 72 129 C68 131 65 134 63 137 Z" fill="#4E110E" fill-opacity="0.86" stroke="__FOIL__" stroke-width="1.2"/>
      <!-- Near sweeping crescent wing -->
      <path d="M78 131 C83 124 88 117 96 112 C86 115 77 121 72 129 Z" fill="__FOIL__" stroke="#4E110E" stroke-width="0.85"/>
      <path d="M82 125 L91 117 M78 126 L85 119" fill="none" stroke="#4E110E" stroke-width="0.65" opacity="0.78"/>
      <!-- Swallow beak & eye -->
      <path d="M63.5 136.8 L59 137.6 L63 135" fill="__FOIL__"/>
      <circle cx="67.5" cy="135.2" r="0.95" fill="#FAE3A7"/>
    </g>
  </g>
`;

export const LIXI_ENVELOPES = [
  {
    id: 0,
    word: 'An Khang',
    motifName: 'Cá Chép Trông Trăng',
    gradient: 'linear-gradient(158deg, #C43123 0%, #9E1E15 54%, #73140E 100%)',
    svgArt: buildEnvelopeSvg(0, MOTIF_CARP)
  },
  {
    id: 1,
    word: 'Thịnh Vượng',
    motifName: 'Cành Hoa Gạo Khai Xuân',
    gradient: 'linear-gradient(158deg, #BC2D20 0%, #8F1B14 54%, #67110C 100%)',
    svgArt: buildEnvelopeSvg(1, MOTIF_KAPOK)
  },
  {
    id: 2,
    word: 'Phát Tài',
    motifName: 'Kim Tiền & Mây Ngũ Sắc',
    gradient: 'linear-gradient(158deg, #B5281B 0%, #8A1912 52%, #5E100B 100%)',
    svgArt: buildEnvelopeSvg(2, MOTIF_COIN)
  },
  {
    id: 3,
    word: 'Như Ý',
    motifName: 'Bé Dê Đinh Mùi 2027',
    gradient: 'linear-gradient(158deg, #C93524 0%, #9A2016 55%, #6E130D 100%)',
    svgArt: buildEnvelopeSvg(3, MOTIF_GOAT)
  },
  {
    id: 4,
    word: 'Bình An',
    motifName: 'Liên Hoa Cát Tường',
    gradient: 'linear-gradient(158deg, #AD241B 0%, #821712 54%, #590E0B 100%)',
    svgArt: buildEnvelopeSvg(4, MOTIF_LOTUS)
  },
  {
    id: 5,
    word: 'Đại Cát',
    motifName: 'Song Én Báo Xuân',
    gradient: 'linear-gradient(158deg, #C02C1E 0%, #951C14 54%, #6B120C 100%)',
    svgArt: buildEnvelopeSvg(5, MOTIF_SWALLOWS)
  }
];

function buildStickPath(x, topY, height, widthTop, widthBottom, rotateDeg, fillGrad) {
  const halfT = widthTop / 2;
  const halfB = widthBottom / 2;
  const tipH = 16;
  const bottomY = topY + height;
  const pivotY = 136;

  return `<g transform="rotate(${rotateDeg} ${x} ${pivotY})">
    <path d="M${x - halfT} ${topY + 4} L${x} ${topY} L${x + halfT} ${topY + 4} L${x + halfB} ${bottomY} L${x - halfB} ${bottomY} Z" fill="url(#${fillGrad})" stroke="#221914" stroke-width="1.35" stroke-linejoin="round"/>
    <path d="M${x - halfT} ${topY + 4} L${x} ${topY} L${x + halfT} ${topY + 4} L${x + halfT - 0.3} ${topY + tipH} L${x - halfT + 0.3} ${topY + tipH} Z" fill="url(#shaker-crimson-tip)" stroke="#221914" stroke-width="1.2" stroke-linejoin="round"/>
    <line x1="${x - halfT + 0.7}" y1="${topY + tipH + 1.8}" x2="${x + halfT - 0.7}" y2="${topY + tipH + 1.8}" stroke="#DFB153" stroke-width="1.15"/>
    <line x1="${x}" y1="${topY + tipH + 5}" x2="${x}" y2="${bottomY - 8}" stroke="#574234" stroke-width="0.55" opacity="0.34"/>
  </g>`;
}

const STICKS_GROUP_A = [
  buildStickPath(95, 50, 92, 9.2, 7.6, -18, 'shaker-stick-warm'),
  buildStickPath(111, 41, 100, 9.4, 7.8, -9, 'shaker-stick-light'),
  buildStickPath(132, 38, 103, 9.4, 7.8, 2, 'shaker-stick-warm'),
  buildStickPath(151, 43, 98, 9.4, 7.8, 11, 'shaker-stick-light'),
  buildStickPath(167, 52, 90, 9.0, 7.4, 19, 'shaker-stick-warm')
].join('\n      ');

const STICKS_GROUP_B = [
  buildStickPath(90, 56, 86, 8.8, 7.4, -22, 'shaker-stick-light'),
  buildStickPath(104, 44, 98, 9.4, 7.8, -13, 'shaker-stick-warm'),
  buildStickPath(120, 36, 105, 9.6, 8.0, -4, 'shaker-stick-light'),
  buildStickPath(142, 39, 102, 9.6, 8.0, 6, 'shaker-stick-warm'),
  buildStickPath(159, 47, 94, 9.2, 7.6, 15, 'shaker-stick-light')
].join('\n      ');

const STICKS_GROUP_C = [
  buildStickPath(100, 49, 93, 9.2, 7.6, -15, 'shaker-stick-light'),
  buildStickPath(116, 42, 100, 9.4, 7.8, -6, 'shaker-stick-warm'),
  buildStickPath(137, 41, 101, 9.4, 7.8, 4, 'shaker-stick-light'),
  buildStickPath(147, 46, 96, 9.2, 7.6, 9, 'shaker-stick-warm'),
  buildStickPath(162, 53, 89, 9.0, 7.4, 17, 'shaker-stick-light')
].join('\n      ');

export const SHAKER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 310" class="shaker-svg" aria-hidden="true">
  <defs>
    <linearGradient id="shaker-smoke-grad" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" stop-color="#FAF3E3" stop-opacity="0"/>
      <stop offset="22%" stop-color="#FAF3E3" stop-opacity="0.46"/>
      <stop offset="68%" stop-color="#FAE3A7" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#FAF3E3" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="shaker-shadow-grad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#221914" stop-opacity="0.38"/>
      <stop offset="65%" stop-color="#221914" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#221914" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="shaker-interior" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1E0E09"/>
      <stop offset="100%" stop-color="#4A1F12"/>
    </linearGradient>
    <linearGradient id="shaker-bamboo-body" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#512412"/>
      <stop offset="16%" stop-color="#7E3E1C"/>
      <stop offset="34%" stop-color="#B96E35"/>
      <stop offset="47%" stop-color="#D4904D"/>
      <stop offset="64%" stop-color="#9A4E24"/>
      <stop offset="86%" stop-color="#6B2F16"/>
      <stop offset="100%" stop-color="#411A0D"/>
    </linearGradient>
    <linearGradient id="shaker-brass-rim" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#7B561F"/>
      <stop offset="22%" stop-color="#DFB153"/>
      <stop offset="42%" stop-color="#FAE3A7"/>
      <stop offset="68%" stop-color="#C99438"/>
      <stop offset="100%" stop-color="#684516"/>
    </linearGradient>
    <linearGradient id="shaker-stick-light" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FAF3E3"/>
      <stop offset="55%" stop-color="#EFE0BF"/>
      <stop offset="100%" stop-color="#D8BA84"/>
    </linearGradient>
    <linearGradient id="shaker-stick-warm" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#F2DFBA"/>
      <stop offset="55%" stop-color="#E2C48E"/>
      <stop offset="100%" stop-color="#C59D60"/>
    </linearGradient>
    <linearGradient id="shaker-crimson-tip" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#C93224"/>
      <stop offset="55%" stop-color="#B82B1E"/>
      <stop offset="100%" stop-color="#7F1811"/>
    </linearGradient>
    <linearGradient id="shaker-plaque-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#C63123"/>
      <stop offset="55%" stop-color="#A22015"/>
      <stop offset="100%" stop-color="#7F1811"/>
    </linearGradient>
  </defs>

  <!-- Grounded shadow under bamboo cylinder -->
  <ellipse cx="130" cy="289" rx="76" ry="15" fill="url(#shaker-shadow-grad)"/>
  <ellipse cx="130" cy="286" rx="52" ry="8" fill="#221914" opacity="0.22"/>

  <!-- 3 Layered Rising Translucent Incense Smoke Wisps -->
  <g fill="none" stroke="url(#shaker-smoke-grad)" stroke-linecap="round">
    <path class="incense-wisp-1" d="M84 184 C68 154 94 126 78 96 C64 68 94 42 81 10" stroke-width="5.2" opacity="0.72"/>
    <path class="incense-wisp-2" d="M176 176 C192 146 166 118 182 88 C194 62 166 36 178 10" stroke-width="3.8" opacity="0.62"/>
    <path class="incense-wisp-3" d="M60 202 C46 174 72 148 58 118 C48 92 74 68 65 36" stroke-width="2.6" opacity="0.48"/>
  </g>

  <!-- Cylinder hollow mouth back rim (sticks emerge from inside this cavity) -->
  <ellipse cx="130" cy="128" rx="56" ry="15.5" fill="url(#shaker-brass-rim)" stroke="#221914" stroke-width="2.2"/>
  <ellipse cx="130" cy="128.5" rx="50.5" ry="12.5" fill="url(#shaker-interior)" stroke="#221914" stroke-width="1.4"/>

  <!-- 15 Staggered Tapered Bamboo Fortune Sticks (3 animated shake groups) -->
  <g class="shaker-sticks">
    <g class="stick-group-a">
      ${STICKS_GROUP_A}
    </g>
    <g class="stick-group-b">
      ${STICKS_GROUP_B}
    </g>
    <g class="stick-group-c">
      ${STICKS_GROUP_C}
    </g>

    <!-- Prominent Drawn Bamboo Fortune Slip (JS injects text like "Số 18" into #drawn-slip-number) -->
    <g id="drawn-bamboo-slip" class="drawn-slip">
      <path d="M121.5 23 L130 18 L138.5 23 L137.2 142 L122.8 142 Z" fill="url(#shaker-stick-light)" stroke="#221914" stroke-width="1.8" stroke-linejoin="round"/>
      <!-- Crimson-dipped ceremonial tip -->
      <path d="M121.5 23 L130 18 L138.5 23 L138.2 41 L121.8 41 Z" fill="url(#shaker-crimson-tip)" stroke="#221914" stroke-width="1.45" stroke-linejoin="round"/>
      <!-- Antique gold foil collar band -->
      <rect x="122" y="41" width="16" height="3.2" fill="#F2CF7E" stroke="#221914" stroke-width="0.9"/>
      <!-- Subtle engraved ink cartouche around slip number -->
      <rect x="124.2" y="48" width="11.6" height="68" rx="2" fill="#FAF3E3" fill-opacity="0.65" stroke="#B82B1E" stroke-width="0.75" opacity="0.82"/>
      <text id="drawn-slip-number" x="130" y="82" text-anchor="middle" dominant-baseline="central" transform="rotate(-90 130 82)" fill="#221914" font-family="'Playfair Display', Georgia, serif" font-size="11.5" font-weight="700" letter-spacing="0.04em"></text>
    </g>
  </g>

  <!-- Lacquered Chestnut-Amber Bamboo Cylinder Body -->
  <g>
    <!-- Main bamboo body contour -->
    <path d="M74 128 C74 139 186 139 186 128 L182 276 C181.5 291 78.5 291 78 276 Z" fill="url(#shaker-bamboo-body)" stroke="#221914" stroke-width="2.6" stroke-linejoin="round"/>

    <!-- Fine vertical bamboo woodgrain & lacquer luster lines -->
    <g fill="none" stroke-linecap="round">
      <path d="M86 144 C86.5 186 87 232 88 274" stroke="#4A110E" stroke-width="1" opacity="0.34"/>
      <path d="M97 146 C97.5 190 98 236 98.5 278" stroke="#FAE3A7" stroke-width="1.4" opacity="0.22"/>
      <path d="M106 147 C106.5 192 107 238 107.5 280" stroke="#FAF3E3" stroke-width="3.2" opacity="0.14"/>
      <path d="M118 148 L118.5 282" stroke="#574234" stroke-width="0.9" opacity="0.28"/>
      <path d="M144 148 L143.5 282" stroke="#4A110E" stroke-width="0.9" opacity="0.28"/>
      <path d="M158 147 C157.5 192 157 238 156.5 280" stroke="#4A110E" stroke-width="1.2" opacity="0.34"/>
      <path d="M171 145 C170.5 188 170 234 169 276" stroke="#221914" stroke-width="1.1" opacity="0.32"/>
    </g>

    <!-- Antique Brass Rim Collar (Front Wrap) -->
    <path d="M73.5 127 C73.5 140.5 186.5 140.5 186.5 127 L186 138.5 C186 152 74 152 74 138.5 Z" fill="url(#shaker-brass-rim)" stroke="#221914" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M76.5 133 C98 142.5 162 142.5 183.5 133" fill="none" stroke="#FAE3A7" stroke-width="1.15" opacity="0.72"/>
    <path d="M76 136.8 C98 146.5 162 146.5 184 136.8" fill="none" stroke="#4A110E" stroke-width="0.9" opacity="0.5"/>
    <!-- Subtle antique brass rim rivets -->
    <g fill="#FAE3A7" stroke="#221914" stroke-width="0.75">
      <circle cx="92" cy="141.2" r="1.7"/>
      <circle cx="130" cy="144.8" r="1.8"/>
      <circle cx="168" cy="141.2" r="1.7"/>
    </g>

    <!-- Sculpted Bamboo Node Band 1 (Upper Node) -->
    <g>
      <path d="M75.5 164 C96 173.5 164 173.5 184.5 164" fill="none" stroke="#4A110E" stroke-width="5.2" opacity="0.48"/>
      <path d="M75.5 162 C96 171.5 164 171.5 184.5 162" fill="none" stroke="#221914" stroke-width="2.2"/>
      <path d="M77 160 C97 169 163 169 183 160" fill="none" stroke="#DFB153" stroke-width="1.4" opacity="0.68"/>
      <path d="M75.8 166.8 C96 176 164 176 184.2 166.8" fill="none" stroke="#221914" stroke-width="1.5" opacity="0.82"/>
    </g>

    <!-- Sculpted Bamboo Node Band 2 (Lower Node) -->
    <g>
      <path d="M77.5 251 C97 260.5 163 260.5 182.5 251" fill="none" stroke="#4A110E" stroke-width="5.2" opacity="0.48"/>
      <path d="M77.5 249 C97 258.5 163 258.5 182.5 249" fill="none" stroke="#221914" stroke-width="2.2"/>
      <path d="M79 247 C98 256 162 256 181 247" fill="none" stroke="#DFB153" stroke-width="1.4" opacity="0.68"/>
      <path d="M77.8 253.8 C97 263 163 263 182.2 253.8" fill="none" stroke="#221914" stroke-width="1.5" opacity="0.82"/>
    </g>

    <!-- Base brass foot trim -->
    <path d="M78 273 C98 283 162 283 182 273 L182 278.5 C162 289 98 289 78 278.5 Z" fill="url(#shaker-brass-rim)" stroke="#221914" stroke-width="1.9" stroke-linejoin="round"/>

    <!-- Ceremonial Vermilion Diamond Paper Plaque Framed in Antique Gold -->
    <g>
      <!-- Grounded plaque shadow -->
      <polygon points="131,173 172,211 131,249 90,211" fill="#221914" opacity="0.32"/>
      <!-- Vermilion paper diamond -->
      <polygon points="130,171 170,209 130,247 90,209" fill="url(#shaker-plaque-grad)" stroke="#221914" stroke-width="2.1" stroke-linejoin="round"/>
      <!-- Outer & inner antique gold foil diamond borders -->
      <polygon points="130,176 164.8,209 130,242 95.2,209" fill="none" stroke="#F2CF7E" stroke-width="1.35"/>
      <polygon points="130,179.6 161.2,209 130,238.4 98.8,209" fill="none" stroke="#FAE3A7" stroke-width="0.65" opacity="0.72"/>
      <!-- Four miniature gold diamond corner studs -->
      <g fill="#FAE3A7">
        <circle cx="130" cy="183" r="1.3"/>
        <circle cx="130" cy="235" r="1.3"/>
        <circle cx="102.5" cy="209" r="1.3"/>
        <circle cx="157.5" cy="209" r="1.3"/>
      </g>
      <!-- Embossed shadow + Classical Serif "XĂM" -->
      <text x="130.8" y="215.5" text-anchor="middle" fill="#4A110E" font-family="'Playfair Display', Georgia, serif" font-size="17.5" font-weight="700" letter-spacing="0.06em" opacity="0.72">XĂM</text>
      <text x="130" y="214.5" text-anchor="middle" fill="#FAE3A7" font-family="'Playfair Display', Georgia, serif" font-size="17.5" font-weight="700" letter-spacing="0.06em">XĂM</text>
    </g>
  </g>
</svg>`;

export const LETTER_BOTANICAL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 220" class="letter-botanical-svg" aria-hidden="true">
  <defs>
    <linearGradient id="letter-bot-petal-a" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#D43E2D"/>
      <stop offset="56%" stop-color="#B82B1E"/>
      <stop offset="100%" stop-color="#7F1811"/>
    </linearGradient>
    <linearGradient id="letter-bot-petal-b" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#A22015"/>
      <stop offset="60%" stop-color="#C23325"/>
      <stop offset="100%" stop-color="#DF543D"/>
    </linearGradient>
    <linearGradient id="letter-bot-calyx" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3A6B56"/>
      <stop offset="65%" stop-color="#255748"/>
      <stop offset="100%" stop-color="#1A3B31"/>
    </linearGradient>
  </defs>

  <!-- Slender calligraphic ink twig arching from top-right margin -->
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M178 18 C162 28 150 42 137 58 C124 74 114 96 104 120 C97 137 96 158 106 184 C110 194 116 202 124 209" stroke="#221914" stroke-width="3.1"/>
    <path d="M178 19 C162 29 151 43 138 59 C125 75 115 97 105 121" stroke="#574234" stroke-width="1.3" opacity="0.72"/>
    <!-- Upper-left delicate bud spur -->
    <path d="M138 56 C121 48 101 44 82 47 C74 48 68 51 64 55" stroke="#221914" stroke-width="2.1"/>
    <path d="M98 46 C91 37 83 31 74 28" stroke="#574234" stroke-width="1.25"/>
    <!-- Lower-right delicate trailing calligraphy twig -->
    <path d="M111 106 C127 112 141 124 150 142 C154 151 155 160 153 168" stroke="#221914" stroke-width="1.75"/>
    <path d="M101 132 C85 138 71 149 61 164" stroke="#574234" stroke-width="1.4"/>
    <!-- Tiny woody bark knots -->
    <circle cx="147" cy="46" r="1.4" fill="#221914"/>
    <circle cx="116" cy="92" r="1.2" fill="#574234"/>
    <circle cx="101" cy="148" r="1.1" fill="#574234"/>
  </g>

  <!-- 1 Olive-Cupped Kapok Bud (Nụ Hoa Gạo) on upper-left twig -->
  <g transform="translate(61 56) rotate(-52)">
    <!-- Crimson velvety bud petals peeking out -->
    <path d="M-6 2 C-7 -8 -3.5 -16 0 -19.5 C3.5 -16 7 -8 6 2 Z" fill="url(#letter-bot-petal-a)" stroke="#221914" stroke-width="1.25" stroke-linejoin="round"/>
    <path d="M0 -18.5 C-1.5 -11 -1.5 -4 0 2" fill="none" stroke="#7F1811" stroke-width="0.9" opacity="0.75"/>
    <path d="M-3 -11 C-2 -6 -2 -2 -1 1" fill="none" stroke="#FAE3A7" stroke-width="0.7" opacity="0.38"/>
    <!-- Sculpted olive-jade calyx cup -->
    <path d="M-7.8 -1 C-8 6.5 -4.2 10.8 0 11.2 C4.2 10.8 8 6.5 7.8 -1 C5 1.8 2.2 0.2 0 2.6 C-2.2 0.2 -5 1.8 -7.8 -1 Z" fill="url(#letter-bot-calyx)" stroke="#221914" stroke-width="1.35" stroke-linejoin="round"/>
    <path d="M-3 4.5 C-1 7.5 1 7.5 3 4.5" fill="none" stroke="#FAF3E3" stroke-width="0.65" opacity="0.34"/>
  </g>

  <!-- Flower 1: Hero Layered 5-Petal Crimson Kapok Blossom (top-right) -->
  <g transform="translate(126 74) rotate(-8)">
    <!-- Back olive calyx tips peeking between petals -->
    <g fill="url(#letter-bot-calyx)" stroke="#221914" stroke-width="1">
      <polygon points="0,-13 3.5,-5 -3.5,-5" transform="rotate(36)"/>
      <polygon points="0,-13 3.5,-5 -3.5,-5" transform="rotate(108)"/>
      <polygon points="0,-13 3.5,-5 -3.5,-5" transform="rotate(180)"/>
      <polygon points="0,-13 3.5,-5 -3.5,-5" transform="rotate(252)"/>
      <polygon points="0,-13 3.5,-5 -3.5,-5" transform="rotate(324)"/>
    </g>
    <!-- Back petal layer (3 petals) -->
    <g stroke="#221914" stroke-width="1.25" stroke-linejoin="round">
      <g transform="rotate(0)">
        <path d="M0 -3 C-9 -8 -12.5 -21 -5 -28.5 C-1.8 -31.5 1.8 -31.5 5 -28.5 C12.5 -21 9 -8 0 -3 Z" fill="url(#letter-bot-petal-a)"/>
        <path d="M0 -6 V-25.5 M0 -13 L-4.5 -19.5 M0 -13 L4.5 -19.5" fill="none" stroke="#7F1811" stroke-width="0.85" opacity="0.72"/>
      </g>
      <g transform="rotate(144)">
        <path d="M0 -3 C-9 -8 -12.5 -21 -5 -28.5 C-1.8 -31.5 1.8 -31.5 5 -28.5 C12.5 -21 9 -8 0 -3 Z" fill="url(#letter-bot-petal-a)"/>
        <path d="M0 -6 V-25.5 M0 -13 L-4.5 -19.5 M0 -13 L4.5 -19.5" fill="none" stroke="#7F1811" stroke-width="0.85" opacity="0.72"/>
      </g>
      <g transform="rotate(288)">
        <path d="M0 -3 C-9 -8 -12.5 -21 -5 -28.5 C-1.8 -31.5 1.8 -31.5 5 -28.5 C12.5 -21 9 -8 0 -3 Z" fill="url(#letter-bot-petal-a)"/>
        <path d="M0 -6 V-25.5 M0 -13 L-4.5 -19.5 M0 -13 L4.5 -19.5" fill="none" stroke="#7F1811" stroke-width="0.85" opacity="0.72"/>
      </g>
    </g>
    <!-- Front overlapping petal layer (2 petals for botanical depth) -->
    <g stroke="#221914" stroke-width="1.3" stroke-linejoin="round">
      <g transform="rotate(72)">
        <path d="M0 -3 C-9.5 -8.5 -13 -21.5 -5.2 -29 C-1.8 -32 1.8 -32 5.2 -29 C13 -21.5 9.5 -8.5 0 -3 Z" fill="url(#letter-bot-petal-b)"/>
        <path d="M0 -6 V-26 M0 -14 L-4.5 -20 M0 -14 L4.5 -20" fill="none" stroke="#7F1811" stroke-width="0.85" opacity="0.7"/>
      </g>
      <g transform="rotate(216)">
        <path d="M0 -3 C-9.5 -8.5 -13 -21.5 -5.2 -29 C-1.8 -32 1.8 -32 5.2 -29 C13 -21.5 9.5 -8.5 0 -3 Z" fill="url(#letter-bot-petal-b)"/>
        <path d="M0 -6 V-26 M0 -14 L-4.5 -20 M0 -14 L4.5 -20" fill="none" stroke="#7F1811" stroke-width="0.85" opacity="0.7"/>
      </g>
    </g>
    <!-- Dark crimson-sumi stamen crown with antique gold anthers -->
    <circle cx="0" cy="0" r="6" fill="#4A110E"/>
    <g fill="none" stroke="#221914" stroke-width="1.05" stroke-linecap="round">
      <path d="M0 0 C-1 -6 -1.5 -12 -0.5 -16"/>
      <path d="M0 0 C4 -4 8 -9 11 -12.5"/>
      <path d="M0 0 C6 -1 11 -2 15.5 -2.5"/>
      <path d="M0 0 C5 4 9 8 12 11"/>
      <path d="M0 0 C1 6 2 11 1.5 15"/>
      <path d="M0 0 C-4 5 -8 9 -11.5 11.5"/>
      <path d="M0 0 C-6 1 -11 1.5 -15 0.5"/>
      <path d="M0 0 C-5 -4 -9 -8 -12 -11"/>
    </g>
    <g fill="#221914" stroke="#DFB153" stroke-width="0.65">
      <ellipse cx="-0.5" cy="-16.5" rx="1.6" ry="1.1"/>
      <ellipse cx="11.4" cy="-13" rx="1.6" ry="1.1" transform="rotate(42 11.4 -13)"/>
      <ellipse cx="16" cy="-2.6" rx="1.6" ry="1.1" transform="rotate(84 16 -2.6)"/>
      <ellipse cx="12.4" cy="11.4" rx="1.6" ry="1.1" transform="rotate(132 12.4 11.4)"/>
      <ellipse cx="1.5" cy="15.6" rx="1.6" ry="1.1"/>
      <ellipse cx="-12" cy="12" rx="1.6" ry="1.1" transform="rotate(-132 -12 12)"/>
      <ellipse cx="-15.6" cy="0.5" rx="1.6" ry="1.1" transform="rotate(-88 -15.6 0.5)"/>
      <ellipse cx="-12.4" cy="-11.4" rx="1.6" ry="1.1" transform="rotate(-44 -12.4 -11.4)"/>
    </g>
    <circle cx="0" cy="0" r="3" fill="#DFB153" stroke="#221914" stroke-width="0.9"/>
  </g>

  <!-- Flower 2: Layered 5-Petal Companion Kapok Blossom (lower-center) -->
  <g transform="translate(88 134) rotate(24) scale(0.84)">
    <g fill="url(#letter-bot-calyx)" stroke="#221914" stroke-width="1.05">
      <polygon points="0,-12.5 3.3,-5 -3.3,-5" transform="rotate(36)"/>
      <polygon points="0,-12.5 3.3,-5 -3.3,-5" transform="rotate(108)"/>
      <polygon points="0,-12.5 3.3,-5 -3.3,-5" transform="rotate(180)"/>
      <polygon points="0,-12.5 3.3,-5 -3.3,-5" transform="rotate(252)"/>
      <polygon points="0,-12.5 3.3,-5 -3.3,-5" transform="rotate(324)"/>
    </g>
    <g stroke="#221914" stroke-width="1.35" stroke-linejoin="round">
      <g transform="rotate(0)">
        <path d="M0 -3 C-8.5 -8 -12 -20 -4.8 -27 C-1.5 -30 1.5 -30 4.8 -27 C12 -20 8.5 -8 0 -3 Z" fill="url(#letter-bot-petal-a)"/>
        <path d="M0 -6 V-24" fill="none" stroke="#7F1811" stroke-width="0.85" opacity="0.7"/>
      </g>
      <g transform="rotate(72)">
        <path d="M0 -3 C-8.5 -8 -12 -20 -4.8 -27 C-1.5 -30 1.5 -30 4.8 -27 C12 -20 8.5 -8 0 -3 Z" fill="url(#letter-bot-petal-b)"/>
        <path d="M0 -6 V-24" fill="none" stroke="#7F1811" stroke-width="0.85" opacity="0.7"/>
      </g>
      <g transform="rotate(144)">
        <path d="M0 -3 C-8.5 -8 -12 -20 -4.8 -27 C-1.5 -30 1.5 -30 4.8 -27 C12 -20 8.5 -8 0 -3 Z" fill="url(#letter-bot-petal-a)"/>
        <path d="M0 -6 V-24" fill="none" stroke="#7F1811" stroke-width="0.85" opacity="0.7"/>
      </g>
      <g transform="rotate(216)">
        <path d="M0 -3 C-8.5 -8 -12 -20 -4.8 -27 C-1.5 -30 1.5 -30 4.8 -27 C12 -20 8.5 -8 0 -3 Z" fill="url(#letter-bot-petal-b)"/>
        <path d="M0 -6 V-24" fill="none" stroke="#7F1811" stroke-width="0.85" opacity="0.7"/>
      </g>
      <g transform="rotate(288)">
        <path d="M0 -3 C-8.5 -8 -12 -20 -4.8 -27 C-1.5 -30 1.5 -30 4.8 -27 C12 -20 8.5 -8 0 -3 Z" fill="url(#letter-bot-petal-a)"/>
        <path d="M0 -6 V-24" fill="none" stroke="#7F1811" stroke-width="0.85" opacity="0.7"/>
      </g>
    </g>
    <circle cx="0" cy="0" r="5.2" fill="#4A110E"/>
    <g fill="none" stroke="#221914" stroke-width="1.1" stroke-linecap="round">
      <path d="M0 0 L0 -14 M0 0 L10 -9 M0 0 L13 3 M0 0 L6 12 M0 0 L-7 11 M0 0 L-13 1 M0 0 L-9 -10"/>
    </g>
    <g fill="#221914" stroke="#DFB153" stroke-width="0.65">
      <circle cx="0" cy="-14.5" r="1.45"/>
      <circle cx="10.4" cy="-9.4" r="1.45"/>
      <circle cx="13.5" cy="3.1" r="1.45"/>
      <circle cx="6.3" cy="12.5" r="1.45"/>
      <circle cx="-7.3" cy="11.5" r="1.45"/>
      <circle cx="-13.5" cy="1" r="1.45"/>
      <circle cx="-9.4" cy="-10.4" r="1.45"/>
    </g>
    <circle cx="0" cy="0" r="2.7" fill="#DFB153" stroke="#221914" stroke-width="0.9"/>
  </g>

  <!-- Two delicate drifting crimson petals -->
  <path d="M46 168 C51 163 59 164 60 169 C55 173 48 172 46 168 Z" fill="url(#letter-bot-petal-b)" stroke="#221914" stroke-width="0.95" opacity="0.88"/>
  <path d="M144 176 C149 172 155 174 155 179 C150 181 145 180 144 176 Z" fill="url(#letter-bot-petal-a)" stroke="#221914" stroke-width="0.9" opacity="0.82"/>
</svg>`;

export const WAX_SEAL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="wax-seal-svg" aria-hidden="true">
  <defs>
    <radialGradient id="wax-seal-body" cx="36%" cy="30%" r="68%">
      <stop offset="0%" stop-color="#D43F2F"/>
      <stop offset="44%" stop-color="#B82B1E"/>
      <stop offset="78%" stop-color="#8C1A12"/>
      <stop offset="100%" stop-color="#5B110C"/>
    </radialGradient>
    <radialGradient id="wax-seal-well" cx="56%" cy="56%" r="58%">
      <stop offset="0%" stop-color="#A62217"/>
      <stop offset="76%" stop-color="#7F1811"/>
      <stop offset="100%" stop-color="#53100B"/>
    </radialGradient>
  </defs>

  <!-- Soft paper contact shadow -->
  <path d="M34 5.5 C41 4.8 48 7.8 53 12.6 C58.2 17.5 60.4 24.4 59.6 31.8 C60.8 39 57.2 46.8 51.4 52 C45.8 57.2 38.4 60.2 30.8 59.4 C23.2 60.4 15.8 56.6 11.2 50.8 C6.4 44.8 4.4 37 5.8 29.6 C4.8 22.4 8.6 14.8 14.6 10.2 C20.4 5.8 27.4 4.2 34 5.5 Z" fill="#221914" opacity="0.24" transform="translate(1.4 2.2)"/>

  <!-- Organic poured crimson wax blob with imperfect scalloped wax edge -->
  <path d="M33.2 4.6 C38.5 3.6 44.4 6.2 48.2 9.4 C52.4 10.6 56.6 14.4 57.8 19.2 C60.4 23.6 60.8 29.4 59.2 34.4 C60.2 39.6 57.4 45.2 53.2 48.6 C50.8 53.2 45.6 56.8 40.2 57.4 C35.6 60.2 29.4 60.2 24.6 58 C19.4 58.2 14.2 55 11.6 50.4 C7.4 47.4 4.8 42 5.4 36.4 C3.4 31.4 4.4 25.2 7.6 20.8 C8.4 15.6 12.6 10.8 17.8 9.2 C22.2 5.6 28 4 33.2 4.6 Z" fill="url(#wax-seal-body)" stroke="#4A110E" stroke-width="1.35" stroke-linejoin="round"/>

  <!-- Subtle poured wax shoulder catchlights -->
  <path d="M13 18.5 C17.5 11.6 25.2 7.6 34.2 7.6 C38.2 7.6 41.8 8.6 45 10.2" fill="none" stroke="#FAE3A7" stroke-width="1.35" stroke-linecap="round" opacity="0.28"/>
  <path d="M9.6 28 C9.8 24.6 10.8 21.8 12.2 19.6" fill="none" stroke="#FAF3E3" stroke-width="1" stroke-linecap="round" opacity="0.22"/>
  <path d="M53.4 44.2 C49.4 51.2 41.8 55.8 32.8 56.2" fill="none" stroke="#4A110E" stroke-width="1.5" stroke-linecap="round" opacity="0.45"/>

  <!-- Inner embossed recessed stamp ring -->
  <circle cx="32" cy="32" r="20.6" fill="url(#wax-seal-well)" stroke="#4A110E" stroke-width="1.5"/>
  <circle cx="32" cy="32" r="19.2" fill="none" stroke="#DF6C58" stroke-width="0.9" opacity="0.42"/>
  <circle cx="32" cy="32" r="16.8" fill="none" stroke="#FAE3A7" stroke-width="0.7" stroke-dasharray="1.3 2.5" opacity="0.34"/>

  <!-- Center 5-Petal Hoa Gạo Bas-Relief Emblem (debossed shadow + raised wax petals) -->
  <g transform="translate(32.9 32.9)" fill="#4A110E" opacity="0.62">
    <path d="M0 -2 C-4 -4.5 -5.4 -10 -2.2 -13.2 C-0.8 -14.4 0.8 -14.4 2.2 -13.2 C5.4 -10 4 -4.5 0 -2 Z" transform="rotate(0)"/>
    <path d="M0 -2 C-4 -4.5 -5.4 -10 -2.2 -13.2 C-0.8 -14.4 0.8 -14.4 2.2 -13.2 C5.4 -10 4 -4.5 0 -2 Z" transform="rotate(72)"/>
    <path d="M0 -2 C-4 -4.5 -5.4 -10 -2.2 -13.2 C-0.8 -14.4 0.8 -14.4 2.2 -13.2 C5.4 -10 4 -4.5 0 -2 Z" transform="rotate(144)"/>
    <path d="M0 -2 C-4 -4.5 -5.4 -10 -2.2 -13.2 C-0.8 -14.4 0.8 -14.4 2.2 -13.2 C5.4 -10 4 -4.5 0 -2 Z" transform="rotate(216)"/>
    <path d="M0 -2 C-4 -4.5 -5.4 -10 -2.2 -13.2 C-0.8 -14.4 0.8 -14.4 2.2 -13.2 C5.4 -10 4 -4.5 0 -2 Z" transform="rotate(288)"/>
  </g>
  <g transform="translate(32 32)">
    <g fill="#C83426" stroke="#FAE3A7" stroke-width="0.65" stroke-opacity="0.58" stroke-linejoin="round">
      <path d="M0 -2 C-4 -4.5 -5.4 -10 -2.2 -13.2 C-0.8 -14.4 0.8 -14.4 2.2 -13.2 C5.4 -10 4 -4.5 0 -2 Z" transform="rotate(0)"/>
      <path d="M0 -2 C-4 -4.5 -5.4 -10 -2.2 -13.2 C-0.8 -14.4 0.8 -14.4 2.2 -13.2 C5.4 -10 4 -4.5 0 -2 Z" transform="rotate(72)"/>
      <path d="M0 -2 C-4 -4.5 -5.4 -10 -2.2 -13.2 C-0.8 -14.4 0.8 -14.4 2.2 -13.2 C5.4 -10 4 -4.5 0 -2 Z" transform="rotate(144)"/>
      <path d="M0 -2 C-4 -4.5 -5.4 -10 -2.2 -13.2 C-0.8 -14.4 0.8 -14.4 2.2 -13.2 C5.4 -10 4 -4.5 0 -2 Z" transform="rotate(216)"/>
      <path d="M0 -2 C-4 -4.5 -5.4 -10 -2.2 -13.2 C-0.8 -14.4 0.8 -14.4 2.2 -13.2 C5.4 -10 4 -4.5 0 -2 Z" transform="rotate(288)"/>
    </g>
    <!-- Raised floral center & stamen dots -->
    <circle cx="0" cy="0" r="3" fill="#7F1811" stroke="#FAE3A7" stroke-width="0.7" stroke-opacity="0.72"/>
    <g fill="#FAE3A7" opacity="0.74">
      <circle cx="0" cy="-5.2" r="0.8"/>
      <circle cx="4.9" cy="-1.6" r="0.8"/>
      <circle cx="3.1" cy="4.2" r="0.8"/>
      <circle cx="-3.1" cy="4.2" r="0.8"/>
      <circle cx="-4.9" cy="-1.6" r="0.8"/>
    </g>
  </g>
</svg>`;

export const TREE_LETTER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 76 54" class="tree-letter-svg" aria-hidden="true">
  <defs>
    <linearGradient id="tree-env-paper" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAF3E3"/>
      <stop offset="100%" stop-color="#EBDCC0"/>
    </linearGradient>
    <linearGradient id="tree-env-flap" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFF9EC"/>
      <stop offset="100%" stop-color="#EFE1C5"/>
    </linearGradient>
    <radialGradient id="tree-env-seal" cx="38%" cy="32%" r="65%">
      <stop offset="0%" stop-color="#D43D2D"/>
      <stop offset="62%" stop-color="#B82B1E"/>
      <stop offset="100%" stop-color="#7F1811"/>
    </radialGradient>
  </defs>

  <g transform="rotate(-6 38 27)">
    <!-- Soft ink shadow -->
    <rect x="10.5" y="10.5" width="58" height="36" rx="3.5" fill="#221914" opacity="0.24"/>

    <!-- Aged giấy dó envelope body -->
    <rect x="9" y="9" width="58" height="36" rx="3.2" fill="url(#tree-env-paper)" stroke="#221914" stroke-width="1.65" stroke-linejoin="round"/>

    <!-- Traditional inner vermilion & gold decorative Tết border -->
    <rect x="12" y="12" width="52" height="30" rx="1.6" fill="none" stroke="#B82B1E" stroke-width="0.75" opacity="0.62"/>
    <path d="M12 17 V12 H17 M59 12 H64 V17 M12 37 V42 H17 M59 42 H64 V37" fill="none" stroke="#DFB153" stroke-width="1.05"/>

    <!-- Lower diagonal fold creases -->
    <path d="M10.5 43.5 L31 27.5 M65.5 43.5 L45 27.5" fill="none" stroke="#574234" stroke-width="1" opacity="0.38" stroke-linecap="round"/>

    <!-- Flap shadow & scalloped triangular top flap -->
    <path d="M10.5 11 L38 32.5 L65.5 11" fill="#574234" opacity="0.16"/>
    <path d="M9.6 10.2 C10 9.4 10.8 9 12 9 H64 C65.2 9 66 9.4 66.4 10.2 L41.5 29.8 C39.4 31.4 36.6 31.4 34.5 29.8 Z" fill="url(#tree-env-flap)" stroke="#221914" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M13 11.4 L38 28.4 L63 11.4" fill="none" stroke="#DFB153" stroke-width="0.8" opacity="0.75"/>

    <!-- Miniature poured crimson wax seal on flap apex -->
    <g transform="translate(38 29.5)">
      <path d="M0 -6.4 C2.6 -6.8 5.2 -5 6.1 -2.4 C7 0 6.2 3.2 4.2 5 C2.2 6.8 -1.2 6.8 -3.6 5.4 C-6 4 -7 1 -6.2 -1.8 C-5.4 -4.6 -2.8 -6.2 0 -6.4 Z" fill="url(#tree-env-seal)" stroke="#4A110E" stroke-width="0.95"/>
      <circle cx="0" cy="0" r="4.1" fill="none" stroke="#FAE3A7" stroke-width="0.55" opacity="0.58"/>
      <!-- Tiny 5-dot Hoa Gạo emblem -->
      <g fill="#FAE3A7" opacity="0.88">
        <circle cx="0" cy="-2" r="0.75"/>
        <circle cx="1.9" cy="-0.6" r="0.75"/>
        <circle cx="1.2" cy="1.6" r="0.75"/>
        <circle cx="-1.2" cy="1.6" r="0.75"/>
        <circle cx="-1.9" cy="-0.6" r="0.75"/>
      </g>
    </g>
  </g>
</svg>`;

export const FORTUNE_ORNAMENTS = {
  topLeft: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 130" class="fortune-ornament-svg fortune-ornament-tl" aria-hidden="true">
  <defs>
    <linearGradient id="fo-tl-book-cover" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#D23B2B"/>
      <stop offset="52%" stop-color="#B82B1E"/>
      <stop offset="100%" stop-color="#841810"/>
    </linearGradient>
    <linearGradient id="fo-tl-book-pages" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAF3E3"/>
      <stop offset="65%" stop-color="#EFE0BF"/>
      <stop offset="100%" stop-color="#DFC89A"/>
    </linearGradient>
    <linearGradient id="fo-tl-gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAE3A7"/>
      <stop offset="50%" stop-color="#DFB153"/>
      <stop offset="100%" stop-color="#B3832E"/>
    </linearGradient>
    <linearGradient id="fo-tl-bamboo" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#F6DC93"/>
      <stop offset="48%" stop-color="#DFB153"/>
      <stop offset="100%" stop-color="#9A6D24"/>
    </linearGradient>
    <linearGradient id="fo-tl-cloud-paper" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFBF0"/>
      <stop offset="65%" stop-color="#FAF3E3"/>
      <stop offset="100%" stop-color="#EAD8B3"/>
    </linearGradient>
    <linearGradient id="fo-tl-cloud-gold" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#E8B238"/>
      <stop offset="55%" stop-color="#DFB153"/>
      <stop offset="100%" stop-color="#C28D28"/>
    </linearGradient>
    <linearGradient id="fo-tl-brush-hair" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFBF0"/>
      <stop offset="62%" stop-color="#FAF3E3"/>
      <stop offset="100%" stop-color="#DDD0B4"/>
    </linearGradient>
  </defs>

  <!-- Subtle corner framing cloud puff anchoring top-left -->
  <g stroke-linecap="round" stroke-linejoin="round">
    <path d="M8 28 C5 20 12 12 20 15 C24 8 36 8 40 16 C45 16 47 22 43 26 L12 30 Z" fill="url(#fo-tl-cloud-gold)" stroke="#221914" stroke-width="1.35" opacity="0.92"/>
    <path d="M13 24 C15 20 20 19 23 22" fill="none" stroke="#FAF3E3" stroke-width="0.95" opacity="0.8"/>

    <!-- Trailing upper-right auspicious ngũ sắc cloud ribbon -->
    <path d="M74 26 C81 18 93 17 100 22 C106 16 117 17 121 23 C124 27 119 31 112 30 C105 33 93 33 83 30 Z" fill="url(#fo-tl-cloud-paper)" stroke="#221914" stroke-width="1.45"/>
    <path d="M82 24 C86 21 91 22 92 25 C93 27 90 28 88 26.8" fill="none" stroke="#B82B1E" stroke-width="1.05"/>
    <path d="M103 24 C107 21 113 21.5 114.5 24.5" fill="none" stroke="#DFB153" stroke-width="1.05"/>
    <path d="M77 31.5 C89 35.5 104 35.5 116 32" fill="none" stroke="#3F7A52" stroke-width="1.25" opacity="0.82"/>
  </g>

  <!-- Swirling lower-left Mây Ngũ Sắc (Five-Color Auspicious Đông Hồ Cloud) -->
  <g stroke-linecap="round" stroke-linejoin="round">
    <!-- Jade & vermilion auspicious trailing cloud bands -->
    <path d="M10 107 C20 118 42 121 60 114 C65 112 68 108 66 105" fill="none" stroke="#3F7A52" stroke-width="3.2" opacity="0.86"/>
    <path d="M10 107 C20 118 42 121 60 114 C65 112 68 108 66 105" fill="none" stroke="#221914" stroke-width="1.15"/>
    <path d="M14 103 C26 112 46 114 63 107" fill="none" stroke="#B82B1E" stroke-width="2.6" opacity="0.88"/>
    <path d="M16 99 C27 107 46 109 64 103" fill="none" stroke="url(#fo-tl-cloud-gold)" stroke-width="2.6"/>

    <!-- Sculpted aged-paper main cloud puffs -->
    <path d="M9 95 C7 85 16 78 25 82 C31 73 46 74 51 83 C59 82 67 89 64 97 C61 104 50 107 41 105 C32 109 15 106 9 95 Z" fill="url(#fo-tl-cloud-paper)" stroke="#221914" stroke-width="1.75"/>
    <!-- Classic woodblock spiral volutes (mây xoắn) -->
    <path d="M21 94 C18.5 90.5 22 86.5 26 88.2 C29.2 89.6 29 94 25.6 95 C23.4 95.6 22 93.8 23.2 92.2" fill="none" stroke="#221914" stroke-width="1.2"/>
    <path d="M40 87 C44 83.5 50 85.5 50 90 C50 94 45.5 96.2 42.5 94 C40.5 92.6 41.2 89.8 43.4 90" fill="none" stroke="#B82B1E" stroke-width="1.15"/>
    <path d="M53 96 C56 94 59.5 95.5 58.8 98.5" fill="none" stroke="#DFB153" stroke-width="1.1"/>
  </g>

  <!-- Classical Thread-Bound Book (Quyển Sách Cổ Đóng Chỉ Gáy) -->
  <g transform="translate(46 47) rotate(-8)" stroke-linecap="round" stroke-linejoin="round">
    <!-- Soft paper contact shadow -->
    <rect x="-24" y="-26" width="54" height="61" rx="3" fill="#221914" opacity="0.18"/>

    <!-- Back cover board edge -->
    <rect x="-24" y="-27" width="52" height="60" rx="2.5" fill="#7F1811" stroke="#221914" stroke-width="1.75"/>

    <!-- Thick stacked aged giấy dó page edges (right + bottom) -->
    <path d="M21 -27 L27 -24 V31 L-22 31 L-25 27 Z" fill="url(#fo-tl-book-pages)" stroke="#221914" stroke-width="1.5"/>
    <!-- Delicate parallel page leaves -->
    <g stroke="#574234" stroke-width="0.65" opacity="0.78">
      <line x1="23.2" y1="-22" x2="23.2" y2="27"/>
      <line x1="25.2" y1="-21" x2="25.2" y2="28.5"/>
      <line x1="-20" y1="28.2" x2="23.5" y2="28.2"/>
      <line x1="-18" y1="29.8" x2="25" y2="29.8"/>
    </g>

    <!-- Trailing vermilion & gold silk bookmark ribbon (cleanly tucked at bottom-right page corner) -->
    <path d="M13 31 L16 40.5 L12 37.8 L8.5 40.8 L9.5 31 Z" fill="#B82B1E" stroke="#221914" stroke-width="1.1"/>
    <line x1="11.8" y1="31.5" x2="12" y2="37.2" stroke="#DFB153" stroke-width="0.75"/>

    <!-- Front Vermilion Brocade Book Cover -->
    <rect x="-27" y="-31" width="50" height="58" rx="2.4" fill="url(#fo-tl-book-cover)" stroke="#221914" stroke-width="1.9"/>

    <!-- Antique gold inner frame & right corner brocade brackets -->
    <rect x="-16" y="-27.5" width="35.5" height="51" rx="1" fill="none" stroke="url(#fo-tl-gold)" stroke-width="0.85" opacity="0.82"/>
    <path d="M12.5 -27.5 H19.5 V-20.5 M12.5 23.5 H19.5 V16.5" fill="none" stroke="#FAE3A7" stroke-width="1.3"/>
    <circle cx="17.2" cy="-25.2" r="0.85" fill="#FAE3A7"/>
    <circle cx="17.2" cy="21.2" r="0.85" fill="#FAE3A7"/>

    <!-- Authentic 4-Hole Vietnamese Thread-Bound Spine (Đóng Chỉ 4 Lỗ) -->
    <rect x="-27" y="-31" width="8.5" height="58" rx="1.8" fill="#7F1811" opacity="0.48"/>
    <line x1="-18.5" y1="-31" x2="-18.5" y2="27" stroke="#221914" stroke-width="1.25"/>
    <g fill="none" stroke="#FAF3E3" stroke-width="1.3">
      <!-- Vertical silk thread spine run -->
      <line x1="-21.4" y1="-25" x2="-21.4" y2="21"/>
      <!-- Top & bottom spine cap wraps -->
      <path d="M-21.4 -25 V-31 M-21.4 21 V27"/>
      <!-- Four horizontal stab-stitch spine loops -->
      <line x1="-27" y1="-21" x2="-21.4" y2="-21"/>
      <line x1="-27" y1="-7" x2="-21.4" y2="-7"/>
      <line x1="-27" y1="7" x2="-21.4" y2="7"/>
      <line x1="-27" y1="21" x2="-21.4" y2="21"/>
    </g>
    <!-- Tiny antique-gold stitch eyelets -->
    <g fill="#DFB153" stroke="#221914" stroke-width="0.65">
      <circle cx="-21.4" cy="-21" r="1.25"/>
      <circle cx="-21.4" cy="-7" r="1.25"/>
      <circle cx="-21.4" cy="7" r="1.25"/>
      <circle cx="-21.4" cy="21" r="1.25"/>
    </g>

    <!-- Classical Vertical Paper Title Slip (Nhãn Sách) -->
    <rect x="0.5" y="-22.5" width="14.5" height="35" rx="1" fill="#FAF3E3" stroke="#221914" stroke-width="1.25"/>
    <rect x="2.2" y="-20.8" width="11.1" height="31.6" fill="none" stroke="#B82B1E" stroke-width="0.65" opacity="0.8"/>
    <!-- Hand-brushed stylized calligraphic strokes inside title slip -->
    <g fill="none" stroke="#221914" stroke-width="1.2" stroke-linecap="round">
      <!-- Top glyph mark -->
      <path d="M5 -16.5 H10.6 M7.8 -18.2 V-12.6 M4.8 -13.4 C6.8 -14.2 8.8 -14.2 10.8 -13"/>
      <!-- Middle glyph mark -->
      <path d="M5.4 -9 H10.2 M7.8 -10.5 C7.5 -7.5 6.4 -5.4 4.8 -4.2 M7.6 -7.4 C8.8 -6 9.8 -5 10.8 -4.4"/>
      <!-- Lower glyph mark -->
      <path d="M5.4 -1 H10.2 M6 -1 V2.4 H9.8 V-1 M7.8 -2.4 V3.4"/>
    </g>
    <!-- Miniature vermilion chop seal (Ấn Triện) -->
    <rect x="5.4" y="5.4" width="4.8" height="4.8" rx="0.6" fill="#B82B1E" stroke="#221914" stroke-width="0.55"/>
    <path d="M6.6 6.8 H9 M7.8 6.8 V9.2 M6.8 8.8 H8.8" fill="none" stroke="#FAF3E3" stroke-width="0.55"/>
  </g>

  <!-- Traditional Bamboo Calligraphy Brush (Cây Bút Lông) -->
  <g transform="translate(80 75) rotate(145)" stroke-linecap="round" stroke-linejoin="round">
    <!-- Subtle cast shadow beneath brush -->
    <path d="M-43 3 L18 3 L31 5 L47 2 L31 -1 L18 -1 L-43 -1 Z" fill="#221914" opacity="0.16" transform="translate(1 2.4)"/>

    <!-- Vermilion silk hanging cord loop at bamboo end -->
    <path d="M-44 0 C-51 -3.8 -55 -2 -55 0 C-55 2 -51 3.8 -44 0" fill="none" stroke="#B82B1E" stroke-width="1.65"/>
    <path d="M-44 0 C-50.5 -3.4 -54 -1.6 -54 0 C-54 1.6 -50.5 3.4 -44 0" fill="none" stroke="#221914" stroke-width="0.55" opacity="0.55"/>

    <!-- Dark horn end cap with gold collar -->
    <rect x="-44.5" y="-3.2" width="6.5" height="6.4" rx="1.6" fill="#221914" stroke="#221914" stroke-width="1"/>
    <line x1="-38.5" y1="-3.1" x2="-38.5" y2="3.1" stroke="#DFB153" stroke-width="1.2"/>

    <!-- Tapered golden bamboo brush shaft (Thân Bút Trúc) -->
    <path d="M-38 -3.1 L15 -4 L15 4 L-38 3.1 Z" fill="url(#fo-tl-bamboo)" stroke="#221914" stroke-width="1.6"/>
    <!-- Warm highlight streak along bamboo shaft -->
    <line x1="-35" y1="-1.4" x2="13" y2="-2" stroke="#FAF3E3" stroke-width="1.05" opacity="0.58"/>

    <!-- Carved bamboo nodes (Đốt Trúc) -->
    <g stroke="#221914" stroke-width="1.25">
      <path d="M-23 -3.5 C-22 -1.2 -22 1.2 -23 3.5"/>
      <path d="M-5 -3.8 C-4 -1.3 -4 1.3 -5 3.8"/>
      <path d="M9 -4.1 C10 -1.4 10 1.4 9 4.1"/>
    </g>
    <g stroke="#FAE3A7" stroke-width="0.8" opacity="0.72">
      <line x1="-21.4" y1="-2.5" x2="-21.4" y2="2.5"/>
      <line x1="-3.4" y1="-2.8" x2="-3.4" y2="2.8"/>
      <line x1="10.6" y1="-3" x2="10.6" y2="3"/>
    </g>

    <!-- Jade & antique-gold ferrule collar (Cổ Bút) -->
    <path d="M15 -4.1 L23.5 -4.9 L23.5 4.9 L15 4.1 Z" fill="#3F7A52" stroke="#221914" stroke-width="1.55"/>
    <line x1="16.4" y1="-3.9" x2="16.4" y2="3.9" stroke="#DFB153" stroke-width="1.2"/>
    <line x1="22.1" y1="-4.5" x2="22.1" y2="4.5" stroke="#DFB153" stroke-width="1.2"/>

    <!-- Plump teardrop goat-hair brush head (Lông Bút) -->
    <path d="M23.5 -4.7 C29.5 -6.2 36.5 -4.4 47.5 0 C36.5 4.4 29.5 6.2 23.5 4.7 Z" fill="url(#fo-tl-brush-hair)" stroke="#221914" stroke-width="1.6"/>
    <!-- Delicate natural hair striations -->
    <path d="M25.5 -2.2 C30.5 -2.5 34.5 -1.8 39 -0.6 M25.5 2.2 C30.5 2.5 34.5 1.8 39 0.6 M25.5 0 H37" fill="none" stroke="#574234" stroke-width="0.65" opacity="0.58"/>

    <!-- Rich wet Sumi-ink dipped tip (Ngòi Chấm Mực Tàu) -->
    <path d="M35.5 -3.7 C39.8 -2.8 43.8 -1.4 47.8 0 C43.8 1.4 39.8 2.8 35.5 3.7 C36.8 1.4 36.8 -1.4 35.5 -3.7 Z" fill="#221914"/>
    <path d="M38.5 -1.3 C41 -0.9 43.2 -0.4 45.2 -0.1" fill="none" stroke="#FAF3E3" stroke-width="0.7" opacity="0.45"/>
  </g>

  <!-- Delicate gold dust sparkles -->
  <g fill="#E8B238" stroke="#221914" stroke-width="0.55">
    <polygon points="88,43 89.4,46.2 92.6,47.6 89.4,49 88,52.2 86.6,49 83.4,47.6 86.6,46.2"/>
    <circle cx="24" cy="116" r="1.7"/>
    <circle cx="101" cy="79" r="1.4" fill="#B82B1E"/>
  </g>
</svg>`,

  topRight: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 130" class="fortune-ornament-svg fortune-ornament-tr" aria-hidden="true">
  <defs>
    <radialGradient id="fo-tr-peach" cx="42%" cy="35%" r="68%">
      <stop offset="0%" stop-color="#FAD0D8"/>
      <stop offset="56%" stop-color="#E87C8F"/>
      <stop offset="100%" stop-color="#C64B63"/>
    </radialGradient>
    <radialGradient id="fo-tr-apricot" cx="42%" cy="35%" r="68%">
      <stop offset="0%" stop-color="#FCE491"/>
      <stop offset="56%" stop-color="#E8B238"/>
      <stop offset="100%" stop-color="#C48519"/>
    </radialGradient>
    <radialGradient id="fo-tr-lantern" cx="38%" cy="38%" r="65%">
      <stop offset="0%" stop-color="#E54D38"/>
      <stop offset="48%" stop-color="#B82B1E"/>
      <stop offset="100%" stop-color="#7B1710"/>
    </radialGradient>
    <radialGradient id="fo-tr-lantern-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FAD97A" stop-opacity="0.45"/>
      <stop offset="60%" stop-color="#E8B238" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#E8B238" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="fo-tr-gold" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#B5842C"/>
      <stop offset="42%" stop-color="#FAE3A7"/>
      <stop offset="100%" stop-color="#DFB153"/>
    </linearGradient>
    <linearGradient id="fo-tr-leaf" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#61A371"/>
      <stop offset="58%" stop-color="#3F7A52"/>
      <stop offset="100%" stop-color="#254E33"/>
    </linearGradient>
  </defs>

  <!-- Soft warm candlelight aura behind hanging lantern -->
  <circle cx="56" cy="74" r="29" fill="url(#fo-tr-lantern-glow)"/>

  <!-- Intertwined Gnarled Spring Branches (Cành Đào & Cành Mai) -->
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <!-- Primary horizontal sweeping branch (from top-right leftward) -->
    <path d="M124 14 C105 22 86 24 64 21 C46 19 30 28 13 24" stroke="#221914" stroke-width="4.2"/>
    <path d="M124 14 C105 22 86 24 64 21 C46 19 30 28 13 24" stroke="#574234" stroke-width="1.6"/>
    <!-- Upper slender apricot twig -->
    <path d="M77 22 C71 15 62 11 52 12" stroke="#221914" stroke-width="2.1"/>
    <!-- Curved spur holding the miniature red lantern (extending gently past knot) -->
    <path d="M80 23 C71 27 64 34 51 40.5" stroke="#221914" stroke-width="2.3"/>
    <path d="M80 23 C71 27 64 34 51 40.5" stroke="#574234" stroke-width="0.9"/>

    <!-- Secondary intertwined branch arcing down the right edge -->
    <path d="M121 25 C106 31 100 46 105 63 C110 80 105 97 96 116" stroke="#221914" stroke-width="3.6"/>
    <path d="M121 25 C106 31 100 46 105 63 C110 80 105 97 96 116" stroke="#574234" stroke-width="1.35"/>
    <!-- Delicate flowering sub-twigs -->
    <path d="M103 48 C111 45 117 42 122 38" stroke="#221914" stroke-width="1.9"/>
    <path d="M107 79 C99 81 92 84 86 88" stroke="#221914" stroke-width="1.85"/>
    <path d="M104 97 C111 101 116 106 119 112" stroke="#221914" stroke-width="1.65"/>
  </g>

  <!-- Young Spring Jade Leaves (Lá Non Mùa Xuân) -->
  <g stroke="#221914" stroke-width="1.2" stroke-linejoin="round">
    <g transform="translate(29 29) rotate(24)">
      <path d="M0 0 C4 -3.5 11 -3.5 15 0 C11 3.5 4 3.5 0 0 Z" fill="url(#fo-tr-leaf)"/>
      <line x1="1.5" y1="0" x2="12.5" y2="0" stroke="#221914" stroke-width="0.7"/>
    </g>
    <g transform="translate(65 18) rotate(-38)">
      <path d="M0 0 C3.5 -3 10 -3 13.5 0 C10 3 3.5 3 0 0 Z" fill="url(#fo-tr-leaf)"/>
      <line x1="1.5" y1="0" x2="11" y2="0" stroke="#221914" stroke-width="0.7"/>
    </g>
    <g transform="translate(97 34) rotate(42)">
      <path d="M0 0 C4 -3.2 11 -3.2 14.5 0 C11 3.2 4 3.2 0 0 Z" fill="url(#fo-tr-leaf)"/>
      <line x1="1.5" y1="0" x2="12" y2="0" stroke="#221914" stroke-width="0.7"/>
    </g>
    <g transform="translate(107 52) rotate(12)">
      <path d="M0 0 C3.8 -3 10.5 -3 14 0 C10.5 3 3.8 3 0 0 Z" fill="url(#fo-tr-leaf)"/>
      <line x1="1.5" y1="0" x2="11.5" y2="0" stroke="#221914" stroke-width="0.7"/>
    </g>
    <g transform="translate(101 75) rotate(154)">
      <path d="M0 0 C3.8 -3 10.5 -3 14 0 C10.5 3 3.8 3 0 0 Z" fill="url(#fo-tr-leaf)"/>
      <line x1="1.5" y1="0" x2="11.5" y2="0" stroke="#221914" stroke-width="0.7"/>
    </g>
    <g transform="translate(108 104) rotate(36)">
      <path d="M0 0 C3.4 -2.8 9.2 -2.8 12.5 0 C9.2 2.8 3.4 2.8 0 0 Z" fill="url(#fo-tr-leaf)"/>
      <line x1="1.5" y1="0" x2="10" y2="0" stroke="#221914" stroke-width="0.65"/>
    </g>
  </g>

  <!-- Miniature Hanging Red Silk Lantern (Đèn Lồng Đỏ Hội An / Tết) -->
  <g stroke-linecap="round" stroke-linejoin="round">
    <!-- Hanging cord & festive knot tied to branch spur -->
    <line x1="56" y1="38" x2="56" y2="51" stroke="#221914" stroke-width="1.5"/>
    <circle cx="56" cy="38" r="2.2" fill="#B82B1E" stroke="#221914" stroke-width="1.1"/>
    <circle cx="56" cy="51.2" r="2.1" fill="none" stroke="url(#fo-tr-gold)" stroke-width="1.5"/>

    <!-- Plump ribbed vermilion lantern body -->
    <path d="M47 55.5 C36 58.5 34.5 87.5 47 90.5 H65 C77.5 87.5 76 58.5 65 55.5 Z" fill="url(#fo-tr-lantern)" stroke="#221914" stroke-width="1.85"/>
    <!-- Curved bamboo lantern ribs -->
    <path d="M51 55.5 C43.5 64 43.5 82 51 90.5 M61 55.5 C68.5 64 68.5 82 61 90.5 M56 55.5 V90.5" fill="none" stroke="#221914" stroke-width="1.05" opacity="0.82"/>
    <path d="M49.5 57.5 C44 65 44 81 49.5 88.5" fill="none" stroke="#FAE3A7" stroke-width="0.85" opacity="0.52"/>
    <!-- Center antique-gold auspicious diamond medallion on lantern -->
    <polygon points="56,66.2 62.6,73 56,79.8 49.4,73" fill="#B82B1E" stroke="#DFB153" stroke-width="1.25"/>
    <polygon points="56,69.4 59.4,73 56,76.6 52.6,73" fill="#FAE3A7" opacity="0.82"/>

    <!-- Sculpted antique-gold top & bottom lantern caps -->
    <rect x="47.5" y="52.5" width="17" height="4.2" rx="1.4" fill="url(#fo-tr-gold)" stroke="#221914" stroke-width="1.45"/>
    <rect x="48.5" y="89.5" width="15" height="4.2" rx="1.4" fill="url(#fo-tr-gold)" stroke="#221914" stroke-width="1.45"/>

    <!-- Lower antique-gold bead & flowing vermilion silk tassel (Tua Rua) -->
    <line x1="56" y1="93.7" x2="56" y2="101" stroke="#221914" stroke-width="1.35"/>
    <circle cx="56" cy="97.2" r="2.3" fill="url(#fo-tr-gold)" stroke="#221914" stroke-width="1.1"/>
    <path d="M53.2 101.5 Q56 100 58.8 101.5 L59.8 104 Q56 105.2 52.2 104 Z" fill="url(#fo-tr-gold)" stroke="#221914" stroke-width="1"/>
    <g fill="none" stroke="#B82B1E" stroke-width="1.35">
      <path d="M53.4 104.5 C52.2 109.5 51.4 113.5 51.2 117.5"/>
      <path d="M55 104.8 C54.5 110 54.1 114.5 54 119"/>
      <path d="M56.8 104.8 C56.9 110 57.1 114.5 57.2 119"/>
      <path d="M58.6 104.5 C59.8 109.5 60.4 113.5 60.8 117.5"/>
    </g>
    <path d="M56 105 V119.5" fill="none" stroke="#DFB153" stroke-width="0.85"/>
  </g>

  <!-- Pink Hoa Đào Blossom 1 (Upper-Left Hero) -->
  <g transform="translate(41 25) rotate(-10)" stroke-linejoin="round">
    <g stroke="#221914" stroke-width="1.35">
      <path d="M0 -2 C-5.5 -5.5 -7.5 -12.5 -2.2 -15.2 C-0.6 -16 -0.2 -14.2 0 -13.6 C0.2 -14.2 0.6 -16 2.2 -15.2 C7.5 -12.5 5.5 -5.5 0 -2 Z" fill="url(#fo-tr-peach)" transform="rotate(0)"/>
      <path d="M0 -2 C-5.5 -5.5 -7.5 -12.5 -2.2 -15.2 C-0.6 -16 -0.2 -14.2 0 -13.6 C0.2 -14.2 0.6 -16 2.2 -15.2 C7.5 -12.5 5.5 -5.5 0 -2 Z" fill="url(#fo-tr-peach)" transform="rotate(72)"/>
      <path d="M0 -2 C-5.5 -5.5 -7.5 -12.5 -2.2 -15.2 C-0.6 -16 -0.2 -14.2 0 -13.6 C0.2 -14.2 0.6 -16 2.2 -15.2 C7.5 -12.5 5.5 -5.5 0 -2 Z" fill="url(#fo-tr-peach)" transform="rotate(144)"/>
      <path d="M0 -2 C-5.5 -5.5 -7.5 -12.5 -2.2 -15.2 C-0.6 -16 -0.2 -14.2 0 -13.6 C0.2 -14.2 0.6 -16 2.2 -15.2 C7.5 -12.5 5.5 -5.5 0 -2 Z" fill="url(#fo-tr-peach)" transform="rotate(216)"/>
      <path d="M0 -2 C-5.5 -5.5 -7.5 -12.5 -2.2 -15.2 C-0.6 -16 -0.2 -14.2 0 -13.6 C0.2 -14.2 0.6 -16 2.2 -15.2 C7.5 -12.5 5.5 -5.5 0 -2 Z" fill="url(#fo-tr-peach)" transform="rotate(288)"/>
    </g>
    <!-- Crimson rose core & golden pollen stamens -->
    <circle cx="0" cy="0" r="3.4" fill="#B82B1E" stroke="#221914" stroke-width="0.9"/>
    <g stroke="#221914" stroke-width="0.75" stroke-linecap="round">
      <line x1="0" y1="0" x2="0" y2="-6.8"/><line x1="0" y1="0" x2="6.2" y2="-2.2"/>
      <line x1="0" y1="0" x2="3.8" y2="5.4"/><line x1="0" y1="0" x2="-3.8" y2="5.4"/>
      <line x1="0" y1="0" x2="-6.2" y2="-2.2"/>
    </g>
    <g fill="#FAE3A7" stroke="#221914" stroke-width="0.5">
      <circle cx="0" cy="-7" r="1.1"/><circle cx="6.5" cy="-2.3" r="1.1"/>
      <circle cx="4" cy="5.7" r="1.1"/><circle cx="-4" cy="5.7" r="1.1"/>
      <circle cx="-6.5" cy="-2.3" r="1.1"/>
    </g>
  </g>

  <!-- Pink Hoa Đào Blossom 2 (Right Branch Mid) -->
  <g transform="translate(105 64) rotate(24) scale(0.9)" stroke-linejoin="round">
    <g stroke="#221914" stroke-width="1.45">
      <path d="M0 -2 C-5.5 -5.5 -7.5 -12.5 -2.2 -15.2 C-0.6 -16 -0.2 -14.2 0 -13.6 C0.2 -14.2 0.6 -16 2.2 -15.2 C7.5 -12.5 5.5 -5.5 0 -2 Z" fill="url(#fo-tr-peach)" transform="rotate(0)"/>
      <path d="M0 -2 C-5.5 -5.5 -7.5 -12.5 -2.2 -15.2 C-0.6 -16 -0.2 -14.2 0 -13.6 C0.2 -14.2 0.6 -16 2.2 -15.2 C7.5 -12.5 5.5 -5.5 0 -2 Z" fill="url(#fo-tr-peach)" transform="rotate(72)"/>
      <path d="M0 -2 C-5.5 -5.5 -7.5 -12.5 -2.2 -15.2 C-0.6 -16 -0.2 -14.2 0 -13.6 C0.2 -14.2 0.6 -16 2.2 -15.2 C7.5 -12.5 5.5 -5.5 0 -2 Z" fill="url(#fo-tr-peach)" transform="rotate(144)"/>
      <path d="M0 -2 C-5.5 -5.5 -7.5 -12.5 -2.2 -15.2 C-0.6 -16 -0.2 -14.2 0 -13.6 C0.2 -14.2 0.6 -16 2.2 -15.2 C7.5 -12.5 5.5 -5.5 0 -2 Z" fill="url(#fo-tr-peach)" transform="rotate(216)"/>
      <path d="M0 -2 C-5.5 -5.5 -7.5 -12.5 -2.2 -15.2 C-0.6 -16 -0.2 -14.2 0 -13.6 C0.2 -14.2 0.6 -16 2.2 -15.2 C7.5 -12.5 5.5 -5.5 0 -2 Z" fill="url(#fo-tr-peach)" transform="rotate(288)"/>
    </g>
    <circle cx="0" cy="0" r="3.4" fill="#B82B1E" stroke="#221914" stroke-width="0.9"/>
    <g fill="#FAE3A7" stroke="#221914" stroke-width="0.5">
      <circle cx="0" cy="-6.2" r="1.15"/><circle cx="5.9" cy="-1.9" r="1.15"/>
      <circle cx="3.6" cy="5.1" r="1.15"/><circle cx="-3.6" cy="5.1" r="1.15"/>
      <circle cx="-5.9" cy="-1.9" r="1.15"/>
    </g>
  </g>

  <!-- Golden Hoa Mai Blossom 1 (Upper-Right Hero) -->
  <g transform="translate(88 22) rotate(14)" stroke-linejoin="round">
    <g stroke="#221914" stroke-width="1.35">
      <path d="M0 -1.8 C-6.2 -5 -8 -13.2 -3.4 -15.8 C-1.1 -17 1.1 -17 3.4 -15.8 C8 -13.2 6.2 -5 0 -1.8 Z" fill="url(#fo-tr-apricot)" transform="rotate(0)"/>
      <path d="M0 -1.8 C-6.2 -5 -8 -13.2 -3.4 -15.8 C-1.1 -17 1.1 -17 3.4 -15.8 C8 -13.2 6.2 -5 0 -1.8 Z" fill="url(#fo-tr-apricot)" transform="rotate(72)"/>
      <path d="M0 -1.8 C-6.2 -5 -8 -13.2 -3.4 -15.8 C-1.1 -17 1.1 -17 3.4 -15.8 C8 -13.2 6.2 -5 0 -1.8 Z" fill="url(#fo-tr-apricot)" transform="rotate(144)"/>
      <path d="M0 -1.8 C-6.2 -5 -8 -13.2 -3.4 -15.8 C-1.1 -17 1.1 -17 3.4 -15.8 C8 -13.2 6.2 -5 0 -1.8 Z" fill="url(#fo-tr-apricot)" transform="rotate(216)"/>
      <path d="M0 -1.8 C-6.2 -5 -8 -13.2 -3.4 -15.8 C-1.1 -17 1.1 -17 3.4 -15.8 C8 -13.2 6.2 -5 0 -1.8 Z" fill="url(#fo-tr-apricot)" transform="rotate(288)"/>
    </g>
    <circle cx="0" cy="0" r="3.5" fill="#B82B1E" stroke="#221914" stroke-width="0.9"/>
    <g stroke="#B82B1E" stroke-width="0.85" stroke-linecap="round">
      <line x1="0" y1="0" x2="0" y2="-7"/><line x1="0" y1="0" x2="6.6" y2="-2.2"/>
      <line x1="0" y1="0" x2="4.1" y2="5.7"/><line x1="0" y1="0" x2="-4.1" y2="5.7"/>
      <line x1="0" y1="0" x2="-6.6" y2="-2.2"/>
    </g>
    <g fill="#FAF3E3" stroke="#221914" stroke-width="0.55">
      <circle cx="0" cy="-7.2" r="1.15"/><circle cx="6.8" cy="-2.2" r="1.15"/>
      <circle cx="4.2" cy="5.9" r="1.15"/><circle cx="-4.2" cy="5.9" r="1.15"/>
      <circle cx="-6.8" cy="-2.2" r="1.15"/>
    </g>
  </g>

  <!-- Golden Hoa Mai Blossom 2 (Lower-Right Companion) -->
  <g transform="translate(99 98) rotate(-18) scale(0.86)" stroke-linejoin="round">
    <g stroke="#221914" stroke-width="1.45">
      <path d="M0 -1.8 C-6.2 -5 -8 -13.2 -3.4 -15.8 C-1.1 -17 1.1 -17 3.4 -15.8 C8 -13.2 6.2 -5 0 -1.8 Z" fill="url(#fo-tr-apricot)" transform="rotate(0)"/>
      <path d="M0 -1.8 C-6.2 -5 -8 -13.2 -3.4 -15.8 C-1.1 -17 1.1 -17 3.4 -15.8 C8 -13.2 6.2 -5 0 -1.8 Z" fill="url(#fo-tr-apricot)" transform="rotate(72)"/>
      <path d="M0 -1.8 C-6.2 -5 -8 -13.2 -3.4 -15.8 C-1.1 -17 1.1 -17 3.4 -15.8 C8 -13.2 6.2 -5 0 -1.8 Z" fill="url(#fo-tr-apricot)" transform="rotate(144)"/>
      <path d="M0 -1.8 C-6.2 -5 -8 -13.2 -3.4 -15.8 C-1.1 -17 1.1 -17 3.4 -15.8 C8 -13.2 6.2 -5 0 -1.8 Z" fill="url(#fo-tr-apricot)" transform="rotate(216)"/>
      <path d="M0 -1.8 C-6.2 -5 -8 -13.2 -3.4 -15.8 C-1.1 -17 1.1 -17 3.4 -15.8 C8 -13.2 6.2 -5 0 -1.8 Z" fill="url(#fo-tr-apricot)" transform="rotate(288)"/>
    </g>
    <circle cx="0" cy="0" r="3.4" fill="#B82B1E" stroke="#221914" stroke-width="0.9"/>
    <g fill="#FAF3E3" stroke="#221914" stroke-width="0.55">
      <circle cx="0" cy="-6.2" r="1.2"/><circle cx="5.9" cy="-1.9" r="1.2"/>
      <circle cx="3.6" cy="5" r="1.2"/><circle cx="-3.6" cy="5" r="1.2"/>
      <circle cx="-5.9" cy="-1.9" r="1.2"/>
    </g>
  </g>

  <!-- Plump Spring Buds (Nụ Đào & Nụ Mai) -->
  <g stroke="#221914" stroke-width="1.25" stroke-linejoin="round">
    <!-- Pink Hoa Đào bud left tip -->
    <g transform="translate(15 23) rotate(-84)">
      <path d="M-3.5 1 C-4 -3.5 -2 -7.5 0 -9.5 C2 -7.5 4 -3.5 3.5 1 Z" fill="url(#fo-tr-peach)"/>
      <path d="M-4.2 0 C-4.2 3.6 -2 5.2 0 5.2 C2 5.2 4.2 3.6 4.2 0 Z" fill="#3F7A52"/>
    </g>
    <!-- Pink Hoa Đào bud upper-right spur -->
    <g transform="translate(120 38) rotate(56)">
      <path d="M-3.5 1 C-4 -3.5 -2 -7.5 0 -9.5 C2 -7.5 4 -3.5 3.5 1 Z" fill="url(#fo-tr-peach)"/>
      <path d="M-4.2 0 C-4.2 3.6 -2 5.2 0 5.2 C2 5.2 4.2 3.6 4.2 0 Z" fill="#3F7A52"/>
    </g>
    <!-- Golden Hoa Mai bud upper twig -->
    <g transform="translate(53 12) rotate(-62)">
      <path d="M-3.4 1 C-3.8 -3.4 -1.9 -7.2 0 -9 C1.9 -7.2 3.8 -3.4 3.4 1 Z" fill="url(#fo-tr-apricot)"/>
      <path d="M-4 0 C-4 3.4 -1.9 5 0 5 C1.9 5 4 3.4 4 0 Z" fill="#3F7A52"/>
    </g>
    <!-- Golden Hoa Mai bud mid-right -->
    <g transform="translate(86 88) rotate(-118)">
      <path d="M-3.3 1 C-3.7 -3.2 -1.8 -7 0 -8.8 C1.8 -7 3.7 -3.2 3.3 1 Z" fill="url(#fo-tr-apricot)"/>
      <path d="M-3.9 0 C-3.9 3.3 -1.8 4.8 0 4.8 C1.8 4.8 3.9 3.3 3.9 0 Z" fill="#3F7A52"/>
    </g>
  </g>

  <!-- Two Drifting Spring Petals (Cánh Đào & Cánh Mai Rơi) -->
  <path d="M23 48 C27 44 33 45 34 49 C30 52 25 51 23 48 Z" fill="#E87C8F" stroke="#221914" stroke-width="1"/>
  <path d="M77 112 C81 108 87 109 88 113 C84 116 79 115 77 112 Z" fill="#E8B238" stroke="#221914" stroke-width="1"/>
</svg>`,

  bottomLeft: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 130" class="fortune-ornament-svg fortune-ornament-bl" aria-hidden="true">
  <defs>
    <linearGradient id="fo-bl-chung-top" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#60A16F"/>
      <stop offset="52%" stop-color="#3F7A52"/>
      <stop offset="100%" stop-color="#295738"/>
    </linearGradient>
    <linearGradient id="fo-bl-chung-side" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#2F6140"/>
      <stop offset="100%" stop-color="#1D3F29"/>
    </linearGradient>
    <linearGradient id="fo-bl-tet-body" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#6BB07B"/>
      <stop offset="46%" stop-color="#3F7A52"/>
      <stop offset="100%" stop-color="#224A30"/>
    </linearGradient>
    <linearGradient id="fo-bl-strip" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FAF3E3"/>
      <stop offset="55%" stop-color="#F0DEB2"/>
      <stop offset="100%" stop-color="#DFB153"/>
    </linearGradient>
    <linearGradient id="fo-bl-cloud-paper" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFBF0"/>
      <stop offset="62%" stop-color="#FAF3E3"/>
      <stop offset="100%" stop-color="#E7D4AC"/>
    </linearGradient>
    <linearGradient id="fo-bl-gold" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FAE3A7"/>
      <stop offset="55%" stop-color="#DFB153"/>
      <stop offset="100%" stop-color="#B8852C"/>
    </linearGradient>
    <radialGradient id="fo-bl-apricot" cx="42%" cy="35%" r="68%">
      <stop offset="0%" stop-color="#FCE491"/>
      <stop offset="56%" stop-color="#E8B238"/>
      <stop offset="100%" stop-color="#C48519"/>
    </radialGradient>
  </defs>

  <!-- Upper-Left Auspicious Cloud Curl framing the vertical edge -->
  <g stroke-linecap="round" stroke-linejoin="round">
    <path d="M7 43 C5 31 15 23 25 27 C31 18 47 19 52 29 C59 30 61 38 55 44 C46 50 15 50 7 43 Z" fill="url(#fo-bl-cloud-paper)" stroke="#221914" stroke-width="1.6"/>
    <path d="M18 39 C16 35 20.5 31.5 24.5 33.5 C27.5 35 26.8 39 23.4 39.8" fill="none" stroke="#DFB153" stroke-width="1.2"/>
    <path d="M37 33 C41.5 30 47.5 32 46.8 36.5" fill="none" stroke="#B82B1E" stroke-width="1.1"/>

    <!-- Fresh Lá Dong shoots peeking from behind Bánh Chưng -->
    <path d="M24 54 C16 44 13 33 17 24 C23 30 28 41 29 52 Z" fill="url(#fo-bl-chung-top)" stroke="#221914" stroke-width="1.35"/>
    <path d="M18 27 C21 35 24 43 26 51" fill="none" stroke="#221914" stroke-width="0.75" opacity="0.75"/>
    <path d="M36 50 C34 40 38 30 45 25 C46 33 44 43 40 51 Z" fill="url(#fo-bl-chung-top)" stroke="#221914" stroke-width="1.3"/>
    <path d="M44 28 C42 35 40 42 38 49" fill="none" stroke="#221914" stroke-width="0.75" opacity="0.75"/>
  </g>

  <!-- Right-Side Curling Auspicious Cloud Cushion -->
  <g stroke-linecap="round" stroke-linejoin="round">
    <path d="M74 114 C88 124 110 124 123 113" fill="none" stroke="#B82B1E" stroke-width="2.5" opacity="0.88"/>
    <path d="M76 105 C79 93 92 87 102 92 C108 84 122 88 124 98 C127 104 123 114 114 116 C104 121 82 118 76 105 Z" fill="url(#fo-bl-cloud-paper)" stroke="#221914" stroke-width="1.7"/>
    <path d="M94 106 C92 101.5 96.5 97.5 101 99.8 C104.2 101.5 103.5 106.2 99.8 106.8" fill="none" stroke="#221914" stroke-width="1.2"/>
    <path d="M109 98 C113.5 95 119 97.5 118 102.5 C117 105.6 113.5 106.6 111 104.8" fill="none" stroke="#DFB153" stroke-width="1.2"/>
    <path d="M84 114 C96 119 111 118 121 112" fill="none" stroke="url(#fo-bl-gold)" stroke-width="1.6"/>
  </g>

  <!-- Grounded soft ink shadows beneath Bánh Chưng & Bánh Tét -->
  <ellipse cx="45" cy="110" rx="34" ry="8.5" fill="#221914" opacity="0.18"/>
  <ellipse cx="81" cy="113" rx="28" ry="7" fill="#221914" opacity="0.18"/>

  <!-- Traditional Green Square Bánh Chưng Vuông (Tied with Criss-Cross Bamboo Strips) -->
  <g transform="translate(44 77) rotate(-7)" stroke-linecap="round" stroke-linejoin="round">
    <!-- 3D lower cake wall thickness (wrapped lá dong sides) -->
    <rect x="-26" y="-17" width="52" height="46" rx="7" fill="url(#fo-bl-chung-side)" stroke="#221914" stroke-width="1.95"/>
    <path d="M-24 23.5 C-8 25.5 8 25.5 24 23.5" fill="none" stroke="#183422" stroke-width="1.05" opacity="0.78"/>

    <!-- Plump square top face wrapped in vibrant banana-leaf jade -->
    <rect x="-26" y="-26" width="52" height="47.5" rx="6.5" fill="url(#fo-bl-chung-top)" stroke="#221914" stroke-width="1.9"/>

    <!-- Authentic folded lá dong diagonal seams & fine woodblock leaf veining -->
    <g fill="none" stroke="#214A30" opacity="0.62">
      <path d="M-23 -23 L-4 -5 M23 -23 L4 -5 M-23 18.5 L-4 1 M23 18.5 L4 1" stroke-width="1.05"/>
      <path d="M-19 -14 L-11 -21 M-15 -7 L-5 -17 M11 -21 L19 -14 M5 -17 L15 -7" stroke-width="0.75"/>
      <path d="M-19 11 L-11 17 M11 17 L19 11" stroke-width="0.75"/>
    </g>

    <!-- Bamboo strip wraps continuing down the 3D lower wall -->
    <rect x="-12.5" y="21.5" width="4.4" height="7.5" fill="url(#fo-bl-strip)" stroke="#221914" stroke-width="1.15"/>
    <rect x="8.1" y="21.5" width="4.4" height="7.5" fill="url(#fo-bl-strip)" stroke="#221914" stroke-width="1.15"/>

    <!-- Authentic Double-Cross Bamboo Strips (4 Dây Lạt Tre) -->
    <!-- Vertical pair -->
    <rect x="-12.5" y="-26" width="4.4" height="47.5" fill="url(#fo-bl-strip)" stroke="#221914" stroke-width="1.2"/>
    <rect x="8.1" y="-26" width="4.4" height="47.5" fill="url(#fo-bl-strip)" stroke="#221914" stroke-width="1.2"/>
    <!-- Horizontal pair -->
    <rect x="-26" y="-12.5" width="52" height="4.4" fill="url(#fo-bl-strip)" stroke="#221914" stroke-width="1.2"/>
    <rect x="-26" y="7.5" width="52" height="4.4" fill="url(#fo-bl-strip)" stroke="#221914" stroke-width="1.2"/>

    <!-- Clean woven bamboo strip overlaps -->
    <rect x="-12.5" y="-12.5" width="4.4" height="4.4" fill="url(#fo-bl-strip)" stroke="#221914" stroke-width="1"/>
    <rect x="8.1" y="7.5" width="4.4" height="4.4" fill="url(#fo-bl-strip)" stroke="#221914" stroke-width="1"/>

    <!-- Twisted bamboo tie rosette (Mối Lạt Xoắn at upper-right intersection for full visibility) -->
    <g transform="translate(10.3 -10.3)">
      <ellipse cx="0" cy="0" rx="3.4" ry="2.4" fill="#FAF3E3" stroke="#221914" stroke-width="1.05" transform="rotate(-30)"/>
      <path d="M-2.2 -1.8 L-4.8 -4.4 M2 -1.6 L4.6 -3.6" fill="none" stroke="#DFB153" stroke-width="1.4"/>
      <path d="M-2.2 -1.8 L-4.8 -4.4 M2 -1.6 L4.6 -3.6" fill="none" stroke="#221914" stroke-width="0.65"/>
    </g>

    <!-- Traditional festive vermilion Tết diamond stamp in center square -->
    <g transform="translate(0 -0.3)">
      <polygon points="0,-6.6 6.6,0 0,6.6 -6.6,0" fill="#B82B1E" stroke="#221914" stroke-width="1"/>
      <polygon points="0,-4.3 4.3,0 0,4.3 -4.3,0" fill="none" stroke="#FAE3A7" stroke-width="0.65"/>
      <path d="M-2 -0.6 H2 M0 -2.4 V2.4 M-1.4 1.4 H1.4" fill="none" stroke="#FAE3A7" stroke-width="0.8"/>
    </g>
  </g>

  <!-- Traditional Cylindrical Bánh Tét (Bánh Chưng Dài) resting beside Bánh Chưng -->
  <g transform="translate(79 100) rotate(-17)" stroke-linecap="round" stroke-linejoin="round">
    <!-- Cylindrical banana-leaf body -->
    <path d="M-24 -12 H23 C28 -12 30.5 -6.8 30.5 0 C30.5 6.8 28 12 23 12 H-24 C-28.5 12 -30.5 6.8 -30.5 0 C-30.5 -6.8 -28.5 -12 -24 -12 Z" fill="url(#fo-bl-tet-body)" stroke="#221914" stroke-width="1.85"/>
    <!-- Subtle banana-leaf wrap edge & sheen along cylinder -->
    <path d="M-19 -6.2 H26" fill="none" stroke="#8AC996" stroke-width="1.15" opacity="0.45"/>
    <path d="M-18 4.2 C-4 5.5 10 5.5 25 3.6" fill="none" stroke="#1E422B" stroke-width="0.95" opacity="0.72"/>

    <!-- Five curved bamboo strip ties (5 Vòng Dây Lạt) -->
    <g fill="none">
      <path d="M-15 -12 C-11.2 -5.8 -11.2 5.8 -15 12" stroke="#221914" stroke-width="3.6"/>
      <path d="M-15 -12 C-11.2 -5.8 -11.2 5.8 -15 12" stroke="#FAF3E3" stroke-width="1.9"/>

      <path d="M-6.5 -12 C-2.7 -5.8 -2.7 5.8 -6.5 12" stroke="#221914" stroke-width="3.6"/>
      <path d="M-6.5 -12 C-2.7 -5.8 -2.7 5.8 -6.5 12" stroke="#FAF3E3" stroke-width="1.9"/>

      <path d="M2 -12 C5.8 -5.8 5.8 5.8 2 12" stroke="#221914" stroke-width="3.6"/>
      <path d="M2 -12 C5.8 -5.8 5.8 5.8 2 12" stroke="#FAF3E3" stroke-width="1.9"/>

      <path d="M10.5 -12 C14.3 -5.8 14.3 5.8 10.5 12" stroke="#221914" stroke-width="3.6"/>
      <path d="M10.5 -12 C14.3 -5.8 14.3 5.8 10.5 12" stroke="#FAF3E3" stroke-width="1.9"/>

      <path d="M19 -12 C22.8 -5.8 22.8 5.8 19 12" stroke="#221914" stroke-width="3.6"/>
      <path d="M19 -12 C22.8 -5.8 22.8 5.8 19 12" stroke="#FAF3E3" stroke-width="1.9"/>
    </g>

    <!-- Longitudinal spine bamboo cord tying the loops together -->
    <line x1="-22" y1="-1.2" x2="27" y2="-1.2" stroke="#221914" stroke-width="2.7"/>
    <line x1="-22" y1="-1.2" x2="27" y2="-1.2" stroke="#DFB153" stroke-width="1.35"/>

    <!-- Authentic folded pleated circular end-cap (Đầu Gấp Lá Chuối) -->
    <ellipse cx="-24" cy="0" rx="6.2" ry="11.8" fill="#519160" stroke="#221914" stroke-width="1.65"/>
    <g stroke="#221914" stroke-width="0.95" opacity="0.82">
      <line x1="-24" y1="0" x2="-24" y2="-11.5"/>
      <line x1="-24" y1="0" x2="-24" y2="11.5"/>
      <line x1="-24" y1="0" x2="-29.5" y2="-5.4"/>
      <line x1="-24" y1="0" x2="-29.5" y2="5.4"/>
      <line x1="-24" y1="0" x2="-18.6" y2="-5.4"/>
      <line x1="-24" y1="0" x2="-18.6" y2="5.4"/>
    </g>
    <circle cx="-24" cy="0" r="2.1" fill="#FAF3E3" stroke="#221914" stroke-width="1"/>
  </g>

  <!-- Tiny 5-Petal Apricot Blossom Accent (Hoa Mai Xuân) -->
  <g transform="translate(88 66) rotate(12) scale(0.62)" stroke-linejoin="round">
    <g stroke="#221914" stroke-width="1.65">
      <path d="M0 -1.5 C-5.2 -4.5 -6.8 -11.5 -2.8 -13.8 C-0.8 -14.8 0.8 -14.8 2.8 -13.8 C6.8 -11.5 5.2 -4.5 0 -1.5 Z" fill="url(#fo-bl-apricot)" transform="rotate(0)"/>
      <path d="M0 -1.5 C-5.2 -4.5 -6.8 -11.5 -2.8 -13.8 C-0.8 -14.8 0.8 -14.8 2.8 -13.8 C6.8 -11.5 5.2 -4.5 0 -1.5 Z" fill="url(#fo-bl-apricot)" transform="rotate(72)"/>
      <path d="M0 -1.5 C-5.2 -4.5 -6.8 -11.5 -2.8 -13.8 C-0.8 -14.8 0.8 -14.8 2.8 -13.8 C6.8 -11.5 5.2 -4.5 0 -1.5 Z" fill="url(#fo-bl-apricot)" transform="rotate(144)"/>
      <path d="M0 -1.5 C-5.2 -4.5 -6.8 -11.5 -2.8 -13.8 C-0.8 -14.8 0.8 -14.8 2.8 -13.8 C6.8 -11.5 5.2 -4.5 0 -1.5 Z" fill="url(#fo-bl-apricot)" transform="rotate(216)"/>
      <path d="M0 -1.5 C-5.2 -4.5 -6.8 -11.5 -2.8 -13.8 C-0.8 -14.8 0.8 -14.8 2.8 -13.8 C6.8 -11.5 5.2 -4.5 0 -1.5 Z" fill="url(#fo-bl-apricot)" transform="rotate(288)"/>
    </g>
    <circle cx="0" cy="0" r="3" fill="#B82B1E" stroke="#221914" stroke-width="1"/>
  </g>
</svg>`,

  bottomRight: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 130" class="fortune-ornament-svg fortune-ornament-br" aria-hidden="true">
  <defs>
    <linearGradient id="fo-br-bamboo" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#69AE79"/>
      <stop offset="48%" stop-color="#3F7A52"/>
      <stop offset="100%" stop-color="#224A30"/>
    </linearGradient>
    <linearGradient id="fo-br-leaf" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#66AA76"/>
      <stop offset="56%" stop-color="#3F7A52"/>
      <stop offset="100%" stop-color="#234D32"/>
    </linearGradient>
    <linearGradient id="fo-br-pennant" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#D94231"/>
      <stop offset="52%" stop-color="#B82B1E"/>
      <stop offset="100%" stop-color="#841810"/>
    </linearGradient>
    <radialGradient id="fo-br-lantern" cx="38%" cy="36%" r="65%">
      <stop offset="0%" stop-color="#E54D38"/>
      <stop offset="52%" stop-color="#B82B1E"/>
      <stop offset="100%" stop-color="#7B1710"/>
    </radialGradient>
    <radialGradient id="fo-br-lantern-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FAD97A" stop-opacity="0.46"/>
      <stop offset="62%" stop-color="#E8B238" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#E8B238" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="fo-br-cloud-paper" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFBF0"/>
      <stop offset="62%" stop-color="#FAF3E3"/>
      <stop offset="100%" stop-color="#E8D6AE"/>
    </linearGradient>
    <linearGradient id="fo-br-gold" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FAE3A7"/>
      <stop offset="55%" stop-color="#DFB153"/>
      <stop offset="100%" stop-color="#B4822B"/>
    </linearGradient>
    <radialGradient id="fo-br-apricot" cx="42%" cy="35%" r="68%">
      <stop offset="0%" stop-color="#FCE491"/>
      <stop offset="56%" stop-color="#E8B238"/>
      <stop offset="100%" stop-color="#C48519"/>
    </radialGradient>
  </defs>

  <!-- Soft upper-left drifting auspicious cloud wisp -->
  <g stroke-linecap="round" stroke-linejoin="round">
    <path d="M16 25 C15 19 23 15 29 18 C34 12 46 13 49 20 C55 21 56 27 50 29 H22 C17 29 16 27 16 25 Z" fill="url(#fo-br-cloud-paper)" stroke="#221914" stroke-width="1.35"/>
    <path d="M25 24 C27 21.5 31.5 21.5 33 24" fill="none" stroke="#DFB153" stroke-width="1"/>
  </g>

  <!-- Soft golden aura around Cây Nêu miniature lantern -->
  <circle cx="111" cy="59" r="18" fill="url(#fo-br-lantern-glow)"/>

  <!-- Fluttering Red Ceremonial Pennant (Lá Phướn Đỏ Cây Nêu) streaming leftward -->
  <g stroke-linecap="round" stroke-linejoin="round">
    <!-- Silk wave body with forked swallow-tail tip -->
    <path d="M89 35 C75 30 61 42 46 37 C34 33 24 38 14 35 L23 44.5 L12 52.5 C24 55.5 35 49 48 52 C63 55 76 44 89 46 Z" fill="url(#fo-br-pennant)" stroke="#221914" stroke-width="1.7"/>
    <!-- Embroidered antique-gold inner trim -->
    <path d="M86 38.2 C74 34 61 44.5 46.5 40.2 C36 37.2 28 40.5 21 39.2" fill="none" stroke="#FAE3A7" stroke-width="0.95" opacity="0.86"/>
    <path d="M86 43.2 C74 41.2 62 51.5 47.5 48.8 C36.5 46.8 28.5 51 20 50" fill="none" stroke="#FAE3A7" stroke-width="0.95" opacity="0.86"/>
    <!-- Decorative golden diamond wave motifs along pennant -->
    <g fill="#DFB153" stroke="#221914" stroke-width="0.5">
      <polygon points="71,39.5 74.2,42 71,44.5 67.8,42"/>
      <polygon points="50,42.2 53.2,44.7 50,47.2 46.8,44.7"/>
      <polygon points="31,42.8 33.8,45 31,47.2 28.2,45"/>
    </g>
    <!-- Dancing golden fringe tassels at forked pennant tips -->
    <g fill="none" stroke="#DFB153" stroke-width="1.2">
      <path d="M14 35 L8.5 37.5"/>
      <path d="M23 44.5 L17.5 46.5"/>
      <path d="M12 52.5 L7.5 56"/>
    </g>
    <g fill="#E8B238" stroke="#221914" stroke-width="0.55">
      <circle cx="8.5" cy="37.5" r="1.2"/>
      <circle cx="7.5" cy="56" r="1.2"/>
    </g>
  </g>

  <!-- Bamboo Cross-Arm & Tiny Hanging Red Lantern on Right Side -->
  <g stroke-linecap="round" stroke-linejoin="round">
    <!-- Slender curved bamboo suspension arm -->
    <path d="M92 34 C99 33 106 35 113 38.5" fill="none" stroke="#221914" stroke-width="2.6"/>
    <path d="M92 34 C99 33 106 35 113 38.5" fill="none" stroke="#66AA76" stroke-width="1"/>
    <!-- Traditional bamboo hoop (Vòng Tròn Nêu) & miniature clay wind-chime charms (Khánh Đất) -->
    <circle cx="101" cy="39.5" r="4.2" fill="none" stroke="#DFB153" stroke-width="1.45"/>
    <circle cx="101" cy="39.5" r="4.2" fill="none" stroke="#221914" stroke-width="0.55"/>
    <line x1="99.2" y1="43.5" x2="98.6" y2="48.5" stroke="#221914" stroke-width="0.8"/>
    <line x1="102.6" y1="43.5" x2="103.2" y2="49.5" stroke="#221914" stroke-width="0.8"/>
    <polygon points="98.6,47.5 100.3,49.8 98.6,52.1 96.9,49.8" fill="#E8B238" stroke="#221914" stroke-width="0.65"/>
    <polygon points="103.2,48.6 104.8,50.8 103.2,53 101.6,50.8" fill="#B82B1E" stroke="#221914" stroke-width="0.65"/>

    <!-- Tiny Hanging Red Lantern -->
    <line x1="111" y1="38.5" x2="111" y2="47" stroke="#221914" stroke-width="1.35"/>
    <path d="M105.5 49 C99.5 51.2 99.5 67.8 105.5 70 H116.5 C122.5 67.8 122.5 51.2 116.5 49 Z" fill="url(#fo-br-lantern)" stroke="#221914" stroke-width="1.6"/>
    <path d="M108 49 C104 54.5 104 64.5 108 70 M114 49 C118 54.5 118 64.5 114 70 M111 49 V70" fill="none" stroke="#221914" stroke-width="0.9" opacity="0.82"/>
    <polygon points="111,55.5 114.6,59.5 111,63.5 107.4,59.5" fill="#DFB153" stroke="#221914" stroke-width="0.65"/>
    <rect x="105.8" y="46.8" width="10.4" height="3" rx="1" fill="url(#fo-br-gold)" stroke="#221914" stroke-width="1.2"/>
    <rect x="106.4" y="69.2" width="9.2" height="3" rx="1" fill="url(#fo-br-gold)" stroke="#221914" stroke-width="1.2"/>
    <!-- Swaying miniature tassel -->
    <line x1="111" y1="72.2" x2="111" y2="75.5" stroke="#221914" stroke-width="1.15"/>
    <circle cx="111" cy="75.4" r="1.6" fill="#DFB153" stroke="#221914" stroke-width="0.8"/>
    <path d="M109.4 77 L108.5 83.5 M111 77 V84.8 M112.6 77 L113.5 83.5" fill="none" stroke="#B82B1E" stroke-width="1.2"/>
  </g>

  <!-- Slender Segmented Bamboo Pole of Cây Nêu (Thân Tre Cây Nêu) -->
  <g stroke-linecap="round" stroke-linejoin="round">
    <path d="M87 115 C87.5 86 88.8 54 92 19 L95.4 19.2 C93.5 54 93.2 86 93.5 115 Z" fill="url(#fo-br-bamboo)" stroke="#221914" stroke-width="1.75"/>
    <!-- Subtle sunlit highlight along bamboo pole -->
    <path d="M89.2 108 C89.6 82 90.8 53 93.2 23" fill="none" stroke="#A7DBA9" stroke-width="0.95" opacity="0.52"/>
    <!-- Distinct bamboo ring nodes (Đốt Tre) -->
    <g stroke="#221914" stroke-width="1.35">
      <line x1="86.6" y1="98" x2="94.2" y2="98"/>
      <line x1="87" y1="79" x2="94.2" y2="79"/>
      <line x1="87.8" y1="61" x2="94.5" y2="61"/>
      <line x1="88.8" y1="44" x2="95.2" y2="44"/>
      <line x1="90.2" y1="29" x2="95.8" y2="29"/>
    </g>
    <g stroke="#FAE3A7" stroke-width="0.8" opacity="0.72">
      <line x1="87.5" y1="96.6" x2="93.2" y2="96.6"/>
      <line x1="87.8" y1="77.6" x2="93.4" y2="77.6"/>
      <line x1="88.6" y1="59.6" x2="93.6" y2="59.6"/>
      <line x1="89.6" y1="42.6" x2="94.2" y2="42.6"/>
    </g>
    <!-- Festive vermilion tie bow wrapping the pole at pennant mount -->
    <rect x="87.8" y="34.5" width="7.2" height="4.2" rx="1.2" fill="#B82B1E" stroke="#221914" stroke-width="1.15"/>
    <line x1="88.2" y1="36.6" x2="94.6" y2="36.6" stroke="#FAE3A7" stroke-width="0.75"/>
    <!-- Secondary small vermilion sash ribbon mid-pole -->
    <path d="M88 61.5 H94.2 L95 65.5 H87.4 Z" fill="#B82B1E" stroke="#221914" stroke-width="1"/>
    <path d="M88.4 65.5 L83.5 72.5 M90.4 65.5 L87.5 73.5" fill="none" stroke="#B82B1E" stroke-width="1.4"/>
  </g>

  <!-- Fresh Feathery Bamboo Leaf Tuft at Crown (Ngọn Lá Tre Tươi) -->
  <g stroke="#221914" stroke-width="1.2" stroke-linejoin="round">
    <path d="M94 20 C88 12 80 8 72 9 C78 14 85 18 93 21 Z" fill="url(#fo-br-leaf)"/>
    <path d="M94 19 C91 11 92 6 97 5 C99 10 98 15 95 20 Z" fill="url(#fo-br-leaf)"/>
    <path d="M95 20 C101 12 109 8 117 9 C112 14 104 18 96 21 Z" fill="url(#fo-br-leaf)"/>
    <path d="M95 21 C104 16 114 16 123 20 C115 23 105 24 95 22.5 Z" fill="url(#fo-br-leaf)"/>
    <path d="M93 22 C84 18 75 18 68 23 C76 25 85 25 93 23.5 Z" fill="url(#fo-br-leaf)"/>
    <path d="M94.5 23 C103 24 111 27 117 32 C109 31 101 29 94 25 Z" fill="url(#fo-br-leaf)"/>
    <path d="M92.5 24 C85 26 78 29 73 33 C80 32 87 30 92.5 26 Z" fill="url(#fo-br-leaf)"/>
    <!-- Delicate central ink midribs on crown leaves -->
    <g fill="none" stroke="#221914" stroke-width="0.65" opacity="0.72">
      <path d="M92 20 L75 10"/><path d="M95 19 L96.5 7"/><path d="M96 20 L114 10.5"/>
      <path d="M96 22 L120 20"/><path d="M92 22.5 L71 22.5"/>
    </g>
  </g>

  <!-- Layered Auspicious Clouds Anchoring the Base of Cây Nêu -->
  <g stroke-linecap="round" stroke-linejoin="round">
    <!-- Back vermilion & gold auspicious cloud aura -->
    <path d="M22 114 C38 124 98 125 122 114" fill="none" stroke="#B82B1E" stroke-width="2.8" opacity="0.88"/>
    <path d="M24 110 C42 119 96 120 120 110" fill="none" stroke="url(#fo-br-gold)" stroke-width="2.6"/>

    <!-- Sculpted aged-paper cloud cushion wrapping the bamboo base -->
    <path d="M21 109 C19 100 28 93 38 97 C44 88 59 89 64 98 C72 91 87 92 92 100 C99 93 114 95 119 103 C124 108 121 116 112 117 C100 121 82 119 72 117 C58 121 30 119 21 109 Z" fill="url(#fo-br-cloud-paper)" stroke="#221914" stroke-width="1.75"/>

    <!-- Classic woodblock spiral volutes (Mây Xoắn) -->
    <path d="M35 109 C33 105 37 101 41.5 103 C44.5 104.5 44 109 40.5 109.8 C38.5 110.2 37.5 108.6 38.6 107.2" fill="none" stroke="#221914" stroke-width="1.2"/>
    <path d="M68 106 C71 102 78 102.5 79 107 C79.8 110.5 75.5 113 72.5 111" fill="none" stroke="#B82B1E" stroke-width="1.15"/>
    <path d="M100 106 C103 102.5 109.5 103.5 109.5 108 C109.5 111 106 112.5 103.5 110.8" fill="none" stroke="#DFB153" stroke-width="1.15"/>
  </g>

  <!-- Tiny 5-Petal Golden Apricot Blossoms (Hoa Mai Nhỏ) -->
  <!-- Blossom 1 (Lower-Left above cloud) -->
  <g transform="translate(46 86) rotate(-14) scale(0.62)" stroke-linejoin="round">
    <g stroke="#221914" stroke-width="1.65">
      <path d="M0 -1.5 C-5.2 -4.5 -6.8 -11.5 -2.8 -13.8 C-0.8 -14.8 0.8 -14.8 2.8 -13.8 C6.8 -11.5 5.2 -4.5 0 -1.5 Z" fill="url(#fo-br-apricot)" transform="rotate(0)"/>
      <path d="M0 -1.5 C-5.2 -4.5 -6.8 -11.5 -2.8 -13.8 C-0.8 -14.8 0.8 -14.8 2.8 -13.8 C6.8 -11.5 5.2 -4.5 0 -1.5 Z" fill="url(#fo-br-apricot)" transform="rotate(72)"/>
      <path d="M0 -1.5 C-5.2 -4.5 -6.8 -11.5 -2.8 -13.8 C-0.8 -14.8 0.8 -14.8 2.8 -13.8 C6.8 -11.5 5.2 -4.5 0 -1.5 Z" fill="url(#fo-br-apricot)" transform="rotate(144)"/>
      <path d="M0 -1.5 C-5.2 -4.5 -6.8 -11.5 -2.8 -13.8 C-0.8 -14.8 0.8 -14.8 2.8 -13.8 C6.8 -11.5 5.2 -4.5 0 -1.5 Z" fill="url(#fo-br-apricot)" transform="rotate(216)"/>
      <path d="M0 -1.5 C-5.2 -4.5 -6.8 -11.5 -2.8 -13.8 C-0.8 -14.8 0.8 -14.8 2.8 -13.8 C6.8 -11.5 5.2 -4.5 0 -1.5 Z" fill="url(#fo-br-apricot)" transform="rotate(288)"/>
    </g>
    <circle cx="0" cy="0" r="3" fill="#B82B1E" stroke="#221914" stroke-width="1"/>
  </g>

  <!-- Blossom 2 (Beside lower bamboo pole) -->
  <g transform="translate(74 82) rotate(22) scale(0.54)" stroke-linejoin="round">
    <g stroke="#221914" stroke-width="1.75">
      <path d="M0 -1.5 C-5.2 -4.5 -6.8 -11.5 -2.8 -13.8 C-0.8 -14.8 0.8 -14.8 2.8 -13.8 C6.8 -11.5 5.2 -4.5 0 -1.5 Z" fill="url(#fo-br-apricot)" transform="rotate(0)"/>
      <path d="M0 -1.5 C-5.2 -4.5 -6.8 -11.5 -2.8 -13.8 C-0.8 -14.8 0.8 -14.8 2.8 -13.8 C6.8 -11.5 5.2 -4.5 0 -1.5 Z" fill="url(#fo-br-apricot)" transform="rotate(72)"/>
      <path d="M0 -1.5 C-5.2 -4.5 -6.8 -11.5 -2.8 -13.8 C-0.8 -14.8 0.8 -14.8 2.8 -13.8 C6.8 -11.5 5.2 -4.5 0 -1.5 Z" fill="url(#fo-br-apricot)" transform="rotate(144)"/>
      <path d="M0 -1.5 C-5.2 -4.5 -6.8 -11.5 -2.8 -13.8 C-0.8 -14.8 0.8 -14.8 2.8 -13.8 C6.8 -11.5 5.2 -4.5 0 -1.5 Z" fill="url(#fo-br-apricot)" transform="rotate(216)"/>
      <path d="M0 -1.5 C-5.2 -4.5 -6.8 -11.5 -2.8 -13.8 C-0.8 -14.8 0.8 -14.8 2.8 -13.8 C6.8 -11.5 5.2 -4.5 0 -1.5 Z" fill="url(#fo-br-apricot)" transform="rotate(288)"/>
    </g>
    <circle cx="0" cy="0" r="3" fill="#B82B1E" stroke="#221914" stroke-width="1"/>
  </g>

  <!-- Blossom 3 (Lower-Right beside cloud & lantern) -->
  <g transform="translate(111 93) rotate(-8) scale(0.5)" stroke-linejoin="round">
    <g stroke="#221914" stroke-width="1.85">
      <path d="M0 -1.5 C-5.2 -4.5 -6.8 -11.5 -2.8 -13.8 C-0.8 -14.8 0.8 -14.8 2.8 -13.8 C6.8 -11.5 5.2 -4.5 0 -1.5 Z" fill="url(#fo-br-apricot)" transform="rotate(0)"/>
      <path d="M0 -1.5 C-5.2 -4.5 -6.8 -11.5 -2.8 -13.8 C-0.8 -14.8 0.8 -14.8 2.8 -13.8 C6.8 -11.5 5.2 -4.5 0 -1.5 Z" fill="url(#fo-br-apricot)" transform="rotate(72)"/>
      <path d="M0 -1.5 C-5.2 -4.5 -6.8 -11.5 -2.8 -13.8 C-0.8 -14.8 0.8 -14.8 2.8 -13.8 C6.8 -11.5 5.2 -4.5 0 -1.5 Z" fill="url(#fo-br-apricot)" transform="rotate(144)"/>
      <path d="M0 -1.5 C-5.2 -4.5 -6.8 -11.5 -2.8 -13.8 C-0.8 -14.8 0.8 -14.8 2.8 -13.8 C6.8 -11.5 5.2 -4.5 0 -1.5 Z" fill="url(#fo-br-apricot)" transform="rotate(216)"/>
      <path d="M0 -1.5 C-5.2 -4.5 -6.8 -11.5 -2.8 -13.8 C-0.8 -14.8 0.8 -14.8 2.8 -13.8 C6.8 -11.5 5.2 -4.5 0 -1.5 Z" fill="url(#fo-br-apricot)" transform="rotate(288)"/>
    </g>
    <circle cx="0" cy="0" r="3" fill="#B82B1E" stroke="#221914" stroke-width="1"/>
  </g>

  <!-- Drifting golden apricot petals & spring sparkles -->
  <path d="M29 68 C33 65 38 66 39 69.5 C35.5 72 31 71 29 68 Z" fill="#E8B238" stroke="#221914" stroke-width="0.95"/>
  <path d="M58 65 C61.5 62.5 66 63.5 66.5 66.5 C63.5 68.5 59.5 67.8 58 65 Z" fill="#E8B238" stroke="#221914" stroke-width="0.9"/>
  <circle cx="62" cy="24" r="1.4" fill="#E8B238" stroke="#221914" stroke-width="0.55"/>
  <circle cx="34" cy="83" r="1.2" fill="#B82B1E" stroke="#221914" stroke-width="0.5"/>
</svg>`
};

const ICON_ATTRS = 'xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';

export const ICONS = {
  soundOn: `<svg ${ICON_ATTRS}><path d="M2.4 6.1h2.7L8.9 3v10L5.1 9.9H2.4a.7.7 0 0 1-.7-.7V6.8a.7.7 0 0 1 .7-.7Z"/><path d="M11.2 5.4a3.7 3.7 0 0 1 0 5.2"/><path d="M13.1 3.7a6.1 6.1 0 0 1 0 8.6"/></svg>`,
  soundOff: `<svg ${ICON_ATTRS}><path d="M2.4 6.1h2.7L8.9 3v10L5.1 9.9H2.4a.7.7 0 0 1-.7-.7V6.8a.7.7 0 0 1 .7-.7Z"/><path d="M11.2 6l3.4 4"/><path d="M14.6 6l-3.4 4"/></svg>`,
  letter: `<svg ${ICON_ATTRS}><rect x="1.8" y="3.2" width="12.4" height="9.6" rx="1.4"/><path d="M2.3 4.1 8 8.5l5.7-4.4"/><circle cx="8" cy="8.5" r="1.1"/></svg>`,
  gallery: `<svg ${ICON_ATTRS}><rect x="2" y="2.5" width="12" height="11" rx="1.5"/><path d="M2.4 11.3 5.5 8.2l2.3 2.2 2.5-2.7 3.3 3.6"/><circle cx="5.7" cy="5.7" r="1"/></svg>`,
  fortune: `<svg ${ICON_ATTRS}><path d="M4.1 6.6h7.8l-.8 7a.9.9 0 0 1-.9.9H5.8a.9.9 0 0 1-.9-.9l-.8-7Z"/><path d="M6.2 6.6 5.1 2.4"/><path d="M8 6.6V1.8"/><path d="M9.8 6.6l1.1-4.2"/><path d="M8 8.9 9.5 10.5 8 12.1 6.5 10.5Z"/></svg>`,
  download: `<svg ${ICON_ATTRS}><path d="M8 2.2v7.6"/><path d="M5.1 7.1 8 10l2.9-2.9"/><path d="M2.4 11.2v1.6a1 1 0 0 0 1 1h9.2a1 1 0 0 0 1-1v-1.6"/></svg>`,
  copy: `<svg ${ICON_ATTRS}><rect x="5.5" y="5.5" width="8.3" height="8.3" rx="1.3"/><path d="M10.5 5.5V3.5a1.3 1.3 0 0 0-1.3-1.3H3.5a1.3 1.3 0 0 0-1.3 1.3v5.7a1.3 1.3 0 0 0 1.3 1.3h2"/></svg>`,
  check: `<svg ${ICON_ATTRS}><path d="M3 8.4 6.3 11.8 13.2 4.5"/></svg>`,
  close: `<svg ${ICON_ATTRS}><path d="M3.8 3.8 12.2 12.2"/><path d="M12.2 3.8 3.8 12.2"/></svg>`,
  lantern: `<svg ${ICON_ATTRS}><path d="M8 1.5v1.6"/><path d="M5.6 3.1h4.8"/><path d="M5.8 11.9h4.4"/><ellipse cx="8" cy="7.5" rx="4.7" ry="4.3"/><path d="M6.4 3.4c-1.2 2.4-1.2 5.8 0 8.2"/><path d="M9.6 3.4c1.2 2.4 1.2 5.8 0 8.2"/><path d="M8 11.9v2.6"/></svg>`,
  firework: `<svg ${ICON_ATTRS}><path d="M8 1.8v2.7"/><path d="M8 11.5v2.7"/><path d="M1.8 8h2.7"/><path d="M11.5 8h2.7"/><path d="M3.6 3.6 5.5 5.5"/><path d="M10.5 10.5 12.4 12.4"/><path d="M12.4 3.6 10.5 5.5"/><path d="M5.5 10.5 3.6 12.4"/><circle cx="8" cy="8" r="1.1"/></svg>`,
  pause: `<svg ${ICON_ATTRS}><rect x="3.8" y="3" width="2.8" height="10" rx="0.8"/><rect x="9.4" y="3" width="2.8" height="10" rx="0.8"/></svg>`,
  play: `<svg ${ICON_ATTRS}><path d="M4.8 3.1 13.2 8l-8.4 4.9V3.1Z"/></svg>`,
  facebook: `<svg ${ICON_ATTRS}><path d="M12 1.6H9.5a3.3 3.3 0 0 0-3.3 3.3v1.7H4v2.8h2.2v5h3.2v-5h2.1l.5-2.8H9.4V5.1a.7.7 0 0 1 .7-.7H12V1.6Z"/></svg>`
};
