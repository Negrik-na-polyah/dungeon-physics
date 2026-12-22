/* Dungeon Physics — virtual labs catalog (design v2: four arched halls). */
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  var ORDER = ["friction", "electric-work", "density", "archimedes"];
  var LINKS = {
    friction: "lab-friction.html",
    "electric-work": "lab.html?id=electric-work",
    density: "lab.html?id=density",
    archimedes: "lab.html?id=archimedes"
  };
  var DESC = {
    friction: "Сила трения и вес бруска",
    "electric-work": "Работа тока за 5 минут",
    density: "Масса и объём цилиндра",
    archimedes: "Сила Архимеда в воде"
  };
  var ART = {
    friction: `<svg class="door__art" viewBox="0 0 300 340" role="img" aria-label="Брусок с грузами и динамометром на рейке">
  <defs>
    <linearGradient id="fr-frame" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3d2c20"/><stop offset=".55" stop-color="#2c2118"/><stop offset="1" stop-color="#1d1510"/>
    </linearGradient>
    <linearGradient id="fr-in" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2b1a10"/><stop offset=".65" stop-color="#1b110c"/><stop offset="1" stop-color="#100a07"/>
    </linearGradient>
    <radialGradient id="fr-lamp" cx="50%" cy="38%" r="62%">
      <stop offset="0" stop-color="#ffbe68" stop-opacity=".42"/><stop offset=".55" stop-color="#c8902f" stop-opacity=".14"/><stop offset="1" stop-color="#c8902f" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="fr-clip"><path d="M46 334 V176 C46 108 92 62 150 62 C208 62 254 108 254 176 V334 Z"/></clipPath>
    <linearGradient id="fr-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a36a33"/><stop offset="1" stop-color="#5c391d"/></linearGradient>
    <linearGradient id="fr-block" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b97b3f"/><stop offset="1" stop-color="#74461f"/></linearGradient>
    <linearGradient id="fr-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a6a58"/><stop offset=".45" stop-color="#d0bfa3"/><stop offset="1" stop-color="#6c5a48"/></linearGradient>
    <linearGradient id="fr-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efc270"/><stop offset=".5" stop-color="#c18a30"/><stop offset="1" stop-color="#6e4a1d"/></linearGradient>
    <linearGradient id="fr-paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1e3c4"/><stop offset="1" stop-color="#c8ab7a"/></linearGradient>
  </defs>
  <ellipse cx="150" cy="337" rx="130" ry="7" fill="#070403" opacity=".6"/>
  <path d="M18 338 V172 C18 86 74 22 150 22 C226 22 282 86 282 172 V338 Z" fill="url(#fr-frame)" stroke="#0b0705" stroke-width="5" stroke-linejoin="round"/>
  <g clip-path="url(#fr-clip)">
    <rect x="34" y="46" width="232" height="296" fill="url(#fr-in)"/>
    <ellipse cx="150" cy="112" rx="130" ry="110" fill="url(#fr-lamp)"/>
    <g>
      <path d="M150 62 V84" stroke="#5c4329" stroke-width="2.4" fill="none"/>
      <path d="M136 96 L150 86 L164 96 Z" fill="#3f2b1b" stroke="#0c0705" stroke-width="2.2"/>
      <path d="M132 96 H168 L162 105 H138 Z" fill="#5a4026" stroke="#0c0705" stroke-width="2.2"/>
      <rect x="140" y="105" width="20" height="17" rx="2" fill="#f4c34c" stroke="#0c0705" stroke-width="2.2"/>
      <path d="M148 105 V122 M152 105 V122" stroke="#7c5a25" stroke-width="1.5" fill="none"/>
      <path d="M150 78 C156 86 156 96 150 103 C144 96 144 86 150 78 Z" fill="#fff1b4" opacity=".9"/>
    </g>

      <!-- рабочий стол-полка -->
      <path d="M36 286 H264 V302 H36 Z" fill="#3b2516" stroke="#0d0805" stroke-width="3.5"/>
      <path d="M40 289 H260" stroke="#a47a4f" stroke-width="1.6" opacity=".5"/>
      <!-- рейка -->
      <path d="M54 249 H246 Q249 249 249 253 V259 Q249 262 246 262 H54 Q51 262 51 259 V253 Q51 249 54 249 Z" fill="url(#fr-wood)" stroke="#150d08" stroke-width="3.6"/>
      <path d="M58 252 H242" stroke="#e4b981" stroke-width="1.5" opacity=".5"/>
      <g stroke="#1a100a" stroke-width="2" opacity=".85">
        <path d="M68 263 v6"/><path d="M82 263 v4"/><path d="M96 263 v4"/><path d="M110 263 v4"/><path d="M124 263 v4"/><path d="M138 263 v4"/><path d="M152 263 v4"/><path d="M166 263 v4"/><path d="M180 263 v4"/><path d="M194 263 v4"/><path d="M208 263 v6"/><path d="M222 263 v4"/><path d="M236 263 v4"/>
      </g>
      <path d="M66 268 v18 M232 268 v16" stroke="#2a1a10" stroke-width="5" stroke-linecap="round"/>
      <!-- брусок -->
      <rect x="76" y="216" width="52" height="37" rx="5" fill="url(#fr-block)" stroke="#150d07" stroke-width="3.8"/>
      <path d="M80 233 Q102 229 124 233 M86 240 Q102 237 118 240" fill="none" stroke="#3e2514" stroke-width="1.5" opacity=".55"/>
      <path d="M86 222 q16 3 32 0" fill="none" stroke="#f2ce96" stroke-width="1.4" opacity=".35"/>
      <!-- гири на бруске -->
      <g>
        <rect x="84" y="197" width="17" height="20" rx="3" fill="url(#fr-steel)" stroke="#120b07" stroke-width="2.8"/>
        <path d="M88 202 v11" stroke="#f4e6c8" stroke-width="1.5" opacity=".35"/>
        <rect x="102" y="197" width="17" height="20" rx="3" fill="url(#fr-steel)" stroke="#120b07" stroke-width="2.8"/>
        <path d="M106 202 v11" stroke="#f4e6c8" stroke-width="1.5" opacity=".35"/>
        <path d="M90 197 q3 -5 6 0 M108 197 q3 -5 6 0" fill="none" stroke="#c8902f" stroke-width="2.3"/>
      </g>
      <!-- нить к динамометру -->
      <path d="M128 234 C136 231 142 232 149 233" fill="none" stroke="#e9d2a8" stroke-width="2.2"/>
      <path d="M128 234 C136 231 142 232 149 233" fill="none" stroke="#1a100a" stroke-width="1" opacity=".5"/>
      <!-- динамометр -->
      <g transform="translate(148 0)">
        <path d="M2 233 C4 223 12 216 25 216 H72 Q84 216 88 226 V242 Q84 250 72 250 H24 Q10 250 4 242 Z" fill="url(#fr-brass)" stroke="#150d08" stroke-width="3.8"/>
        <rect x="17" y="221" width="57" height="24" rx="4" fill="url(#fr-paper)" stroke="#5a3c21" stroke-width="2"/>
        <g stroke="#3a2414" stroke-width="1.4" opacity=".85">
          <path d="M27 223 v5"/><path d="M36 223 v4"/><path d="M45 223 v4"/><path d="M54 223 v4"/><path d="M63 223 v5"/>
          <path d="M26 244 v-3"/><path d="M36 244 v-3"/><path d="M46 244 v-3"/><path d="M56 244 v-3"/><path d="M66 244 v-3"/>
        </g>
        <path d="M45 242 L40 228" stroke="#a52d1a" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="45" cy="242" r="3" fill="#3a2414"/>
        <circle cx="9" cy="233" r="4" fill="#e9c27a" stroke="#150d08" stroke-width="2"/>
        <path d="M-7 233 q6 -6 13 0 q-6 6 -13 0Z" fill="none" stroke="#c8902f" stroke-width="3"/>
        <path d="M94 233 q10 -8 15 0 q-5 8 -15 0Z" fill="none" stroke="#150d08" stroke-width="3"/>
        <path d="M88 233 h8" stroke="#150d08" stroke-width="3"/>
        <text x="72" y="238" font-family="'IBM Plex Mono',Consolas,monospace" font-size="9" fill="#3a2414">Н</text>
      </g>
      <ellipse cx="160" cy="273" rx="108" ry="7" fill="#050302" opacity=".5"/>
      <path d="M60 288 q24 -3 48 0 M186 291 q30 -4 52 0" fill="none" stroke="#a36e3e" stroke-width="1.5" opacity=".3"/>

  </g>
  <path d="M46 334 V176 C46 108 92 62 150 62 C208 62 254 108 254 176 V334" fill="none" stroke="#0b0604" stroke-width="7"/>
  <path d="M50 330 V176 C50 111 94 67 150 67 C206 67 250 111 250 176 V330" fill="none" stroke="#9a744a" stroke-width="2" opacity=".5"/>
  <g fill="none" stroke="#0b0705" stroke-width="3" stroke-linecap="round" opacity=".9">
    <path d="M24 302 l24 -3"/><path d="M274 260 l-22 2"/><path d="M28 230 l23 -2"/><path d="M274 196 l-22 1"/>
    <path d="M76 66 l11 16"/><path d="M224 67 l-11 16"/><path d="M151 22 l1 24"/><path d="M108 34 l7 16"/><path d="M192 34 l-7 16"/>
    <path d="M68 118 l16 10"/><path d="M233 118 l-16 10"/>
  </g>
  <g fill="none" stroke="#b08556" stroke-width="1.4" opacity=".25" stroke-linecap="round">
    <path d="M32 268 l13 -12"/><path d="M266 148 l-9 15"/><path d="M118 31 l10 7"/><path d="M180 31 l-8 8"/>
  </g>
</svg>`,
    "electric-work": `<svg class="door__art" viewBox="0 0 300 340" role="img" aria-label="Электрическая цепь: источник, ключ, амперметр и резистор">
  <defs>
    <linearGradient id="el-frame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d2c20"/><stop offset=".55" stop-color="#2c2118"/><stop offset="1" stop-color="#1d1510"/></linearGradient>
    <linearGradient id="el-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1a10"/><stop offset=".65" stop-color="#1b110c"/><stop offset="1" stop-color="#100a07"/></linearGradient>
    <radialGradient id="el-lamp" cx="50%" cy="38%" r="62%"><stop offset="0" stop-color="#ffbe68" stop-opacity=".42"/><stop offset=".55" stop-color="#c8902f" stop-opacity=".14"/><stop offset="1" stop-color="#c8902f" stop-opacity="0"/></radialGradient>
    <clipPath id="el-clip"><path d="M46 334 V176 C46 108 92 62 150 62 C208 62 254 108 254 176 V334 Z"/></clipPath>
    <linearGradient id="el-board" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#51341e"/><stop offset="1" stop-color="#2a190e"/></linearGradient>
    <linearGradient id="el-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#edc170"/><stop offset=".5" stop-color="#bf8730"/><stop offset="1" stop-color="#6d481c"/></linearGradient>
    <linearGradient id="el-cream" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4e8cc"/><stop offset="1" stop-color="#cbb080"/></linearGradient>
    <linearGradient id="el-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86562c"/><stop offset="1" stop-color="#4e2f18"/></linearGradient>
  </defs>
  <ellipse cx="150" cy="337" rx="130" ry="7" fill="#070403" opacity=".6"/>
  <path d="M18 338 V172 C18 86 74 22 150 22 C226 22 282 86 282 172 V338 Z" fill="url(#el-frame)" stroke="#0b0705" stroke-width="5" stroke-linejoin="round"/>
  <g clip-path="url(#el-clip)">
    <rect x="34" y="46" width="232" height="296" fill="url(#el-in)"/>
    <ellipse cx="150" cy="112" rx="130" ry="110" fill="url(#el-lamp)"/>

      <!-- доска -->
      <rect x="54" y="150" width="192" height="150" rx="9" fill="url(#el-board)" stroke="#0c0705" stroke-width="4"/>
      <path d="M64 158 H236" stroke="#c6965e" stroke-width="1.5" opacity=".35"/>
      <path d="M90 207 q30 4 50 0 M150 235 q35 -5 62 2 M75 280 q40 -5 74 0" fill="none" stroke="#1a0e08" stroke-width="1.5" opacity=".45"/>
      <g fill="#c8902f" stroke="#1b0f08" stroke-width="1.5"><circle cx="63" cy="159" r="2.6"/><circle cx="237" cy="159" r="2.6"/><circle cx="63" cy="291" r="2.6"/><circle cx="237" cy="291" r="2.6"/></g>
      <!-- провода -->
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <g stroke="#140c07" stroke-width="8">
          <path d="M80 230 C84 202 104 190 124 190"/>
          <path d="M154 190 C168 196 182 212 190 228"/>
          <path d="M236 228 C240 252 224 272 190 274"/>
          <path d="M126 274 C102 274 90 256 106 230"/>
        </g>
        <g stroke="#be7c34" stroke-width="4.4">
          <path d="M80 230 C84 202 104 190 124 190"/>
          <path d="M154 190 C168 196 182 212 190 228"/>
          <path d="M236 228 C240 252 224 272 190 274"/>
          <path d="M126 274 C102 274 90 256 106 230"/>
        </g>
        <g class="door-flow" stroke="#ffe08a" stroke-width="2.6" stroke-dasharray="7 10">
          <path d="M80 230 C84 202 104 190 124 190"/>
          <path d="M154 190 C168 196 182 212 190 228"/>
          <path d="M236 228 C240 252 224 272 190 274"/>
          <path d="M126 274 C102 274 90 256 106 230"/>
        </g>
      </g>
      <!-- источник -->
      <g>
        <ellipse cx="92" cy="285" rx="32" ry="5" fill="#050302" opacity=".5"/>
        <path d="M70 232 Q92 228 112 232 Q118 234 118 244 V272 Q117 282 106 282 H76 Q64 281 64 270 V244 Q65 235 70 232 Z" fill="url(#el-wood)" stroke="#140c07" stroke-width="3.8"/>
        <rect x="72" y="240" width="17" height="34" rx="4" fill="url(#el-cream)" stroke="#1a0f08" stroke-width="2.6"/>
        <rect x="92" y="240" width="17" height="34" rx="4" fill="url(#el-cream)" stroke="#1a0f08" stroke-width="2.6"/>
        <rect x="75" y="235" width="11" height="7" rx="2" fill="url(#el-brass)" stroke="#1a0f08" stroke-width="1.8"/>
        <rect x="95" y="235" width="11" height="7" rx="2" fill="url(#el-brass)" stroke="#1a0f08" stroke-width="1.8"/>
        <text x="75" y="260" font-family="'IBM Plex Mono',Consolas,monospace" font-size="13" fill="#4a2c16">+</text>
        <text x="98" y="260" font-family="'IBM Plex Mono',Consolas,monospace" font-size="13" fill="#4a2c16">−</text>
        <circle cx="80" cy="230" r="4.5" fill="url(#el-brass)" stroke="#140c07" stroke-width="2"/>
        <circle cx="106" cy="230" r="4.5" fill="url(#el-brass)" stroke="#140c07" stroke-width="2"/>
      </g>
      <!-- ключ -->
      <g>
        <rect x="118" y="190" width="42" height="12" rx="3" fill="url(#el-wood)" stroke="#140c07" stroke-width="3"/>
        <rect x="122" y="179" width="8" height="15" rx="2" fill="url(#el-brass)" stroke="#140c07" stroke-width="2"/>
        <rect x="148" y="179" width="8" height="15" rx="2" fill="url(#el-brass)" stroke="#140c07" stroke-width="2"/>
        <path d="M126 186 L150 184" stroke="#140c07" stroke-width="7" stroke-linecap="round"/>
        <path d="M126 186 L150 184" stroke="url(#el-brass)" stroke-width="4" stroke-linecap="round"/>
        <circle cx="152" cy="182" r="5" fill="#a32a1e" stroke="#140c07" stroke-width="2"/>
      </g>
      <!-- амперметр -->
      <g>
        <ellipse cx="210" cy="266" rx="34" ry="5" fill="#050302" opacity=".5"/>
        <path d="M186 207 Q212 203 236 207 Q240 209 240 218 V254 Q240 262 232 263 H188 Q181 262 181 254 V217 Q181 209 186 207 Z" fill="url(#el-wood)" stroke="#140c07" stroke-width="3.8"/>
        <rect x="190" y="214" width="41" height="38" rx="5" fill="url(#el-cream)" stroke="#4c311b" stroke-width="2"/>
        <path d="M197 238 A15 15 0 0 1 224 238" fill="none" stroke="#3a2514" stroke-width="2"/>
        <g stroke="#3a2514" stroke-width="1.2"><path d="M200 237 l2 -4"/><path d="M207 231 l1 -4"/><path d="M217 231 l-1 -4"/><path d="M224 237 l-2 -4"/></g>
        <path d="M210 242 L203 227" stroke="#a32a1e" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="210" cy="242" r="2.8" fill="#2d1b0e"/>
        <text x="223" y="224" font-family="'Old Standard TT',Georgia,serif" font-weight="700" font-size="13" fill="#3a2514">A</text>
        <rect x="191" y="254" width="39" height="12" rx="2" fill="#1b110a"/>
        <text x="210.5" y="263" text-anchor="middle" font-family="'IBM Plex Mono',Consolas,monospace" font-size="8.5" fill="#f5c518">0,30 А</text>
      </g>
      <!-- резистор R1 -->
      <g>
        <path d="M126 274 H135 M181 274 H190" stroke="#140c07" stroke-width="5" stroke-linecap="round"/>
        <rect x="135" y="267" width="46" height="15" rx="7" fill="url(#el-cream)" stroke="#140c07" stroke-width="3"/>
        <rect x="144" y="267" width="5" height="15" fill="#7a4a1e"/><rect x="153" y="267" width="5" height="15" fill="#1b1a20"/><rect x="162" y="267" width="5" height="15" fill="#a3371f"/>
        <circle cx="126" cy="274" r="4" fill="url(#el-brass)" stroke="#140c07" stroke-width="1.8"/>
        <circle cx="190" cy="274" r="4" fill="url(#el-brass)" stroke="#140c07" stroke-width="1.8"/>
      </g>

  </g>
  <path d="M46 334 V176 C46 108 92 62 150 62 C208 62 254 108 254 176 V334" fill="none" stroke="#0b0604" stroke-width="7"/>
  <path d="M50 330 V176 C50 111 94 67 150 67 C206 67 250 111 250 176 V330" fill="none" stroke="#9a744a" stroke-width="2" opacity=".5"/>
  <g fill="none" stroke="#0b0705" stroke-width="3" stroke-linecap="round" opacity=".9">
    <path d="M24 302 l24 -3"/><path d="M274 260 l-22 2"/><path d="M28 230 l23 -2"/><path d="M274 196 l-22 1"/>
    <path d="M76 66 l11 16"/><path d="M224 67 l-11 16"/><path d="M151 22 l1 24"/><path d="M108 34 l7 16"/><path d="M192 34 l-7 16"/>
    <path d="M68 118 l16 10"/><path d="M233 118 l-16 10"/>
  </g>
  <g fill="none" stroke="#b08556" stroke-width="1.4" opacity=".25" stroke-linecap="round">
    <path d="M32 268 l13 -12"/><path d="M266 148 l-9 15"/><path d="M118 31 l10 7"/><path d="M180 31 l-8 8"/>
  </g>
</svg>`,
    density: `<svg class="door__art" viewBox="0 0 300 340" role="img" aria-label="Весы с цилиндром и мензурка с водой">
  <defs>
    <linearGradient id="de-frame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d2c20"/><stop offset=".55" stop-color="#2c2118"/><stop offset="1" stop-color="#1d1510"/></linearGradient>
    <linearGradient id="de-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1a10"/><stop offset=".65" stop-color="#1b110c"/><stop offset="1" stop-color="#100a07"/></linearGradient>
    <radialGradient id="de-lamp" cx="50%" cy="38%" r="62%"><stop offset="0" stop-color="#ffbe68" stop-opacity=".42"/><stop offset=".55" stop-color="#c8902f" stop-opacity=".14"/><stop offset="1" stop-color="#c8902f" stop-opacity="0"/></radialGradient>
    <clipPath id="de-clip"><path d="M46 334 V176 C46 108 92 62 150 62 C208 62 254 108 254 176 V334 Z"/></clipPath>
    <linearGradient id="de-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#edc170"/><stop offset=".5" stop-color="#bf8730"/><stop offset="1" stop-color="#6d481c"/></linearGradient>
    <linearGradient id="de-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6d6254"/><stop offset=".45" stop-color="#c9bda8"/><stop offset="1" stop-color="#665a4c"/></linearGradient>
    <linearGradient id="de-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#78917d" stop-opacity=".58"/><stop offset="1" stop-color="#4c6254" stop-opacity=".62"/></linearGradient>
    <linearGradient id="de-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#dfe5da" stop-opacity=".16"/><stop offset=".5" stop-color="#dfe5da" stop-opacity=".04"/><stop offset="1" stop-color="#dfe5da" stop-opacity=".14"/></linearGradient>
  </defs>
  <ellipse cx="150" cy="337" rx="130" ry="7" fill="#070403" opacity=".6"/>
  <path d="M18 338 V172 C18 86 74 22 150 22 C226 22 282 86 282 172 V338 Z" fill="url(#de-frame)" stroke="#0b0705" stroke-width="5" stroke-linejoin="round"/>
  <g clip-path="url(#de-clip)">
    <rect x="34" y="46" width="232" height="296" fill="url(#de-in)"/>
    <ellipse cx="150" cy="112" rx="130" ry="110" fill="url(#de-lamp)"/>
    <g>
      <path d="M150 62 V84" stroke="#5c4329" stroke-width="2.4" fill="none"/>
      <path d="M136 96 L150 86 L164 96 Z" fill="#3f2b1b" stroke="#0c0705" stroke-width="2.2"/>
      <path d="M132 96 H168 L162 105 H138 Z" fill="#5a4026" stroke="#0c0705" stroke-width="2.2"/>
      <rect x="140" y="105" width="20" height="17" rx="2" fill="#f4c34c" stroke="#0c0705" stroke-width="2.2"/>
      <path d="M148 105 V122 M152 105 V122" stroke="#7c5a25" stroke-width="1.5" fill="none"/>
      <path d="M150 78 C156 86 156 96 150 103 C144 96 144 86 150 78 Z" fill="#fff1b4" opacity=".9"/>
    </g>

      <!-- стол -->
      <path d="M36 300 H264 V316 H36 Z" fill="#362214" stroke="#0d0805" stroke-width="3.5"/>
      <path d="M40 303 H260" stroke="#9a7044" stroke-width="1.5" opacity=".45"/>
      <!-- весы -->
      <g>
        <ellipse cx="98" cy="300" rx="44" ry="6" fill="#050302" opacity=".5"/>
        <path d="M62 294 Q98 288 134 294 L136 302 Q98 307 60 302 Z" fill="url(#de-brass)" stroke="#140c07" stroke-width="3.4"/>
        <path d="M95 184 H101 V294 H95 Z" fill="url(#de-brass)" stroke="#140c07" stroke-width="3"/>
        <path d="M86 184 Q98 176 110 184 L106 192 H90 Z" fill="url(#de-brass)" stroke="#140c07" stroke-width="2.6"/>
        <path d="M55 186 Q98 179 141 186" fill="none" stroke="#140c07" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M55 186 Q98 179 141 186" fill="none" stroke="url(#de-brass)" stroke-width="3.6" stroke-linecap="round"/>
        <circle cx="98" cy="184" r="5" fill="url(#de-brass)" stroke="#140c07" stroke-width="2"/>
        <path d="M98 190 L94 205 H102 Z" fill="#a32a1e" stroke="#140c07" stroke-width="1.4"/>
        <!-- чаши -->
        <g fill="none" stroke="#2a1b10" stroke-width="1.5">
          <path d="M56 186 L70 224 M58 186 L74 224"/><path d="M140 186 L124 224 M138 186 L120 224"/>
        </g>
        <path d="M60 224 Q74 238 90 224 Z" fill="url(#de-brass)" stroke="#140c07" stroke-width="2.8"/>
        <path d="M108 224 Q124 238 140 224 Z" fill="url(#de-brass)" stroke="#140c07" stroke-width="2.8"/>
        <!-- цилиндр на левой чаше -->
        <rect x="62" y="198" width="22" height="26" rx="3" fill="url(#de-metal)" stroke="#140c07" stroke-width="2.8"/>
        <path d="M66 204 V218 M80 204 V218" stroke="#f1e5d0" stroke-width="1.4" opacity=".3"/>
        <ellipse cx="73" cy="198" rx="11" ry="3.4" fill="#d8c9af" stroke="#140c07" stroke-width="2.2"/>
        <!-- гирьки на правой -->
        <rect x="116" y="214" width="13" height="11" rx="2.4" fill="url(#de-metal)" stroke="#140c07" stroke-width="2.2"/>
        <rect x="127" y="209" width="10" height="9" rx="2" fill="url(#de-metal)" stroke="#140c07" stroke-width="2"/>
      </g>
      <!-- мензурка -->
      <g>
        <ellipse cx="204" cy="299" rx="34" ry="5" fill="#050302" opacity=".45"/>
        <path d="M176 178 L176 282 Q176 298 204 298 Q232 298 232 282 V178" fill="url(#de-glass)" stroke="#d4c19b" stroke-width="2.6" opacity=".9"/>
        <ellipse cx="204" cy="178" rx="28" ry="7" fill="none" stroke="#d4c19b" stroke-width="2.6"/>
        <!-- вода -->
        <path d="M178 222 Q204 228 230 222 V282 Q230 295 204 295 Q178 295 178 282 Z" fill="url(#de-water)"/>
        <ellipse cx="204" cy="222" rx="26" ry="5" fill="#90a893" opacity=".55" stroke="#d4c19b" stroke-width="1.4"/>
        <!-- деления -->
        <g stroke="#e3d4b5" stroke-width="1.4" opacity=".65">
          <path d="M177 202 h8"/><path d="M177 230 h12"/><path d="M177 246 h8"/><path d="M177 262 h12"/><path d="M177 278 h8"/>
        </g>
        <!-- цилиндр внутри -->
        <rect x="194" y="190" width="24" height="88" rx="3.5" fill="url(#de-metal)" stroke="#140c07" stroke-width="3"/>
        <path d="M199 198 V270" stroke="#f5ead8" stroke-width="1.6" opacity=".38"/>
        <ellipse cx="206" cy="190" rx="12" ry="3.8" fill="#e2d4ba" stroke="#140c07" stroke-width="2.4"/>
        <path d="M188 242 H224" stroke="#fff" stroke-width="1" opacity=".2"/>
        <!-- блик стекла -->
        <path d="M184 190 V276" stroke="#fff5dd" stroke-width="2.4" opacity=".23" stroke-linecap="round"/>
      </g>

  </g>
  <path d="M46 334 V176 C46 108 92 62 150 62 C208 62 254 108 254 176 V334" fill="none" stroke="#0b0604" stroke-width="7"/>
  <path d="M50 330 V176 C50 111 94 67 150 67 C206 67 250 111 250 176 V330" fill="none" stroke="#9a744a" stroke-width="2" opacity=".5"/>
  <g fill="none" stroke="#0b0705" stroke-width="3" stroke-linecap="round" opacity=".9">
    <path d="M24 302 l24 -3"/><path d="M274 260 l-22 2"/><path d="M28 230 l23 -2"/><path d="M274 196 l-22 1"/>
    <path d="M76 66 l11 16"/><path d="M224 67 l-11 16"/><path d="M151 22 l1 24"/><path d="M108 34 l7 16"/><path d="M192 34 l-7 16"/>
    <path d="M68 118 l16 10"/><path d="M233 118 l-16 10"/>
  </g>
  <g fill="none" stroke="#b08556" stroke-width="1.4" opacity=".25" stroke-linecap="round">
    <path d="M32 268 l13 -12"/><path d="M266 148 l-9 15"/><path d="M118 31 l10 7"/><path d="M180 31 l-8 8"/>
  </g>
</svg>`,
    archimedes: `<svg class="door__art" viewBox="0 0 300 340" role="img" aria-label="Сосуд с водой, цилиндр на динамометре и стрелка вверх">
  <defs>
    <linearGradient id="ar-frame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d2c20"/><stop offset=".55" stop-color="#2c2118"/><stop offset="1" stop-color="#1d1510"/></linearGradient>
    <linearGradient id="ar-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1a10"/><stop offset=".65" stop-color="#1b110c"/><stop offset="1" stop-color="#100a07"/></linearGradient>
    <radialGradient id="ar-lamp" cx="50%" cy="38%" r="62%"><stop offset="0" stop-color="#ffbe68" stop-opacity=".42"/><stop offset=".55" stop-color="#c8902f" stop-opacity=".14"/><stop offset="1" stop-color="#c8902f" stop-opacity="0"/></radialGradient>
    <clipPath id="ar-clip"><path d="M46 334 V176 C46 108 92 62 150 62 C208 62 254 108 254 176 V334 Z"/></clipPath>
    <linearGradient id="ar-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#edc170"/><stop offset=".5" stop-color="#bf8730"/><stop offset="1" stop-color="#6d481c"/></linearGradient>
    <linearGradient id="ar-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#665b4d"/><stop offset=".45" stop-color="#cfc0a7"/><stop offset="1" stop-color="#665a4c"/></linearGradient>
    <linearGradient id="ar-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#78917d" stop-opacity=".6"/><stop offset="1" stop-color="#465a4c" stop-opacity=".7"/></linearGradient>
    <linearGradient id="ar-cream" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4e8cc"/><stop offset="1" stop-color="#cbb080"/></linearGradient>
    <linearGradient id="ar-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#dfe5da" stop-opacity=".16"/><stop offset=".5" stop-color="#dfe5da" stop-opacity=".04"/><stop offset="1" stop-color="#dfe5da" stop-opacity=".14"/></linearGradient>
  </defs>
  <ellipse cx="150" cy="337" rx="130" ry="7" fill="#070403" opacity=".6"/>
  <path d="M18 338 V172 C18 86 74 22 150 22 C226 22 282 86 282 172 V338 Z" fill="url(#ar-frame)" stroke="#0b0705" stroke-width="5" stroke-linejoin="round"/>
  <g clip-path="url(#ar-clip)">
    <rect x="34" y="46" width="232" height="296" fill="url(#ar-in)"/>
    <ellipse cx="150" cy="112" rx="130" ry="110" fill="url(#ar-lamp)"/>

      <!-- стол -->
      <path d="M36 320 H264 V334 H36 Z" fill="#362214" stroke="#0d0805" stroke-width="3.5"/>
      <path d="M40 322 H260" stroke="#9a7044" stroke-width="1.5" opacity=".45"/>
      <!-- штатив -->
      <g>
        <ellipse cx="100" cy="320" rx="32" ry="5" fill="#050302" opacity=".5"/>
        <path d="M66 315 Q100 309 136 315 L138 323 Q100 328 64 323 Z" fill="url(#ar-brass)" stroke="#140c07" stroke-width="3.2"/>
        <path d="M92 120 H100 V316 H92 Z" fill="url(#ar-brass)" stroke="#140c07" stroke-width="3"/>
        <path d="M98 125 Q132 123 178 127 L178 137 Q132 133 99 135 Z" fill="url(#ar-brass)" stroke="#140c07" stroke-width="3"/>
        <path d="M100 146 Q116 130 122 136" fill="none" stroke="#140c07" stroke-width="4" stroke-linecap="round"/>
        <circle cx="96" cy="121" r="5.5" fill="url(#ar-brass)" stroke="#140c07" stroke-width="2"/>
      </g>
      <!-- сосуд -->
      <g>
        <ellipse cx="190" cy="319" rx="46" ry="5" fill="#050302" opacity=".45"/>
        <path d="M138 206 L138 300 Q138 318 190 318 Q242 318 242 300 V206" fill="url(#ar-glass)" stroke="#d4c19b" stroke-width="2.6"/>
        <ellipse cx="190" cy="206" rx="52" ry="7.5" fill="none" stroke="#d4c19b" stroke-width="2.6"/>
        <path d="M140 246 Q190 252 240 246 V300 Q240 313 190 313 Q140 313 140 300 Z" fill="url(#ar-water)"/>
        <ellipse cx="190" cy="246" rx="50" ry="6.5" fill="#90a893" opacity=".5" stroke="#d4c19b" stroke-width="1.4"/>
        <g stroke="#e3d4b5" stroke-width="1.4" opacity=".6">
          <path d="M139 270 h10"/><path d="M139 286 h15"/><path d="M139 300 h10"/>
        </g>
        <path d="M148 220 V292" stroke="#fff5dd" stroke-width="2.4" opacity=".22" stroke-linecap="round"/>
      </g>
      <!-- цилиндр на нити -->
      <g>
        <path d="M174 127 V142" stroke="#140c07" stroke-width="4"/>
        <path d="M168 142 H180 L184 150 H164 Z" fill="url(#ar-brass)" stroke="#140c07" stroke-width="2.2"/>
        <rect x="160" y="150" width="48" height="65" rx="9" fill="url(#ar-brass)" stroke="#140c07" stroke-width="3.4"/>
        <rect x="166" y="157" width="36" height="48" rx="6" fill="url(#ar-cream)" stroke="#4c311b" stroke-width="2"/>
        <path d="M172 201 A16 16 0 0 1 198 201" fill="none" stroke="#3a2514" stroke-width="2"/>
        <g stroke="#3a2514" stroke-width="1.2"><path d="M173 201 l2 -4"/><path d="M180 195 l1 -4"/><path d="M190 195 l-1 -4"/><path d="M197 201 l-2 -4"/></g>
        <path d="M185 205 L192 192" stroke="#a32a1e" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="185" cy="205" r="2.6" fill="#2d1b0e"/>
        <path d="M174 214 V224" stroke="#140c07" stroke-width="3.4"/>
        <path d="M166 224 Q174 232 182 224" fill="none" stroke="#140c07" stroke-width="3.4"/>
      </g>
      <!-- цилиндр в воде -->
      <g>
        <path d="M173 224 V244" stroke="#e0c493" stroke-width="2"/>
        <rect x="158" y="244" width="34" height="62" rx="4" fill="url(#ar-metal)" stroke="#140c07" stroke-width="3.2"/>
        <path d="M164 252 V296" stroke="#f5ead8" stroke-width="1.6" opacity=".4"/>
        <ellipse cx="175" cy="244" rx="17" ry="5" fill="#d9cbb2" stroke="#140c07" stroke-width="2.4"/>
        <!-- стрелка вверх (выталкивающая) -->
        <g stroke="#f5c518" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".9">
          <path d="M124 286 V262"/><path d="M118 270 L124 262 L130 270"/>
        </g>
      </g>

  </g>
  <path d="M46 334 V176 C46 108 92 62 150 62 C208 62 254 108 254 176 V334" fill="none" stroke="#0b0604" stroke-width="7"/>
  <path d="M50 330 V176 C50 111 94 67 150 67 C206 67 250 111 250 176 V330" fill="none" stroke="#9a744a" stroke-width="2" opacity=".5"/>
  <g fill="none" stroke="#0b0705" stroke-width="3" stroke-linecap="round" opacity=".9">
    <path d="M24 302 l24 -3"/><path d="M274 260 l-22 2"/><path d="M28 230 l23 -2"/><path d="M274 196 l-22 1"/>
    <path d="M76 66 l11 16"/><path d="M224 67 l-11 16"/><path d="M151 22 l1 24"/><path d="M108 34 l7 16"/><path d="M192 34 l-7 16"/>
    <path d="M68 118 l16 10"/><path d="M233 118 l-16 10"/>
  </g>
  <g fill="none" stroke="#b08556" stroke-width="1.4" opacity=".25" stroke-linecap="round">
    <path d="M32 268 l13 -12"/><path d="M266 148 l-9 15"/><path d="M118 31 l10 7"/><path d="M180 31 l-8 8"/>
  </g>
</svg>`
  };

  function render(labs) {
    var byId = {};
    (labs || []).forEach(function (lab) { byId[lab.id] = lab; });
    var cards = $("cards");
    if (!cards) return;
    cards.innerHTML = ORDER.map(function (id) {
      var lab = byId[id];
      if (!lab) return "";
      return (
        '<a class="door" href="' + LINKS[id] + '" aria-label="Открыть опыт: ' + esc(lab.title) + '">' +
          ART[id] +
          '<span class="door__title">' + esc(lab.title) + '</span>' +
          '<span class="door__desc">' + DESC[id] + '</span>' +
        '</a>'
      );
    }).join("");
  }

  fetch("data/labs.json", { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (data) { render(data.labs || []); })
    .catch(function () {
      var cards = $("cards");
      if (cards) cards.innerHTML = '<div class="empty"><h3>Не удалось загрузить каталог</h3><p>Обновите страницу — данные опытов подгрузятся.</p></div>';
    });
})();
