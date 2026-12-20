/*
  home.js — everything that moves on the homepage: the bead thread, the
  "create something!" panel, embossing, and the community garden.
  every other page uses it too, for the string and "create something!".

  The crafts list defines the art categories hidden in the loose beads.
  and in state.garden: starter flowers (empty for now).
*/
class Component extends DCLogic {
  circlePath(x, y, r) { return 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0'; }
  r1(v) { return Math.round(v * 10) / 10; }
  // ---- glass seed beads. small beads are nearly round and a little uneven, like real czech beads ----
  ell(x, y, a, b, deg) {
    const f = (v) => +v.toFixed(2);
    const rad = (deg * Math.PI) / 180, ax = Math.cos(rad) * a, ay = Math.sin(rad) * a;
    return 'M' + f(x - ax) + ' ' + f(y - ay) + 'A' + f(a) + ' ' + f(b) + ' ' + f(deg) + ' 1 0 ' + f(x + ax) + ' ' + f(y + ay) + 'A' + f(a) + ' ' + f(b) + ' ' + f(deg) + ' 1 0 ' + f(x - ax) + ' ' + f(y - ay) + 'Z';
  }
  // every bead is the same perfect circle
  beadPath(x, y, r) { return this.ell(x, y, r, r, 0); }
  // the light on the glass, worked out from a path of beads: shadow, darker rim, glow where light passes through, bright highlight.
  // rot: if the beads sit inside a rotated group, so the light still comes from the top left.
  gloss(d, rot = 0) {
    const key = rot + '|' + d;
    this.glossCache = this.glossCache || new Map();
    if (this.glossCache.has(key)) return this.glossCache.get(key);
    const rad = (-rot * Math.PI) / 180, c = Math.cos(rad), s = Math.sin(rad);
    const out = { sh: '', r1: '', r2: '', gw: '', hi: '', ho: '' };
    for (const m of (d || '').matchAll(/M(-?[\d.]+) (-?[\d.]+)A([\d.]+) ([\d.]+) (-?[\d.]+) 1 0 (-?[\d.]+) (-?[\d.]+)/g)) {
      const x = (+m[1] + +m[6]) / 2, y = (+m[2] + +m[7]) / 2, a = +m[3], b = +m[4], deg = +m[5], k = Math.min(a, b);
      const at = (dx, dy) => [x + (dx * c - dy * s) * k, y + (dx * s + dy * c) * k];
      const body = this.ell(x, y, a, b, deg);
      let p = at(0.12, 0.18); out.sh += this.ell(p[0], p[1], a * 1.03, b * 1.03, deg);
      p = at(-0.08, -0.11); out.r1 += body + this.ell(p[0], p[1], a * 0.84, b * 0.84, deg);
      p = at(-0.16, -0.22); out.r2 += body + this.ell(p[0], p[1], a * 0.6, b * 0.6, deg);
      // the highlight is a streak along the bead's long side, curving light the way a glass doughnut does
      const round = k / Math.max(a, b) > 0.85, long = Math.max(a, b), along = round ? -40 - rot : a > b ? deg : deg + 90;
      p = at(0.3, 0.36); out.gw += this.ell(p[0], p[1], round ? k * 0.32 : long * 0.4, k * 0.2, round ? 45 - rot : along);
      p = at(-0.3, -0.34); out.hi += this.ell(p[0], p[1], round ? k * 0.26 : long * 0.34, round ? k * 0.15 : k * 0.13, along);
      // where the thread goes in: a small dark dimple at each end of the hole
      if (b > a) {
        const rad2 = (deg * Math.PI) / 180, hx = Math.cos(rad2) * a * 0.9, hy = Math.sin(rad2) * a * 0.9;
        out.ho += this.ell(x - hx, y - hy, a * 0.1, b * 0.3, deg) + this.ell(x + hx, y + hy, a * 0.1, b * 0.3, deg);
      }
    }
    this.glossCache.set(key, out);
    return out;
  }
  embossedFlower(x, y, angle) {
    const flower = this.tracedHibiscus(x, y, 0.17, angle, 4);
    const petals = flower.edges.map((edge) => this.threadOf(edge)).join('')
      + flower.lines.map((line) => this.threadOf(line.slice(0, -2))).join('');
    return { petals, center: this.circlePath(x, y, 12) + this.circlePath(x, y, 5) };
  }
  // more columns and rows are added around the usual 6 by 6 when the pattern has to cover a bigger area
  backgroundFlowers(extraCols = 0, rows = 6) {
    const flowers = [];
    for (let row = 0; row < rows; row++) {
      for (let col = -extraCols; col < 6 + extraCols; col++) {
        const x = 70 + col * 270 - (row % 2 ? 135 : 0);
        const y = 110 + row * 250;
        const angle = (row * 97 + col * 143 + row * col * 41 + 20) % 360;
        flowers.push({ id: row + ':' + col, x, y, angle });
      }
    }
    return flowers;
  }
  buildPattern() {
    return this.backgroundFlowers().map(({ x, y, angle }) => {
      const flower = this.embossedFlower(x, y, angle);
      return flower.petals + flower.center;
    }).join('');
  }
  // ---- salina's hand-drawn string in the garden ----
  // the two drawings, as x y points: computers were drawn on a 1280 wide screen, phones on a 375 wide one.
  drawnString = {
    pc: '-2000 250 -1840 249.4 -1680 247.7 -1520 245 -1360.1 241.5 -1200.1 237.5 -1040.2 233.1 -880.2 228.7 -720.3 224.5 -560.3 220.7 -400.4 217.6 -240.4 215.3 -80.4 214.1 -4.4 213.9 -0.4 213.9 3.6 213.9 7.6 213.9 11.6 213.7 15.6 213.4 19.6 212.9 23.5 212.3 27.4 211.5 31.3 210.6 35.2 209.6 39 208.4 42.8 207.1 46.5 205.7 50.2 204.1 53.9 202.5 57.5 200.7 61 198.9 64.5 197 68 195 71.4 193 74.8 190.8 78.2 188.6 81.5 186.4 84.7 184 87.9 181.6 90.9 179 93.9 176.3 96.8 173.6 99.7 170.8 102.4 167.8 105 164.8 107.4 161.6 109.8 158.4 112 155.1 114.1 151.7 116.1 148.2 118 144.7 119.8 141.1 121.5 137.5 123 133.8 124.4 130 125.7 126.2 126.7 122.4 127.5 118.5 128 114.5 128.1 110.5 127.9 106.5 127.2 102.6 126.1 98.7 124.5 95.1 122.4 91.7 119.7 88.7 116.3 86.7 112.4 86.1 108.6 87.1 105.3 89.4 102.6 92.4 100.4 95.7 98.5 99.2 97 102.9 95.9 106.8 95.3 110.7 95.2 114.7 95.5 118.7 96.2 122.6 97.4 126.5 99.2 130.1 101.5 133.3 104.2 136.2 107.3 138.8 110.6 141.1 114.1 143 117.7 144.6 121.5 145.8 125.5 146.6 129.4 146.8 133.4 146.5 137.4 145.8 141.2 144.8 144.9 143.3 148.5 141.6 152 139.6 155.3 137.2 158.3 134.6 161.2 131.9 163.9 128.9 166.5 125.9 169.1 122.9 171.6 119.7 174.1 116.6 176.6 113.5 179.2 110.4 181.9 107.5 184.6 104.6 187.5 101.8 190.5 99.2 193.6 96.7 196.8 94.3 200.1 92 203.5 89.9 207 87.9 210.6 86.2 214.3 84.6 218 83 221.7 81.6 225.5 80.3 229.3 79 233.1 77.9 237 76.8 240.8 75.8 244.8 75 248.7 74.3 252.7 73.9 256.7 73.6 260.7 73.5 264.7 73.6 268.6 73.9 272.6 74.3 276.6 75 280.5 75.7 284.4 76.6 288.3 77.6 292.1 78.7 296 79.7 299.8 80.7 303.7 81.8 307.6 82.8 311.5 83.7 315.4 84.6 319.3 85.4 323.2 86.2 327.2 86.7 331.2 87.2 335.1 87.3 339.1 87.2 343.1 86.9 347.1 86.3 351 85.4 354.8 84.3 358.6 83 362.4 81.6 366.1 80.1 369.7 78.5 373.3 76.8 376.9 75 380.5 73.2 384.1 71.4 387.7 69.7 391.3 67.9 394.9 66.2 398.5 64.5 402.2 62.9 405.9 61.5 409.7 60.3 413.6 59.3 417.5 58.5 421.5 57.8 425.4 57.2 429.4 56.8 433.4 56.7 437.4 56.9 441.3 57.5 445.2 58.6 448.9 60.2 452.4 62.1 455.6 64.5 458.6 67.1 461.3 70 463.8 73.2 466 76.5 467.9 80 469.2 83.8 469.6 87.8 469.1 91.7 467.6 95.4 465.1 98.5 461.8 100.8 458.1 102.1 454.1 102.2 450.3 100.9 447.5 98.1 445.9 94.5 445.7 90.5 446.5 86.6 448.1 83 450.3 79.6 453 76.6 455.9 73.9 459.2 71.6 462.6 69.6 466.2 67.8 469.9 66.3 473.8 65.1 477.6 64.1 481.6 63.4 485.5 62.9 489.5 62.7 493.5 62.7 497.5 62.8 501.5 63 505.5 63.3 509.5 63.8 513.4 64.4 517.4 65.1 521.3 65.9 525.2 66.7 529.1 67.6 533 68.5 536.9 69.4 540.8 70.3 544.7 71.3 548.6 72.2 552.5 73.1 556.4 74 560.3 74.8 564.2 75.6 568.1 76.4 572.1 77 576 77.6 580 78.1 584 78.5 588 78.8 592 79 596 78.9 600 78.7 603.9 78.3 607.9 77.6 611.8 76.7 615.6 75.5 619.3 74.1 622.9 72.3 626.4 70.3 629.7 68 632.8 65.6 635.8 62.9 638.6 60 641.2 57 643.7 53.9 646 50.6 648.3 47.4 650.8 44.2 653.6 41.4 656.7 38.8 659.9 36.4 663.2 34.2 666.6 32.2 670.1 30.2 673.7 28.4 677.3 26.6 680.9 24.9 684.6 23.3 688.3 21.8 692 20.3 695.7 18.9 699.5 17.6 703.3 16.3 707.1 15.1 710.9 14 714.8 12.9 718.7 11.8 722.5 10.9 726.4 10 730.3 9.1 734.3 8.3 738.2 7.6 742.2 7 746.1 6.4 750.1 6 754.1 5.5 758 5.2 762 4.9 766 4.7 770 4.5 774 4.4 778 4.4 782 4.5 786 4.7 790 4.9 794 5.2 798 5.7 801.9 6.2 805.9 6.8 809.8 7.6 813.7 8.6 817.5 9.8 821.3 11.2 825 12.7 828.6 14.4 832.1 16.3 835.6 18.3 838.9 20.4 842.2 22.7 845.5 25.1 848.6 27.6 851.6 30.2 854.6 32.9 857.4 35.7 860.2 38.6 862.8 41.6 865.4 44.7 867.9 47.8 870.3 51 872.6 54.2 874.9 57.5 877 60.9 878.9 64.4 880.6 68 882.2 71.7 883.5 75.5 884.6 79.3 885.4 83.3 885.9 87.2 886 91.2 885.7 95.2 884.9 99.1 883.6 102.9 881.8 106.5 879.6 109.8 876.6 112.5 872.9 113.7 869.4 112 868.4 108.2 869.5 104.4 871.7 101 874.6 98.3 878 96.2 881.6 94.4 885.3 92.9 889 91.6 892.9 90.5 896.8 89.7 900.7 89 904.7 88.6 908.7 88.3 912.7 88.2 916.7 88.3 920.7 88.5 924.7 88.9 928.6 89.4 932.6 90.1 936.5 90.9 940.4 91.9 944.3 92.9 948.1 94.1 951.8 95.5 955.5 97 959.2 98.6 962.8 100.4 966.3 102.3 969.8 104.3 973.3 106.2 976.8 108.1 980.4 109.9 984 111.6 987.7 113.1 991.5 114.4 995.3 115.6 999.1 116.8 1002.9 118 1006.7 119.2 1010.5 120.5 1014.3 121.8 1018.1 123.2 1021.8 124.6 1025.5 126 1029.3 127.5 1032.9 129 1036.6 130.6 1040.3 132.2 1043.9 133.9 1047.6 135.6 1051.2 137.3 1054.8 139 1058.4 140.7 1062 142.5 1065.6 144.3 1069.1 146.1 1072.7 147.9 1076.3 149.7 1079.8 151.5 1083.4 153.3 1086.9 155.2 1090.5 157.1 1094 159 1097.5 160.9 1101 162.8 1104.5 164.8 1107.9 166.9 1111.3 168.9 1114.7 171.1 1118 173.4 1121.2 175.7 1124.3 178.2 1127.4 180.8 1130.3 183.5 1133.1 186.4 1135.7 189.4 1138.2 192.6 1140.5 195.9 1142.7 199.2 1144.8 202.6 1146.7 206.1 1148.6 209.7 1150.3 213.3 1151.9 216.9 1153.3 220.7 1154.7 224.4 1155.8 228.3 1156.8 232.1 1157.5 236.1 1157.9 240.1 1158.1 244 1157.8 248 1157.1 252 1155.9 255.8 1154.2 259.4 1152 262.7 1149.2 265.6 1146.1 268.2 1142.8 270.3 1139.2 272.1 1135.5 273.6 1131.7 274.7 1127.8 275.6 1123.8 276.3 1119.8 276.6 1115.8 276.4 1111.9 275.8 1108 274.7 1104.3 273.3 1100.8 271.4 1097.4 269.2 1094.4 266.6 1091.7 263.7 1089.4 260.4 1087.5 256.9 1085.9 253.2 1084.8 249.4 1084.1 245.4 1083.8 241.4 1083.9 237.4 1084.3 233.5 1085 229.5 1086 225.6 1087.2 221.8 1088.6 218.1 1090.2 214.4 1092 210.9 1093.9 207.3 1095.9 203.9 1098.1 200.5 1100.3 197.2 1102.7 194 1105.1 190.8 1107.7 187.8 1110.5 184.9 1113.3 182.1 1116.3 179.3 1119.2 176.7 1122.3 174 1125.3 171.5 1128.4 168.9 1131.5 166.4 1134.7 163.9 1137.8 161.5 1141 159.1 1144.2 156.7 1147.4 154.3 1150.6 151.9 1153.8 149.5 1157 147 1160.2 144.6 1163.3 142.2 1166.5 139.7 1169.6 137.2 1172.7 134.7 1175.8 132.1 1178.8 129.5 1181.8 126.8 1184.8 124.2 1187.7 121.4 1190.5 118.6 1193.3 115.7 1196 112.8 1198.6 109.8 1201.2 106.7 1203.7 103.6 1206.1 100.4 1208.4 97.1 1210.6 93.8 1212.8 90.4 1214.9 87 1216.9 83.5 1218.8 80.1 1220.7 76.5 1222.6 73 1224.4 69.4 1226.2 65.8 1227.8 62.2 1229.4 58.5 1230.9 54.8 1232.3 51.1 1233.7 47.3 1234.9 43.5 1236 39.7 1237 35.8 1237.8 31.9 1238.5 27.9 1239 24 1239.4 20 1239.8 16 1240.1 12 1240.4 8 1240.7 4 1241 0 1241.3 -3.9 1241.6 -7.9 1241.8 -11.9 1241.9 -15.9 1242 -19.9 1242.1 -23.9 1242.3 -27.9 1242.4 -31.9 1242.5 -35.9 1242.6 -39.9 1242.6 -43.9 1242.7 -47.9 1242.7 -51.9 1242.7 -55.9 1242.8 -59.9 1242.8 -63.9 1242.8 -67.9 1242.9 -71.9 1242.9 -75.9 1242.9 -79.9 1243 -83.9 1243 -87.9 1243 -91.9 1243.1 -95.9 1243.1 -99.9 1243.1 -103.9 1243.2 -107.9 1243.2 -111.9 1243.2 -115.9 1243.3 -119.9 1243.3 -123.9 1243.3 -127.9 1243.4 -131.9 1243.4 -135.9 1243.4 -139.9 1243.5 -143.9 1243.5 -147.9 1243.5 -150',
    phone: '-9 -22 -7.9 -19.2 -6.8 -16.4 -5.7 -13.6 -4.5 -10.9 -3.4 -8.1 -2.3 -5.3 -1.3 -2.5 -0.4 0.4 0.5 3.3 1.5 6.1 2.7 8.8 4.1 11.5 5.6 14.1 7.1 16.7 8.7 19.2 10.3 21.7 12 24.2 13.7 26.7 15.5 29.1 17.3 31.5 19.3 33.7 21.4 35.9 23.5 38 25.7 40 28.1 41.9 30.5 43.7 33 45.3 35.6 46.9 38.2 48.3 40.9 49.6 43.7 50.7 46.6 51.6 49.5 52.3 52.5 52.7 55.4 52.8 58.4 52.4 61.3 51.6 64.1 50.4 66.6 48.9 68.9 46.9 70.4 44.3 70.8 41.4 69.1 39 66.2 38.9 63.7 40.5 61.8 42.8 60.4 45.5 59.6 48.4 59.4 51.4 59.9 54.3 61.1 57 62.9 59.5 65 61.6 67.4 63.4 69.9 65.1 72.5 66.5 75.3 67.6 78.2 68.4 81.1 68.9 84.1 69.2 87.1 69.1 90.1 68.8 93 68.2 95.9 67.3 98.7 66.3 101.5 65.2 104.3 64 107 62.7 109.7 61.5 112.4 60.2 115.1 58.8 117.8 57.5 120.5 56.2 123.2 54.9 125.9 53.6 128.6 52.2 131.3 50.9 134 49.6 136.7 48.3 139.4 47.1 142.1 45.8 144.9 44.6 147.6 43.4 150.4 42.2 153.1 41.1 155.9 39.9 158.7 38.7 161.4 37.6 164.2 36.4 167 35.4 169.9 34.4 172.7 33.5 175.6 32.6 178.5 31.8 181.4 31 184.3 30.2 187.2 29.5 190.1 28.9 193.1 28.3 196 27.9 199 27.5 202 27.2 205 26.9 208 26.7 210.9 26.5 213.9 26.3 216.9 26.1 219.9 26 222.9 25.8 225.9 25.7 228.9 25.5 231.9 25.5 234.9 25.4 237.9 25.4 240.9 25.4 243.9 25.5 246.9 25.7 249.9 25.9 252.9 26.2 255.9 26.6 258.8 27 261.8 27.5 264.7 28.2 267.6 28.9 270.5 29.8 273.3 30.7 276.2 31.7 278.9 32.9 281.7 34.1 284.3 35.5 286.9 37 289.4 38.7 291.8 40.5 294 42.5 296.1 44.7 298 47 299.8 49.4 301.4 52 302.8 54.6 303.8 57.4 304.4 60.4 304.5 63.4 304 66.3 302.8 69.1 301.1 71.5 298.8 73.5 295.9 74.1 294.1 72.1 294.9 69.3 297 67.1 299.5 65.5 302.3 64.3 305.1 63.3 308 62.5 310.9 61.9 313.9 61.3 316.8 60.9 319.8 60.5 322.8 60.2 325.8 59.8 328.7 59.4 331.7 58.9 334.6 58.3 337.6 57.7 340.5 56.9 343.3 56 346.1 54.9 348.8 53.6 351.5 52.2 354 50.6 356.4 48.8 358.6 46.8 360.8 44.7 362.8 42.4 364.6 40.1 366.5 37.7 368.2 35.3 369.9 32.8 371.6 30.3 373.3 27.9 375 25.4 376.7 22.9 378.4 20.4 380 17.9 381.7 15.4 383.4 13 385.1 10.5 386.8 8 388.5 5.6 390.2 3.1 391.9 0.6 392 0.5'
  };
  // salina's bottom string, smoothed and joined. measured from the bottom of the page: computers were drawn on 1280 x 720, phones on 393 x 675.
  drawnBottom = {
    pc: '-90 735 -30 672 1.4 633.3 3.6 630 6.1 626.8 8.6 623.8 11.4 620.9 14.2 618.1 17.2 615.5 20.3 613 23.5 610.6 26.8 608.3 30.1 606.1 33.5 603.9 36.9 601.8 40.3 599.8 43.8 597.8 47.3 595.9 50.8 594 54.4 592.2 58 590.4 61.6 588.8 65.3 587.1 69 585.6 72.7 584.1 76.4 582.7 80.2 581.3 83.9 580 87.7 578.8 91.6 577.6 95.4 576.5 99.3 575.4 103.1 574.4 107 573.5 110.9 572.6 114.8 571.8 118.8 571.1 122.7 570.5 126.7 569.9 130.6 569.4 134.6 569.1 138.6 568.8 142.6 568.6 146.6 568.5 150.6 568.5 154.6 568.6 158.6 568.9 162.6 569.2 166.5 569.6 170.5 570.2 174.4 570.9 178.3 571.7 182.2 572.6 186.1 573.7 189.9 574.9 193.6 576.2 197.4 577.7 201 579.2 204.7 580.9 208.2 582.7 211.7 584.7 215.1 586.7 218.4 588.9 221.7 591.3 224.8 593.8 227.8 596.4 230.7 599.1 233.5 602 236.1 605 238.6 608.1 241 611.3 243.1 614.7 245 618.1 246.6 621.8 247.8 625.5 248.6 629.4 249 633.3 249 637.2 248.5 641.1 247.5 644.9 246 648.5 244 651.9 241.6 655 238.8 657.7 235.7 660.2 232.4 662.3 228.9 664.2 225.3 665.9 221.6 667.2 217.8 668.1 213.9 668.4 210.1 668.1 206.4 667.1 203.1 665.4 200.1 662.9 197.7 660 195.8 656.6 194.6 653 194.1 649.2 194.3 645.3 195.1 641.5 196.5 637.8 198.3 634.3 200.4 630.9 202.7 627.7 205.3 624.7 208 621.8 210.9 619.1 214 616.5 217.1 614.1 220.4 611.9 223.8 609.8 227.3 607.8 230.9 606 234.5 604.4 238.2 602.8 242 601.5 245.8 600.2 249.6 599.2 253.5 598.2 257.4 597.3 261.3 596.5 265.2 595.7 269.2 595 273.1 594.4 277.1 593.9 281 593.4 285 593.1 289 592.8 293 592.6 297 592.6 301 592.6 305 592.7 309 592.9 313 593.2 316.9 593.6 320.9 594.2 324.9 594.7 328.8 595.4 332.7 596.2 336.6 597 340.5 597.8 344.4 598.7 348.3 599.6 352.2 600.5 356.1 601.4 360 602.3 363.9 603.2 367.8 604.1 371.7 605 375.6 605.9 379.5 606.8 383.4 607.7 387.3 608.6 391.2 609.5 395.1 610.5 399 611.5 402.8 612.6 406.5 614 410.1 615.6 413.8 617.3 417.4 619 421 620.7 424.7 622.3 428.3 623.9 432 625.4 435.7 626.9 439.5 628.4 443.2 629.9 446.9 631.3 450.6 632.8 454.3 634.3 458 635.8 461.8 637.2 465.5 638.6 469.2 640.1 473 641.5 476.7 642.9 480.5 644.3 484.2 645.7 488 647 491.7 648.4 495.5 649.8 499.3 651.2 503 652.5 506.8 653.9 510.5 655.3 514.3 656.7 518 658 521.8 659.4 525.6 660.7 529.3 662.1 533.1 663.4 536.9 664.7 540.7 665.9 544.5 667.2 548.3 668.4 552.1 669.5 556 670.7 559.8 671.8 563.7 672.8 567.5 673.9 571.4 674.9 575.3 675.9 579.2 676.9 583 677.8 586.9 678.8 590.8 679.7 594.7 680.6 598.6 681.5 602.5 682.3 606.4 683.2 610.4 684 614.3 684.7 618.2 685.5 622.2 686.1 626.1 686.7 630.1 687.3 634 687.9 638 688.4 642 688.9 645.9 689.4 649.9 689.9 653.9 690.4 657.8 690.8 661.8 691.3 665.8 691.7 669.8 692.1 673.8 692.4 677.7 692.8 681.7 693.1 685.7 693.5 689.7 693.8 693.7 694.1 697.7 694.4 701.7 694.6 705.7 694.9 709.7 695.2 713.7 695.4 717.6 695.6 721.6 695.8 725.6 696 729.6 696.2 733.6 696.4 737.6 696.5 741.6 696.6 745.6 696.6 749.6 696.7 753.6 696.7 757.6 696.6 761.6 696.5 765.6 696.3 769.6 696.1 773.6 695.8 777.6 695.5 781.6 695.1 785.5 694.6 789.5 694.1 793.4 693.5 797.4 692.7 801.3 691.9 805.1 690.9 809 689.8 812.8 688.7 816.6 687.5 820.4 686.2 824.2 684.8 827.9 683.3 831.6 681.8 835.2 680.2 838.9 678.6 842.5 676.8 846.1 675.1 849.6 673.2 853.2 671.3 856.6 669.4 860.1 667.3 863.5 665.3 866.9 663.1 870.2 660.9 873.5 658.6 876.7 656.3 879.9 653.9 883 651.4 886.1 648.9 889.2 646.3 892.2 643.6 895.1 640.9 897.9 638.1 900.7 635.2 903.4 632.3 906 629.2 908.5 626.1 910.9 622.9 913.1 619.6 915.2 616.2 917.1 612.7 918.9 609.1 920.6 605.5 922.1 601.8 923.4 598.1 924.5 594.2 925.4 590.4 926.2 586.4 926.7 582.5 927 578.5 927.1 574.5 927 570.5 926.7 566.6 926.2 562.6 925.4 558.7 924.2 555 922.7 551.3 920.8 547.9 918.5 544.7 915.8 541.8 912.8 539.3 909.5 537.2 906 535.7 902.3 534.9 898.5 534.9 894.9 535.8 891.5 537.5 888.6 539.9 886.1 542.9 884 546.2 882.2 549.8 880.8 553.5 879.6 557.3 878.6 561.1 877.7 565 877.1 568.9 876.8 572.9 876.7 576.9 876.8 580.9 877.2 584.8 877.9 588.7 878.9 592.6 880.1 596.4 881.6 600.1 883.3 603.7 885.2 607.1 887.4 610.5 889.8 613.6 892.4 616.7 895.2 619.5 898.1 622.2 901.2 624.8 904.4 627.2 907.7 629.4 911.1 631.4 914.7 633.2 918.3 634.7 922.1 636.1 925.9 637.2 929.8 638 933.7 638.6 937.7 639 941.7 639.2 945.7 639.1 949.7 639 953.6 638.7 957.6 638.2 961.6 637.6 965.5 636.9 969.4 636.1 973.3 635.3 977.2 634.4 981.1 633.5 985 632.7 988.9 631.7 992.7 630.6 996.3 629.2 999.7 627.3 1003 625 1006.1 622.5 1009.2 620 1012.2 617.4 1015.3 614.9 1018.5 612.5 1021.7 610.1 1025 607.8 1028.3 605.6 1031.7 603.4 1035.1 601.3 1038.5 599.3 1042 597.3 1045.5 595.5 1049.1 593.6 1052.7 591.9 1056.3 590.2 1060 588.7 1063.7 587.2 1067.4 585.7 1071.2 584.3 1075 583 1078.7 581.7 1082.6 580.5 1086.4 579.3 1090.2 578.2 1094.1 577.1 1097.9 576.1 1101.8 575.1 1105.7 574.3 1109.6 573.4 1113.6 572.7 1117.5 572 1121.4 571.3 1125.4 570.7 1129.3 570.1 1133.3 569.6 1137.3 569.1 1141.2 568.6 1145.2 568.1 1149.2 567.8 1153.2 567.4 1157.2 567.2 1161.2 567.1 1165.2 567.1 1169.1 567.4 1173.1 567.8 1177 568.5 1180.9 569.4 1184.7 570.4 1188.5 571.6 1192.3 573 1196 574.5 1199.6 576.1 1203.2 577.9 1206.8 579.7 1210.3 581.7 1213.7 583.7 1217.1 585.8 1220.5 588 1223.8 590.2 1227.1 592.5 1230.3 594.9 1233.4 597.4 1236.5 599.9 1239.5 602.5 1242.4 605.2 1245.3 608 1248.2 610.8 1251 613.6 1253.7 616.5 1256.4 619.5 1259.1 622.5 1261.7 625.5 1264.3 628.6 1266.8 631.7 1269.3 634.8 1271.8 637.9 1274.1 641.2 1276.4 644.4 1278.6 647.8 1280.7 651.2 1282.6 654.7 1284.4 658.3 1286.1 661.9 1287.7 665.5 1289.3 669.2 1290.7 673 1292.1 676.7 1293.4 680.5 1294.7 684.3 1295.9 688.1 1297 691.9 1298.1 695.8 1299.2 699.6 1300.3 703.3 1301.2 706.9 1302.1 710.1 1302.5 711.4 1308 735',
    phone: '-12 588.5 5.3 595.8 7.2 596.5 9 597.3 10.9 598.1 12.7 598.9 14.5 599.6 16.4 600.4 18.2 601.2 20.1 602 21.9 602.7 23.8 603.5 25.6 604.3 27.5 605 29.3 605.8 31.2 606.5 33 607.2 34.9 607.9 36.8 608.6 38.7 609.2 40.6 609.8 42.5 610.4 44.4 611 46.4 611.5 48.3 611.9 50.3 612.4 52.2 612.8 54.2 613.1 56.2 613.4 58.2 613.6 60.2 613.8 62.1 613.9 64.1 613.9 66.1 613.8 68.1 613.5 70 612.9 71.8 612.2 73.6 611.3 75.3 610.3 76.8 609.1 77.9 607.6 78.6 605.9 78.6 604.1 78.2 602.2 77.3 600.5 76.2 599 74.7 597.7 73 596.7 71.2 596 69.3 595.6 67.3 595.5 65.3 595.7 63.4 596 61.5 596.5 59.6 597.1 57.8 598 56.1 599 54.5 600.1 53 601.5 51.7 603 50.6 604.6 49.7 606.3 48.8 608.1 48.2 610 47.7 611.9 47.3 613.9 47.1 615.9 47.1 617.8 47.2 619.8 47.5 621.8 48 623.7 48.8 625.5 49.6 627.3 50.5 629.1 51.6 630.8 52.7 632.4 53.9 634 55.3 635.5 56.7 636.9 58.1 638.2 59.7 639.5 61.4 640.6 63.1 641.6 64.9 642.5 66.7 643.3 68.5 644.1 70.4 644.7 72.3 645.4 74.2 645.9 76.1 646.4 78.1 646.9 80.1 647.2 82 647.5 84 647.8 86 648 88 648.2 90 648.2 92 648.3 94 648.3 96 648.2 98 648 100 647.8 101.9 647.5 103.9 647.2 105.9 646.8 107.8 646.3 109.7 645.8 111.6 645.2 113.5 644.6 115.4 643.9 117.3 643.2 119.1 642.4 120.9 641.6 122.7 640.7 124.5 639.7 126.2 638.7 127.9 637.7 129.6 636.6 131.2 635.4 132.8 634.2 134.4 633 136 631.8 137.5 630.5 139 629.2 140.5 627.8 142 626.5 143.4 625.1 144.9 623.7 146.3 622.3 147.7 620.9 149.1 619.5 150.5 618.1 151.9 616.6 153.3 615.2 154.7 613.8 156.1 612.3 157.3 610.8 158.3 609.3 159.4 607.7 160.5 606 161.5 604.2 162.3 602.5 163 600.6 163.5 598.7 163.7 596.7 164 594.7 164.2 592.7 164.5 590.8 164.9 588.8 165.4 586.9 166 585 166.6 583.1 167.2 581.2 167.8 579.3 168.4 577.4 169 575.4 169.6 573.5 170.1 571.6 170.6 569.7 171.1 567.7 171.6 565.8 172 563.8 172.5 561.9 172.9 559.9 173.3 558 173.6 556 174 554 174.3 552 174.5 550.1 174.7 548.1 174.7 546.1 174.7 544.1 174.5 542.1 174.2 540.1 173.8 538.2 173.3 536.2 172.7 534.3 172 532.5 171.2 530.7 170.1 529 168.9 527.5 167.4 526.2 165.8 525.3 163.9 524.8 162 524.8 160.1 525.1 158.1 525.6 156.3 526.3 154.4 527.1 152.7 528 151 529 149.4 530.2 148 531.6 146.7 533.1 145.6 534.8 144.7 536.5 144 538.4 143.4 540.3 142.9 542.2 142.5 544.2 142.3 546.2 142.1 548.1 142 550.1 141.9 552.1 141.9 554.1 141.9 556.1 141.8 557.9 141.8 559.3 140.9 558 140 556.3 139.1 554.6 138.1 552.9 137.1 551.2 136 549.5 134.9 547.8 133.7 546.2 132.4 544.7 131.1 543.2 129.7 541.8 128.2 540.4 126.6 539.2 125 538.1 123.3 537 121.5 536.1 119.7 535.3 117.8 534.7 115.9 534.3 114 534.1 112 534.2 110.1 534.6 108.2 535.3 106.5 536.2 104.9 537.4 103.5 538.8 102.4 540.4 101.4 542.1 100.5 543.9 99.9 545.8 99.3 547.7 98.9 549.6 98.6 551.6 98.5 553.6 98.7 555.5 99 557.5 99.6 559.4 100.3 561.2 101.2 563 102.2 564.8 103.3 566.4 104.4 568 105.6 569.6 106.9 571.1 108.3 572.6 109.7 574 111.2 575.3 112.7 576.6 114.3 577.9 115.9 579.1 117.5 580.3 119.1 581.5 120.7 582.7 122.3 583.8 124 585 125.6 586.2 127.2 587.3 128.9 588.5 130.5 589.6 132.1 590.8 133.8 591.9 135.4 593 137.1 594.2 138.7 595.3 140.4 596.4 142 597.6 143.7 598.7 145.3 599.8 146.9 601 148.6 602.2 150.2 603.3 151.8 604.5 153.4 605.7 155 606.8 156.5 607.9 157.8 608.9 158.3 609.3 158.5 611.2 159.2 613.1 160.1 614.9 161.1 616.6 162.3 618.2 163.5 619.8 164.8 621.3 166.1 622.8 167.5 624.2 168.9 625.6 170.3 627 171.8 628.4 173.4 629.6 174.9 630.9 176.5 632.1 178.2 633.2 179.9 634.3 181.6 635.3 183.3 636.3 185.1 637.2 186.9 638.1 188.7 638.8 190.6 639.6 192.5 640.3 194.3 641 196.2 641.6 198.2 642.1 200.1 642.6 202.1 643.1 204 643.5 206 643.8 207.9 644.1 209.9 644.4 211.9 644.6 213.9 644.6 215.9 644.7 217.9 644.7 219.9 644.6 221.9 644.4 223.9 644.2 225.9 644 227.8 643.7 229.8 643.3 231.8 642.9 233.7 642.5 235.6 642 237.6 641.4 239.5 640.8 241.4 640.1 243.2 639.4 245.1 638.6 246.9 637.8 248.7 636.9 250.4 636 252.2 635 253.9 634 255.6 633 257.3 631.9 258.9 630.7 260.5 629.6 262.2 628.4 263.7 627.2 265.3 625.9 266.9 624.7 268.4 623.4 270 622.1 271.5 620.8 273 619.5 274.5 618.2 275.9 616.8 277.4 615.4 278.8 614 280.2 612.6 281.6 611.2 283 609.8 284.4 608.3 285.8 606.9 287.2 605.4 288.6 604 290 602.6 291.3 601.1 292.7 599.6 294.1 598.2 295.5 596.7 296.8 595.3 298.2 593.8 299.6 592.4 301 591 302.4 589.5 303.8 588.1 305.2 586.7 306.6 585.2 308 583.8 309.4 582.4 310.8 581 312.2 579.6 313.7 578.2 315.1 576.8 316.6 575.5 318.1 574.1 319.5 572.8 321 571.4 322.5 570.1 324 568.8 325.6 567.5 327.1 566.2 328.6 564.9 330.2 563.7 331.8 562.5 333.4 561.3 335 560.1 336.6 558.9 338.3 557.8 339.9 556.7 341.6 555.5 343.2 554.5 344.9 553.4 346.6 552.3 348.3 551.2 350 550.2 351.8 549.2 353.5 548.2 355.2 547.2 357 546.2 358.7 545.3 360.5 544.3 362.2 543.4 364 542.4 365.8 541.5 367.6 540.6 369.3 539.7 371.1 538.8 372.9 537.9 374.7 537 376.5 536.1 378.3 535.3 380.1 534.4 381.9 533.5 383.7 532.7 385.5 531.8 387.3 530.9 389.1 530.1 390.9 529.2 392.7 528.4 394.5 527.5 396.4 526.6 398.2 525.8 400 524.9 401.8 524 403.6 523.2 405.4 522.3 407.2 521.5 409 520.6 410.8 519.7 412.6 518.9 414.4 518 416.1 517.1 417.7 516.1 418.8 515.2 430 511'
  };
  // o is a bead, - is a missing one, repeated along the string. only ever one or two missing together.
  beadGaps = 'oooooooooooooo-ooooooooooooooooooooo--ooooooooooo-ooooooooooooooooo--ooooooooooooooooooooooooo-oooooooo';
  // finds the ink of a word where it sits on the screen: dist says how far a point is from the nearest letter, looking up to max away.
  wordInk(el, box) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode()) && !node.nodeValue.trim());
    if (!node) return null;
    const range = document.createRange();
    range.selectNodeContents(node);
    const rect = range.getBoundingClientRect(), css = getComputedStyle(node.parentElement);
    if (!rect.width) return null;
    const canvas = document.createElement('canvas'), pad = 12, k = 2; // k: how finely the letters are checked
    canvas.width = Math.ceil((rect.width + pad * 2) * k);
    canvas.height = Math.ceil((rect.height + pad * 2) * k);
    const c = canvas.getContext('2d');
    c.font = css.fontWeight + ' ' + css.fontSize + ' ' + css.fontFamily;
    const word = node.nodeValue.trim(), m = c.measureText(word);
    c.setTransform((k * rect.width) / m.width, 0, 0, k, pad * k, pad * k);
    c.fillText(word, 0, m.fontBoundingBoxAscent ?? rect.height * 0.8);
    const data = c.getImageData(0, 0, canvas.width, canvas.height).data, w = canvas.width, h = canvas.height;
    const edge = [];
    const ink = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 60;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (ink(x, y) && !(ink(x - 1, y) && ink(x + 1, y) && ink(x, y - 1) && ink(x, y + 1))) edge.push([x, y]);
      }
    }
    const left = rect.left - box.left - pad, top = rect.top - box.top - pad;
    let dot = null; // the middle of the first i's dot: the highest bit of ink in that letter
    const at = node.nodeValue.indexOf('i');
    if (at >= 0) {
      range.setStart(node, at);
      range.setEnd(node, at + 1);
      const letter = range.getBoundingClientRect();
      const from = Math.ceil((letter.left - box.left - left) * k) + 1, to = Math.floor((letter.right - box.left - left) * k) - 1;
      const inked = (y) => { for (let x = from; x <= to; x++) if (ink(x, y)) return true; return false; };
      let y0 = 0;
      while (y0 < h && !inked(y0)) y0++;
      let y1 = y0, x0 = Infinity, x1 = -Infinity;
      while (y1 < h && inked(y1)) {
        for (let x = from; x <= to; x++) if (ink(x, y1)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
        y1++;
      }
      if (x1 >= x0) dot = [left + (x0 + x1 + 1) / 2 / k, top + (y0 + y1) / 2 / k];
    }
    return {
      dot,
      dist: (x, y, max) => {
        const px = (x - left) * k, py = (y - top) * k, far = max * k;
        if (px < -far || py < -far || px > w + far || py > h + far) return Infinity;
        if (ink(Math.floor(px), Math.floor(py))) return 0;
        let best = far * far, found = false;
        for (const [ex, ey] of edge) {
          const d = (ex + 0.5 - px) ** 2 + (ey + 0.5 - py) ** 2;
          if (d < best) { best = d; found = true; }
        }
        return found ? Math.sqrt(best) / k : Infinity;
      }
    };
  }
  // fits the drawing to the screen, takes out whatever would go behind a word, then strings on the beads.
  // heading: the garden's second title. card: what the hanging loop has to stay beside (the garden, or a page's card).
  buildGardenString(svg, title, heading, card) {
    const box = svg.getBoundingClientRect(), phone = window.innerWidth <= 560, wide = document.documentElement.clientWidth;
    const mid = !phone && window.innerWidth <= 820; // mid-size screens have smaller titles and a bigger garden, but the drawing stays the same size
    const name = (mid ? Math.max(44, window.innerWidth * 0.06) : parseFloat(getComputedStyle(title).fontSize)) / 76; // the computer drawing grows and shrinks with the name
    const middle = box.width / 2, below = 220; // below: how far the svg starts above the garden section
    const nums = (phone ? this.drawnString.phone : this.drawnString.pc).split(' ').map(Number), drawn = [];
    for (let i = 0; i < nums.length; i += 2) {
      drawn.push(phone
        ? [middle + ((nums[i] - 187.5) * wide) / 375, below - 96 + nums[i + 1]]
        : [middle + (nums[i] - 640) * name, below + (nums[i + 1] - 108) * name]);
    }
    // on mid-size screens and beside the cards, the hanging loop slides along the slope before it, to hang between them and the screen's edge
    if (mid || (!phone && this.staticPage)) {
      const plot = card ? card.getBoundingClientRect() : { right: -Infinity };
      const loopLeft = middle + (1083 - 640) * name, loopRight = middle + (1159 - 640) * name;
      const slide = Math.max(plot.right - box.left + 8 - loopLeft, Math.min(0, middle + wide / 2 - 5 - loopRight));
      const drop = Math.max(0, 5 - (box.top + window.scrollY + below + (4.3 - 108) * name)); // keeps the top of the arch on the screen
      drawn.forEach((p, i) => {
        const t = Math.min(1, Math.max(0, (nums[i * 2] - 905) / 170));
        p[0] += slide * t * t * (3 - 2 * t);
        p[1] += drop;
      });
    }
    const nameInk = this.wordInk(title, box);
    // on computers the beads come out of the i's dot, the same as with plain "salina": the start of the arch moves to the dot
    if (!phone && nameInk && nameInk.dot) {
      let start = 0, least = Infinity;
      for (let i = 0; i < drawn.length; i++) {
        const d = Math.hypot(nums[i * 2] - 645.8, nums[i * 2 + 1] - 51.2); // where the arch begins in the drawing
        if (d < least) { least = d; start = i; }
      }
      const dx = nameInk.dot[0] - drawn[start][0], dy = nameInk.dot[1] - drawn[start][1];
      drawn.forEach((p, i) => {
        const x = nums[i * 2], t = Math.min(1, Math.max(0, x < 646 ? (x - 560) / 80 : (800 - x) / 148));
        const weight = t * t * (3 - 2 * t);
        p[0] += dx * weight;
        p[1] += dy * weight;
      });
    }
    // a point for every pixel of string, so the cuts land right at the letters
    const line = [];
    for (let i = 1; i < drawn.length; i++) {
      const [a, b] = [drawn[i - 1], drawn[i]], steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      if (Math.max(a[0], b[0]) < -20 || Math.min(a[0], b[0]) > box.width + 20) continue;
      for (let j = 0; j < steps; j++) line.push([a[0] + ((b[0] - a[0]) * j) / steps, a[1] + ((b[1] - a[1]) * j) / steps]);
    }
    const bead = phone ? 2.1 : Math.max(1.8, 2.4 * name); // a little smaller on small screens, so the loops stay round
    const air = 1.5; // the sliver of space left between the string and a letter
    const words = [nameInk, heading && this.wordInk(heading, box)].filter(Boolean);
    const hidden = line.map(() => false);
    for (const word of words) {
      let first = -1, last = -1;
      line.forEach(([x, y], i) => {
        if (word.dist(x, y, air + 2) >= air) return;
        if (first < 0) first = i;
        last = i;
      });
      // where it comes out of the name, the thread touches the dot
      if (!phone && word === nameInk) while (last > first && word.dist(line[last][0], line[last][1], 3) >= 0.7) last--;
      if (first >= 0) hidden.fill(true, first, last + 1); // from the first letter it meets to the last
    }
    const made = this.beadString(line, hidden, words, bead);
    this.stringLine = made.kept; // so the light-up flowers can keep clear of it
    return made;
  }
  // strings the beads on a line, the same way for the top and the bottom: cut where hidden, bare beside words, one or two missing here and there
  beadString(line, hidden, words, bead) {
    const pieces = [];
    let piece = null;
    line.forEach((p, i) => {
      if (hidden[i]) { piece = null; return; }
      if (!piece) pieces.push(piece = { pts: [], cut: i > 0 });
      piece.pts.push(p);
      piece.endCut = i + 1 < line.length && hidden[i + 1];
    });
    const kept = pieces.flatMap(({ pts }) => pts.filter((p, i) => i % 8 === 0));
    const clear = (x, y, room) => words.every((word) => word.dist(x, y, room + 2) >= room);
    const placed = [], strung = [];
    for (const { pts, cut, endCut } of pieces) {
      if (pts.length < 2) continue;
      // beads are counted out from the letters, so the bare bit of string beside them is always just one bead long
      const fromEnd = endCut && !cut, found = [];
      this.walk(fromEnd ? pts.slice().reverse() : pts, bead, placed, (x, y, r, s) => found.push({ x, y, s }), (x, y) => clear(x, y, bead + 0.8));
      if (!found.length) continue;
      const out = new Set(), bare = []; // out: beads taken off. bare: spots that already show some string.
      if (cut || endCut) out.add(0);
      if (cut && endCut) out.add(found.length - 1);
      // where the string only passes over a word, it's the one bead nearest to it that comes off
      if (pieces.length === 1 && words.length) {
        let nearest = -1, least = Infinity;
        found.forEach(({ x, y }, i) => {
          const d = words[0].dist(x, y, 50);
          if (d < least) { least = d; nearest = i; }
        });
        if (nearest >= 0) out.add(nearest);
      }
      bare.push(...out);
      found.forEach(({ s }, i) => { if (i && s - found[i - 1].s > bead * 3.2) bare.push(i - 1, i); }); // where the string crosses itself
      for (let i = 0; i < found.length;) {
        let n = 0;
        while (i + n < found.length && this.beadGaps[(i + n) % this.beadGaps.length] === '-') n++;
        if (n && !bare.some((j) => j > i - 4 && j < i + n + 3)) for (let j = 0; j < n; j++) out.add(i + j);
        i += n || 1;
      }
      found.forEach(({ x, y }, i) => { if (!out.has(i)) strung.push([x, y]); });
    }
    const colors = this.multiColors(), paths = colors.map(() => '');
    strung.forEach(([x, y], i) => { paths[i % colors.length] += this.beadPath(x, y, bead); });
    const all = paths.join(''), gl = this.gloss(all);
    this.glossCache.delete('0|' + all); // a new string is made at every screen size, so don't keep the old ones
    return { kept, thread: pieces.map(({ pts }) => this.threadOf(pts)).join(''), beads: colors.map((fill, i) => ({ fill, d: paths[i] })), gl };
  }
  // the bottom string lies along the end of the page. it stops at the floating buttons, and at the bead instructions while they show.
  buildBottomString(svg) {
    const box = svg.getBoundingClientRect(), phone = window.innerWidth <= 560, wide = box.width;
    const k = phone ? wide / 393 : Math.min(76, Math.max(44, window.innerWidth * 0.06)) / 76; // grows and shrinks like the top string
    const [cx, screen] = phone ? [196.5, 675] : [640, 720];
    const nums = (phone ? this.drawnBottom.phone : this.drawnBottom.pc).split(' ').map(Number), line = [];
    let last = null;
    // on the me! page the string sits a little lower, to clear the camera
    const drop = document.querySelector('.camera-page') ? (phone ? 12 : 18) : 0;
    for (let i = 0; i < nums.length; i += 2) {
      const p = [wide / 2 + (nums[i] - cx) * k, box.height - (screen - nums[i + 1]) * k + drop];
      if (last) {
        const steps = Math.max(1, Math.ceil(Math.hypot(p[0] - last[0], p[1] - last[1])));
        for (let j = 0; j < steps; j++) line.push([last[0] + ((p[0] - last[0]) * j) / steps, last[1] + ((p[1] - last[1]) * j) / steps]);
      }
      last = p;
    }
    const bead = phone ? 2.1 : Math.max(1.8, 2.4 * k), air = 1.5;
    // a rounded button, where it sits over the end of the page
    const pill = (el) => {
      const b = el.getBoundingClientRect(), r = b.height / 2, y = box.height - (window.innerHeight - b.top - r);
      const from = b.left - box.left + r, to = b.right - box.left - r;
      return { dist: (x, py) => Math.max(0, Math.hypot(x - Math.max(from, Math.min(to, x)), py - y) - r) };
    };
    const buttons = [...document.querySelectorAll('.menu summary, .ctrl > button')].map(pill);
    const underButtons = line.map(([x, y]) => buttons.some((b) => b.dist(x, y) < air));
    const plain = this.beadString(line, underButtons, buttons, bead);
    let besideWords = plain;
    const hint = this.onHome && !phone && document.querySelector('.hint'), ink = hint && this.wordInk(hint, box);
    if (ink) {
      const icon = hint.querySelector("svg"), i = icon ? icon.getBoundingClientRect() : null, x0 = i ? (i.left + i.right) / 2 - box.left : 0, y0 = i ? (i.top + i.bottom) / 2 - box.top : 0;
      const words = i ? [ink, { dist: (x, y) => Math.max(0, Math.hypot(x - x0, y - y0) - i.width * 0.44) }] : [ink], hidden = underButtons.slice();
      let first = -1, end = -1;
      line.forEach(([x, y], n) => {
        if (words.every((word) => word.dist(x, y, air + 2) >= air)) return;
        if (first < 0) first = n;
        end = n;
      });
      if (first >= 0) hidden.fill(true, first, end + 1);
      besideWords = this.beadString(line, hidden, [...words, ...buttons], bead);
    }
    this.bottomLine = plain.kept;
    return { plain, besideWords };
  }
  async followBottom() {
    const svg = document.querySelector('.bottom-string');
    if (!svg) return;
    try { await document.fonts.load("400 26px 'Chelsea Market'"); await document.fonts.load("700 16px 'Lora'"); } catch (e) { /* the backup fonts work too */ }
    let last = '', waiting = 0;
    const draw = () => {
      waiting = 0;
      const box = svg.getBoundingClientRect(), hint = this.onHome && document.querySelector('.hint'), h = hint && hint.getBoundingClientRect();
      // an open menu squeezes the buttons, so the string waits to be measured with it shut
      if (!box.width || document.querySelector('.menu[open]')) return;
      const key = [window.innerWidth, window.innerHeight, box.width, ...(h ? [h.left - box.left, h.top - box.top, h.width] : [])].map(Math.round).join();
      if (key === last) return;
      last = key;
      this.setState({ bottomString: this.buildBottomString(svg) });
      if (this.onHome) this.positionHomeFlowers(document.querySelector('[data-root]'));
    };
    const later = () => { waiting = waiting || requestAnimationFrame(draw); };
    draw();
    const observer = new ResizeObserver(later);
    [svg, document.querySelector('[data-root]')].forEach((el) => observer.observe(el));
    window.addEventListener('resize', later);
    document.fonts.addEventListener('loadingdone', () => { last = ''; later(); });
  }
  // redraws the string whenever the words move: a new screen size, or the fonts arriving
  async followString() {
    const svg = document.querySelector('.garden-string'), title = document.querySelector('.topbar h1, .top .name'), heading = document.getElementById('garden-h');
    const card = document.querySelector(this.staticPage ? 'body > main' : '.garden-plot');
    if (!svg || !title) return;
    try { await Promise.all([document.fonts.load("400 76px 'Magazine Letter'"), document.fonts.load("400 40px 'Gaegu'")]); } catch (e) { /* the backup fonts work too */ }
    let last = '', waiting = 0;
    const draw = () => {
      waiting = 0;
      const box = svg.getBoundingClientRect();
      const key = [window.innerWidth, ...[title.firstElementChild || title, heading, card].filter(Boolean).flatMap((el) => { const r = el.getBoundingClientRect(); return [r.left - box.left, r.top - box.top, r.width, r.height]; })].map(Math.round).join();
      if (!box.width || key === last) return;
      last = key;
      this.setState({ gardenString: this.buildGardenString(svg, title, heading, card) });
      if (this.onHome) this.positionHomeFlowers(document.querySelector('[data-root]'));
    };
    const later = () => { waiting = waiting || requestAnimationFrame(draw); };
    draw();
    const observer = new ResizeObserver(later);
    [title, heading, svg, card].filter(Boolean).forEach((el) => observer.observe(el));
    window.addEventListener('resize', later);
    document.fonts.addEventListener('loadingdone', () => { last = ''; later(); });
  }
  palette() {
    return [['berry', '#C2266B'], ['coral', '#E8553D'], ['marigold', '#F2A71B'], ['rose', '#EC6A9C'], ['teal', '#0F9D8F'], ['peacock blue', '#1F6FB2'], ['violet', '#6D3FC0'], ['lavender', '#B8A1E3'], ['sky', '#7FC8E8'], ['blush', '#F6C1CF'], ['pearl', '#FBF7EA'], ['forest', '#2F5D3A']];
  }
  multiColors() {
    return ['#C2266B', '#E8553D', '#F2A71B', '#0F9D8F', '#1F6FB2', '#6D3FC0', '#EC6A9C', '#7FC8E8', '#B8A1E3', '#F6C1CF'];
  }
  colorName(hex) {
    const hit = this.palette().find((c) => c[1] === hex);
    return hit ? hit[0] : 'custom';
  }
  cleanUrl(raw) {
    const t = (raw || '').trim();
    if (!t) return '';
    const withProto = /^https?:\/\//i.test(t) ? t : 'https://' + t;
    try {
      const u = new URL(withProto);
      if ((u.protocol !== 'https:' && u.protocol !== 'http:') || u.hostname.indexOf('.') < 1) return null;
      return u.href;
    } catch (e) {
      return null;
    }
  }
  // true when a bead fits here without touching the beads already placed. it is then remembered in placed.
  fits(x, y, r, placed) {
    if (placed.some((p) => Math.hypot(x - p.x, y - p.y) < (r + p.r) * 1.12)) return false;
    placed.push({ x, y, r });
    return true;
  }
  // beads evenly spaced around a loop. uses fewer than m if they would not fit, and skips any that would touch a bead in placed.
  beadLoop(cx, cy, a, dist, L, W, m, r, clear = 0, placed = []) {
    let d = '';
    const ex = cx + Math.cos(a) * dist, ey = cy + Math.sin(a) * dist;
    const at = (t) => {
      const lx = (L / 2) * Math.cos(t), ly = (W / 2) * Math.sin(t);
      return [ex + lx * Math.cos(a) - ly * Math.sin(a), ey + lx * Math.sin(a) + ly * Math.cos(a)];
    };
    const steps = 240, pts = [at(0)], lens = [0];
    for (let k = 1; k <= steps; k++) {
      pts.push(at((k / steps) * Math.PI * 2));
      lens.push(lens[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    }
    const count = Math.min(m, Math.floor(lens[steps] / (r * 2.5)));
    for (let j = 0, k = 0; j < count; j++) {
      const want = (j / count) * lens[steps];
      while (lens[k] < want) k++;
      const x = this.r1(pts[k][0]), y = this.r1(pts[k][1]);
      const nx = pts[Math.min(k + 1, steps)], px = pts[Math.max(k - 1, 0)];
      const ang = (Math.atan2(nx[1] - px[1], nx[0] - px[0]) * 180) / Math.PI;
      if (clear && Math.hypot(x - cx, y - cy) < clear) continue; // keep the middle of the flower uncrowded
      if (this.fits(x, y, r, placed)) d += this.beadPath(x, y, r, ang);
    }
    return d;
  }
  // ---- helpers for lines of beads that follow a curve ----
  smooth(pts, per = 18) {
    const out = [], g = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
      for (let k = 0; k < per; k++) {
        const t = k / per, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t2 + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t3)));
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  lens(poly) {
    const l = [0];
    for (let i = 1; i < poly.length; i++) l.push(l[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
    return l;
  }
  // gives a petal edge its soft ruffle
  ruffle(poly, amp, wave) {
    const l = this.lens(poly), L = l[l.length - 1];
    return poly.map((p, i) => {
      const a = poly[Math.max(0, i - 1)], b = poly[Math.min(poly.length - 1, i + 1)];
      const tx = b[0] - a[0], ty = b[1] - a[1], h = Math.hypot(tx, ty) || 1;
      const off = amp * Math.sin((l[i] / wave) * Math.PI * 2) * Math.min(1, Math.sin((l[i] / L) * Math.PI) * 3);
      return [p[0] - (ty / h) * off, p[1] + (tx / h) * off];
    });
  }
  threadOf(poly) { return poly.map((p, i) => (i ? 'L' : 'M') + this.r1(p[0]) + ' ' + this.r1(p[1])).join(''); }
  at(poly, l, s) {
    let i = 1;
    while (i < l.length - 1 && l[i] < s) i++;
    const f = (s - l[i - 1]) / ((l[i] - l[i - 1]) || 1), a = poly[i - 1], b = poly[i];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }
  // beads along a line, one after another with only a hair between them. skips any spot where a bead would touch another.
  walk(poly, r, placed, put, keep = () => true) {
    const l = this.lens(poly), L = l[l.length - 1];
    for (let s = r; s < L;) {
      const p = this.at(poly, l, s), x = this.r1(p[0]), y = this.r1(p[1]);
      if (keep(x, y) && this.fits(x, y, r, placed)) { put(x, y, r, s); s += r * 2 * 1.16; } else s += r * 0.3;
    }
  }
  inside(x, y, poly) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i], b = poly[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // a saw-edged leaf lying flat, from B out to the tip
  leafLines(B, tipX, w, tooth) {
    const dx = tipX - B[0], side = (sg) => {
      const out = [];
      for (let i = 0; i <= 60; i++) {
        const t = i / 60, saw = tooth * ((i % 6) / 6 - 0.5) * Math.min(1, t * 5);
        out.push([B[0] + dx * t, B[1] + (w * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 0.9) + saw) * sg]);
      }
      return out;
    };
    return { edge: side(1).concat(side(-1).reverse()), rib: [B, [tipX, B[1]]] };
  }
  // the outline of a hibiscus with n ruffled petals: one edge per petal, and the point each one starts from
  hibiscus(cx, cy, n, k, radii = [205, 305, 352, 368, 352, 305, 205]) {
    const step = (Math.PI * 2) / n, edges = [], notches = [];
    const fractions = [0, 0.14, 0.32, 0.5, 0.68, 0.86, 1];
    for (let i = 0; i < n; i++) {
      const a0 = -Math.PI / 2 - step / 2 + i * step;
      const pts = radii.map((r, q) => [cx + r * k * Math.cos(a0 + fractions[q] * step), cy + r * k * Math.sin(a0 + fractions[q] * step)]);
      edges.push(this.ruffle(this.smooth(pts), 6 * k, 62 * k));
      notches.push(pts[0]);
    }
    const lines = notches.map((p) => this.smooth([p, [p[0] * 0.55 + cx * 0.45 + 6 * k, p[1] * 0.55 + cy * 0.45 - 6 * k], [cx, cy]]));
    return { edges, lines, outline: edges.flat() };
  }
  // short rays around the center bead, in 3 lengths
  rays(cx, cy, count, from, lens, r, placed, put) {
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) * Math.PI * 2) / count, end = lens[i % 3];
      const ray = [[cx + from * Math.cos(a), cy + from * Math.sin(a)], [cx + end * Math.cos(a), cy + end * Math.sin(a)]];
      this.walk(ray, r, placed, (x, y, radius) => put(x, y, radius, i));
    }
  }
  stemBeads(cx, yTop, len, placed = [], keep = () => true) {
    let d = '';
    const put = (x, y, r) => { d += this.beadPath(x, y, r); };
    const st = [];
    for (let y = yTop + 4; y <= yTop + len; y += 3) st.push([cx + Math.sin(y * 0.05) * 2, y]);
    this.walk(st, 2.5, placed, put, keep);
    const s1 = st[Math.floor(st.length * 0.5)], s2 = st[Math.floor(st.length * 0.72)];
    [[s1, s1[0] + 32], [s2, s2[0] - 32]].forEach(([b, tip]) => {
      const lf = this.leafLines(b, tip, 7.5, 1.6);
      this.walk(lf.edge, 1.9, placed, put, keep);
      this.walk(lf.rib, 1.4, placed, put, keep);
    });
    return d;
  }
  // salina's own hibiscus, traced from their drawing: 5 overlapping petals, without the stamen or leaves.
  // k is its size, deg how far it is turned, per how smooth its lines are.
  tracedHibiscus(cx, cy, k, deg, per = 18) {
    const rad = (deg * Math.PI) / 180, put = (p) => {
      const x = (p[0] - 700) * k, y = (p[1] - 985) * k;
      return [cx + x * Math.cos(rad) - y * Math.sin(rad), cy + x * Math.sin(rad) + y * Math.cos(rad)];
    };
    const n1 = [430, 895], n2 = [672, 740], n3 = [950, 880], n4 = [835, 1185], n5 = [535, 1190];
    const edges = [
      [n1, [412, 800], [435, 695], [495, 652], [570, 660], [640, 695], n2],
      [n2, [735, 672], [820, 630], [890, 640], [935, 700], [972, 775], [962, 840], n3],
      [n3, [1005, 905], [1050, 975], [1060, 1060], [1030, 1150], [960, 1192], [880, 1188], n4],
      [n4, [830, 1250], [770, 1310], [690, 1335], [620, 1320], [570, 1270], n5],
      [n5, [460, 1180], [370, 1140], [310, 1090], [305, 1020], [345, 965], n1]
    ].map((pts) => this.smooth(pts.map(put), per));
    const lines = [[n2, [688, 830]], [n3, [850, 930]], [n4, [790, 1085]], [n5, [620, 1095]], [n1, [565, 955]]].map(([a, b]) => this.smooth([a, b, [700, 985]].map(put), per));
    return { edges, lines, cx, cy };
  }
  // the small hibiscus: mini flowers, create panel and garden. the same flower always comes out the same, so it is only worked out once.
  flowerPaths(f) {
    const stem = f.stemOn !== false, key = [f.count, !!f.innerOn, stem].join();
    this.flowerCache = this.flowerCache || {};
    if (this.flowerCache[key]) return this.flowerCache[key];
    const cx = 60, cy = 58, n = f.count, k = 0.14, placed = [{ x: cx, y: cy, r: 7 }], R = 2.2;
    let centerD = this.ell(cx, cy, 7, 7, 0), petalD = '', innerD = '';
    this.rays(cx, cy, 14, 8.5, [17, 14.5, 12.5], 1.3, placed, (x, y, r) => { centerD += this.beadPath(x, y, r); });
    const putPetal = (x, y, r) => { petalD += this.beadPath(x, y, r); };
    const fl = this.hibiscus(cx, cy, n, k);
    fl.edges.forEach((e) => this.walk(e, R, placed, putPetal));
    fl.lines.forEach((d) => this.walk(d, R, placed, putPetal, (x, y) => Math.hypot(x - cx, y - cy) > 18));
    if (f.innerOn) {
      for (let i = 0; i < n; i++) innerD += this.beadLoop(cx, cy, -Math.PI / 2 + (i / n) * Math.PI * 2, 32, 22, 9, 10, 1.6, 0, placed);
    }
    const stemD = stem ? this.stemBeads(60, 96, 98, placed, (x, y) => !this.inside(x, y, fl.outline)) : '';
    return (this.flowerCache[key] = { petalD, innerD, centerD, stemD, gl: this.gloss(petalD + innerD + centerD + stemD), fvb: stem ? '0 0 120 200' : '0 0 120 120' });
  }
  strandPaths(beads) {
    const hexes = this.palette().map((c) => c[1]);
    const sd = {};
    hexes.forEach((h, i) => { sd['c' + i] = ''; });
    let thread = '', all = '';
    beads.forEach((st, i) => {
      const idx = hexes.indexOf(st[3]);
      const prev = beads[i - 1], next = beads[i + 1];
      const a = prev && prev[4] === st[4] ? prev : st, b = next && next[4] === st[4] ? next : st;
      const bd = this.beadPath(st[0], st[1], st[2], (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI);
      if (idx >= 0) { sd['c' + idx] += bd; all += bd; }
      thread += (prev && prev[4] === st[4] ? 'L' : 'M') + st[0] + ' ' + st[1];
    });
    return { sd, thread, all };
  }
  strandGeom(beads, stemOn) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    beads.forEach((b) => {
      x0 = Math.min(x0, b[0] - b[2] - 2); y0 = Math.min(y0, b[1] - b[2] - 2);
      x1 = Math.max(x1, b[0] + b[2] + 2); y1 = Math.max(y1, b[1] + b[2] + 2);
    });
    let stemD = '';
    if (stemOn) {
      const cx = (x0 + x1) / 2;
      const len = Math.max(70, (y1 - y0) * 0.9);
      stemD = this.stemBeads(cx, y1 - 2, len);
      x0 = Math.min(x0, cx - 36); x1 = Math.max(x1, cx + 36); y1 = y1 + len + 6;
    }
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    return { stemD, vb: this.r1(x0) + ' ' + this.r1(y0) + ' ' + this.r1(w) + ' ' + this.r1(h), w, h, bottom: y1 };
  }
  marker(i) {
    const shapes = [
      ['circle', 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z'],
      ['heart', 'M12 21s-8.5-5.4-8.5-11.2A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.5 3.2C20.5 15.6 12 21 12 21Z'],
      ['triangle', 'M12 3l10 18H2Z'],
      ['star', 'M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8Z'],
      ['square', 'M4 4h16v16H4Z'],
      ['flower', 'M7.5 7.5a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0ZM7.5 16.5a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0ZM3 12a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0ZM12 12a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0Z'],
      ['diamond', 'M12 2l10 10-10 10L2 12Z'],
      ['hexagon', 'M7 3h10l5 9-5 9H7l-5-9Z']
    ];
    const fills = [['berry', '#C2266B'], ['peacock blue', '#1F6FB2'], ['coral', '#E8553D'], ['violet', '#6D3FC0'], ['teal', '#0F9D8F'], ['forest', '#2F5D3A'], ['moss', '#698F3F']];
    const sh = shapes[i % shapes.length], fl = fills[i % fills.length];
    return { shapeD: sh[1], shapeFill: fl[1], markerName: fl[0] + ' ' + sh[0] };
  }
  describe(f) {
    return 'a ' + f.count + '-petal beaded flower in ' + this.colorName(f.petal) + (f.innerOn ? ' with ' + this.colorName(f.inner) + ' inner loops' : '') + ' and a ' + this.colorName(f.center) + ' center' + (f.stemOn !== false ? ', on a beaded stem' : '');
  }
  // ---- shared garden: turn a saved row into a piece, checking every value ----
  fromRow(row) {
    if (!row || typeof row !== 'object') return null;
    const hexes = this.palette().map((c) => c[1]);
    const num = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi;
    // pieces planted before the dark green changed were saved with the old color
    const hex = (h) => (h === '#2A3C24' ? '#2F5D3A' : h);
    const p = row.piece || {};
    const x = Number(row.x), y = Number(row.y);
    if (!num(x, 0, 100) || !num(y, 0, 100)) return null;
    const maker = String(row.maker || '').trim().slice(0, 40);
    if (!maker) return null;
    const site = row.site ? this.cleanUrl(String(row.site)) || '' : '';
    const stemOn = p.stemOn === true;
    const base = { x, y, maker, site, id: row.id };
    if (row.kind === 'flower') {
      if (![p.petal, p.inner, p.center].every((h) => hexes.includes(hex(h)))) return null;
      if (!Number.isInteger(p.count) || p.count < 5 || p.count > 8) return null;
      return { ...base, kind: 'flower', petal: hex(p.petal), inner: hex(p.inner), center: hex(p.center), count: p.count, innerOn: p.innerOn === true, stemOn, w: stemOn ? 110 : 96 };
    }
    if (row.kind === 'strand') {
      if (!Array.isArray(p.beads) || !p.beads.length || p.beads.length > this.maxBeads) return null;
      const beads = [];
      for (const b of p.beads) {
        if (!Array.isArray(b) || !num(b[0], -5000, 5000) || !num(b[1], -5000, 5000) || ![4, 6, 8].includes(b[2]) || !hexes.includes(hex(b[3])) || !num(b[4], 0, 1e9)) return null;
        beads.push([b[0], b[1], b[2], hex(b[3]), b[4]]);
      }
      const g = this.strandGeom(beads, stemOn);
      const k = Math.min(1.5, 150 / Math.max(g.w, g.h));
      return { ...base, kind: 'strand', beads, stemOn, stemD: g.stemD, vb: g.vb, w: Math.max(24, Math.round(g.w * k)) };
    }
    return null;
  }
  toRow(item, id) {
    const piece = item.kind === 'strand'
      ? { beads: item.beads, stemOn: !!item.stemOn }
      : { petal: item.petal, inner: item.inner, center: item.center, count: item.count, innerOn: !!item.innerOn, stemOn: !!item.stemOn };
    return { id, kind: item.kind, piece, x: item.x, y: item.y, maker: item.maker, site: item.site || null };
  }
  newId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));
  }
  maxBeads = 600;
  // shape of the big beads: round, faceted, heart, teardrop, star, flower, rice or cube
  beadShape = 'round';
  crafts = [
    { name: 'metal embossing', color: '#1F6FB2' },
    { name: 'beaded flowers', color: '#EC6A9C' },
    { name: 'beaded hair clips', color: '#6D3FC0' },
    { name: 'beaded bookmarks', color: '#0F9D8F' },
    { name: 'sketchbook', color: '#C2266B' },
  ];
  // one ruffled petal per craft, drawn in a 1000-unit box
  flowerGeo = { cx: 500, cy: 480, n: this.crafts.length, tip: 368, top: 70, H: 900, centerRadius: 55, smallCenterRadius: 40 };
  buildFlowerArt(colors) {
    const { cx, cy, n, tip, centerRadius, smallCenterRadius } = this.flowerGeo, step = (Math.PI * 2) / n;
    const seedD = {};
    colors.forEach((c, i) => { seedD['c' + i] = ''; });
    let s = 0;
    const placed = [{ x: cx, y: cy, r: centerRadius }];
    const putSeed = (x, y, r) => { seedD['c' + ((s * 3 + Math.floor(s / 5)) % colors.length)] += this.beadPath(x, y, r); s++; };
    // leave room for the big bead at each petal tip
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + i * step;
      placed.push({ x: cx + Math.cos(a) * tip, y: cy + Math.sin(a) * tip, r: 27 });
    }
    const fl = this.hibiscus(cx, cy, n, 1, [205, 328, 364, tip, 364, 328, 205]);
    fl.edges.forEach((edge) => this.walk(edge, 7.5, placed, putSeed));
    fl.lines.forEach((line) => this.walk(line, 7.5, placed, putSeed));
    // Lay out each full ray from the active center's edge so its innermost beads follow the same spacing.
    const goldRays = (radius) => {
      const rayCount = 21;
      const rays = Array.from({ length: rayCount }, () => []);
      const nearbyBeads = placed.slice(1);
      this.rays(cx, cy, rayCount, radius + 2.5, [118, 138, 102], 3.6, nearbyBeads, (x, y, r, i) => { rays[i].push([x, y, r]); });
      return rays.map((beads) => {
        if (radius === smallCenterRadius) {
          // A ray stops at the first crossing so it never leaves isolated dots.
          const gap = beads.findIndex(([x, y, r], i) => i > 0 && Math.hypot(x - beads[i - 1][0], y - beads[i - 1][1]) > r * 2.6);
          if (gap !== -1) beads = beads.slice(0, gap);
          if (beads.length < 3) return '';
        }
        return beads.map(([x, y, r]) => this.beadPath(x, y, r)).join('');
      }).join('');
    };
    const ringD = goldRays(centerRadius);
    const smallRingD = goldRays(smallCenterRadius);
    return { seedD, ringD, smallRingD, gl: this.gloss(Object.values(seedD).join('')) };
  }
  // where big bead i sits, in % of the flower box: between the petals when loose, on its petal tip when strung
  // on computers the loose beads lie scattered at the sides, none above or below, so the flower has the whole middle to itself.
  // one for each craft, in the same 1000-unit box as the flower.
  looseAtSides = [[880, 180], [1010, 430], [1000, 690], [15, 650], [95, 235]];
  flowerSpot(i, isStrung) {
    const { cx, cy, n, tip, top, H } = this.flowerGeo;
    const step = (Math.PI * 2) / n;
    const angle = -Math.PI / 2 + (i + (isStrung ? 0 : 0.5)) * step;
    if (!isStrung && window.innerWidth > 820) {
      const [x, y] = this.looseAtSides[i];
      return { x: this.r1(x / 10), y: this.r1(((y - top) / H) * 100) };
    }
    const radius = isStrung ? tip : 450;
    return { x: this.r1((cx + Math.cos(angle) * radius) / 10), y: this.r1(((cy + Math.sin(angle) * radius - top) / H) * 100) };
  }
  beadShapePath(name) {
    let scallop = '';
    for (let k = 0; k <= 5; k++) {
      const a = -Math.PI / 2 + (k % 5) * (Math.PI * 2 / 5);
      const x = this.r1(50 + 34 * Math.cos(a)), y = this.r1(50 + 34 * Math.sin(a));
      scallop += k === 0 ? 'M' + x + ' ' + y : 'A21 21 0 1 1 ' + x + ' ' + y;
    }
    const shapes = {
      round: ['M6 50a44 44 0 1 0 88 0a44 44 0 1 0 -88 0Z', ''],
      faceted: ['M50 5L89 27.5L89 72.5L50 95L11 72.5L11 27.5Z', 'M50 5L50 50M89 27.5L50 50M89 72.5L50 50M50 95L50 50M11 72.5L50 50M11 27.5L50 50'],
      heart: ['M50 90C20 70 6 52 6 34C6 18 18 8 31 8C40 8 46 13 50 20C54 13 60 8 69 8C82 8 94 18 94 34C94 52 80 70 50 90Z', ''],
      teardrop: ['M50 4C66 30 84 46 84 64A34 34 0 0 1 16 64C16 46 34 30 50 4Z', ''],
      star: ['M50 4L61.5 36.5L95.5 37.5L68.5 58.5L78.5 92L50 72L21.5 92L31.5 58.5L4.5 37.5L38.5 36.5Z', ''],
      flower: [scallop + 'Z', 'M42 50a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z'],
      rice: ['M4 50a46 28 0 1 0 92 0a46 28 0 1 0 -92 0Z', ''],
      cube: ['M20 8H80Q92 8 92 20V80Q92 92 80 92H20Q8 92 8 80V20Q8 8 20 8Z', 'M8 8L30 30M92 8L70 30M92 92L70 70M8 92L30 70M30 30H70V70H30Z']
    };
    return shapes[name] || shapes.round;
  }
  onGarden = document.body.getAttribute('data-page') === 'garden';
  staticPage = document.body.getAttribute('data-page') === 'static'; // me!, art and the lost-bead page: their words are in their own files
  onHome = !this.onGarden && !this.staticPage;
  overlaps(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }
  positionHomeFlowers(root) {
    const { width, height, left, top } = root.getBoundingClientRect();
    if (!width || !height) return;
    const phone = width <= 560;
    const canScroll = phone || window.matchMedia('(max-height: 500px) and (pointer: coarse)').matches;
    const labelHeight = phone ? 28 : 36;
    const relativeBox = (el) => {
      const box = el.getBoundingClientRect();
      return { left: box.left - left, right: box.right - left, top: box.top - top, bottom: box.bottom - top };
    };
    const stage = relativeBox(root.querySelector('.stage'));
    const stageWidth = stage.right - stage.left;
    const stageHeight = stage.bottom - stage.top;
    const petals = {
      left: stage.left + stageWidth * 0.08, right: stage.right - stageWidth * 0.08,
      top: stage.top + stageHeight * 0.04, bottom: stage.bottom - stageHeight * 0.12,
    };
    const blocked = [phone ? stage : petals, relativeBox(root.querySelector('.topbar h1'))];
    if (width > 820) {
      // no flower lights up where a loose bead lies, even after it's strung, so none of them move
      this.looseAtSides.forEach(([x, y]) => {
        const bx = stage.left + stageWidth * x / 1000, by = stage.top + stageHeight * (y - this.flowerGeo.top) / this.flowerGeo.H, room = Math.max(24, stageWidth * 0.04);
        blocked.push({ left: bx - room, right: bx + room, top: by - room, bottom: by + room });
      });
    }
    const hint = relativeBox(root.querySelector('.hint'));
    // the string hangs from the top of every page, so no flower lights up on it (on phones they're all under the big flower anyway)
    const stringSvg = root.querySelector('.page-string'), stringBox = stringSvg && relativeBox(stringSvg);
    const stringAreas = phone || !stringBox ? [] : (this.stringLine || []).map(([x, y]) => ({
      left: stringBox.left + x - 5, right: stringBox.left + x + 5, top: stringBox.top + y - 5, bottom: stringBox.top + y + 5,
    }));
    // The buttons are pinned, so anything lower down in their columns would end up underneath them.
    const buttonColumns = [...root.querySelectorAll('.menu summary, .ctrl>button')].map((el) => {
      const box = el.getBoundingClientRect();
      // the menu opens sideways on wider screens, so its column includes room for the links
      const linksWidth = width > 560 && el.matches('.menu summary') ? (width > 680 ? 310 : 280) : 0;
      return { left: box.left - left - 6, right: box.right - left + 6 + linksWidth, top: box.top - 6, bottom: Infinity };
    });
    // Start with the pattern at its usual size, and shrink it only until there is room to light up one flower per craft.
    // on phones the pattern goes by the width alone, so it doesn't jump as the browser's bars come and go while scrolling
    const fullScale = phone ? width / 815 : Math.max(width / 1280, (canScroll ? window.innerHeight : height) / 1400);
    const underPetals = stage.top + stageHeight * 0.847 + 6; // where the lowest petals end
    const bottomSvg = root.querySelector('.bottom-string');
    if (!phone && bottomSvg && this.bottomLine) {
      const b = relativeBox(bottomSvg);
      this.bottomLine.forEach(([x, y]) => stringAreas.push({ left: b.left + x - 5, right: b.left + x + 5, top: b.top + y - 5, bottom: b.top + y + 5 }));
    }
    let layout;
    for (let shrink = 1; shrink >= 0.2; shrink *= 0.96) {
      const scale = fullScale * shrink;
      const size = 144 * scale;
      const offset = phone ? width / 2 - 610 * scale : (width - 1280 * scale) / 2;
      // on phones the whole pattern slides up until a row of two sits right under the petals, with the row of three below it
      let pairRow = 1;
      while ((110 + 250 * pairRow) * scale - size / 2 < underPetals) pairRow += 2;
      const lift = phone ? (110 + 250 * pairRow) * scale - size / 2 - underPetals : 0;
      const labelWidth = Math.max(size, phone ? 68 : Math.min(128, width * 0.14));
      const extraCols = Math.ceil(Math.max(0, offset) / (270 * scale));
      const reach = phone ? underPetals + 5 * 250 * scale : 0; // phones can scroll, so the pattern carries on below the big flower
      const rows = Math.max(6, Math.ceil((Math.max(height, reach) + lift) / (250 * scale)) + 1);
      const flowers = this.backgroundFlowers(extraCols, rows).map(({ id, x: originalX, y: originalY, angle }) => {
        const x = originalX * scale + offset;
        const y = originalY * scale - size / 2 - lift;
        const labelX = Math.max(labelWidth / 2, Math.min(width - labelWidth / 2, x));
        const box = { left: Math.min(x - size * 0.43, labelX - labelWidth / 2), right: Math.max(x + size * 0.43, labelX + labelWidth / 2), top: y, bottom: y + size + labelHeight };
        const fitsWidth = box.left >= 0 && box.right <= width;
        const onCanvas = fitsWidth && box.top >= 0 && (canScroll || box.bottom <= height - 4);
        const clearOfString = !stringAreas.some((area) => this.overlaps(box, area));
        const clearOfFlower = onCanvas && clearOfString && !blocked.some((area) => this.overlaps(box, area));
        return { id, x, y, size, labelWidth, labelOffset: labelX - x, angle, box, onCanvas, clearOfString, clearOfFlower, clearOfHint: !this.overlaps(box, hint), clearOfButtons: !buttonColumns.some((area) => this.overlaps(box, area)) };
      });
      // Use the marked flowers in the original pattern. Choose nearby ones when the viewport crops a spot.
      const targets = [
        ['1:1', petals.left, petals.top], ['1:4', petals.right, petals.top],
        ['2:4', petals.right, (petals.top + petals.bottom) / 2],
        ['3:1', petals.left, petals.bottom], ['3:4', petals.right, petals.bottom],
      ];
      const surrounding = new Set();
      const chosen = [];
      const clearOfChosen = (flower) => !chosen.some((other) => this.overlaps(flower.box, other.box));
      let reservedForLast = false;
      const canSelect = (flower) => flower.clearOfFlower && flower.clearOfButtons && flower.id !== '2:0'
        && !surrounding.has(flower.id) && clearOfChosen(flower) && (flower.clearOfHint || !reservedForLast);
      const select = (flower) => {
        surrounding.add(flower.id);
        chosen.push(flower);
        if (!flower.clearOfHint) reservedForLast = true;
      };
      if (phone) {
        // the big flower leaves no room to scatter on phones, so they light up two and then three, tucked under its petals
        flowers.filter((flower) => flower.onCanvas && flower.y > underPetals - 1)
          .sort((a, b) => a.y - b.y || a.x - b.x)
          .forEach((flower) => { if (surrounding.size < this.crafts.length && clearOfChosen(flower)) select(flower); });
      }
      (phone ? [] : targets).forEach(([id]) => {
        const marked = flowers.find((flower) => flower.id === id && flower.clearOfButtons && flower.clearOfString && (flower.clearOfFlower || (shrink === 1 && width > 820 && flower.onCanvas && !this.overlaps({ ...flower.box, top: flower.y + flower.size }, stage)))
          && clearOfChosen(flower) && (flower.clearOfHint || !reservedForLast));
        if (marked) select(marked);
      });
      (phone ? [] : targets).forEach(([id, x, y]) => {
        if (surrounding.has(id)) return;
        const candidates = flowers.filter(canSelect);
        const distance = (flower) => Math.hypot(flower.x - x, flower.y + flower.size / 2 - y);
        const nearest = candidates.reduce((best, flower) => !best || distance(flower) < distance(best) ? flower : best, null);
        if (nearest) select(nearest);
      });
      if (!layout || surrounding.size > layout.surrounding.size) layout = { flowers, surrounding };
      if (surrounding.size === this.crafts.length) break;
    }
    const { surrounding } = layout;
    // Each flower's outline is only worked out once, for the layout that is used.
    this.flowerShapes ??= new Map();
    const flowers = layout.flowers.map((flower) => {
      if (!this.flowerShapes.has(flower.id)) this.flowerShapes.set(flower.id, this.embossedFlower(72, 72, flower.angle));
      return { ...flower, ...this.flowerShapes.get(flower.id), nearFlower: surrounding.has(flower.id) };
    });
    const reveals = {};
    for (const name of this.state.strung) {
      const choices = this.availableFlowers(flowers, reveals, this.state.strung.length === this.crafts.length, phone);
      const flower = choices.find((item) => item.id === this.state.reveals[name]) || choices[0];
      if (flower) reveals[name] = flower.id;
    }
    const homePatternHeight = canScroll
      ? Math.ceil(Math.max(0, ...flowers.filter((flower) => flower.nearFlower).map((flower) => flower.box.bottom + (phone ? Math.max(76, 164 * width / 393) : 12))))
      : 0;
    this.setState({ homeFlowers: flowers, reveals, homePatternHeight });
  }
  availableFlowers(flowers, reveals, hintHidden, phone = false) {
    const usedIds = new Set(Object.values(reveals));
    const free = flowers.filter((flower) => flower.nearFlower && (hintHidden || phone || flower.clearOfHint) && !usedIds.has(flower.id));
    // on phones the row of three under the hint lights up first, then the two that take the hint's place
    return phone ? free.sort((a, b) => b.y - a.y || a.x - b.x) : free;
  }
  stringBead(name, root) {
    const { strung, homeFlowers, reveals } = this.state;
    if (strung.includes(name)) return;
    const choices = this.availableFlowers(homeFlowers, reveals, strung.length + 1 === this.crafts.length, root.clientWidth <= 560);
    const origin = root.getBoundingClientRect();
    const controls = [...root.querySelectorAll('.menu summary, .menu[open] nav, .ctrl')].map((el) => el.getBoundingClientRect());
    const visible = choices.filter(({ box }) => {
      const screen = { left: box.left + origin.left, right: box.right + origin.left, top: box.top + origin.top, bottom: box.bottom + origin.top };
      return screen.top >= 0 && screen.bottom <= window.innerHeight && !controls.some((control) => this.overlaps(screen, control));
    });
    const pool = visible.length ? visible : choices;
    // on phones they light up in a set order (see availableFlowers)
    const flower = origin.width <= 560 ? choices[0] : pool[Math.floor(Math.random() * pool.length)];
    this.setState({ strung: [...strung, name], reveals: flower ? { ...reveals, [name]: flower.id } : reveals });
  }
  async didMount() {
    this.followBottom();
    if (this.staticPage) { this.followString(); return; }
    if (this.onHome) {
      const root = document.querySelector('[data-root]');
      this.followString();
      this.positionHomeFlowers(root);
      const observer = new ResizeObserver(() => this.positionHomeFlowers(root));
      observer.observe(root);
      observer.observe(root.querySelector('.stage'));
      window.addEventListener('resize', () => this.positionHomeFlowers(root));
      return;
    }
    this.followString();
    // a piece someone started on the homepage and chose to plant
    let carried = null;
    try { carried = JSON.parse(sessionStorage.getItem('salina-carry') || 'null'); sessionStorage.removeItem('salina-carry'); } catch (e) { carried = null; }
    if (carried && (carried.mode === 'flower' || carried.mode === 'string')) {
      const f = carried.flower || {};
      const hexes = this.palette().map((c) => c[1]);
      const okFlower = [f.petal, f.inner, f.center].every((h) => hexes.includes(h)) && Number.isInteger(f.count);
      this.setState({
        ctrlOpen: true, signing: true, signError: '', planted: false, pending: { x: 50, y: 80 },
        mode: carried.mode, stemOn: !!carried.stemOn,
        flower: okFlower ? { petal: f.petal, inner: f.inner, center: f.center, count: f.count, innerOn: !!f.innerOn } : this.state.flower,
        strands: Array.isArray(carried.strands) ? carried.strands.slice(0, this.maxBeads) : []
      });
      const g = document.getElementById('garden');
      if (g) g.scrollIntoView({ block: window.innerWidth < 820 ? 'start' : 'center' });
    }
    const mine = gardenStore.loadMine();
    let shared = [];
    try {
      shared = await gardenStore.loadShared();
    } catch (e) {
      console.warn('could not load the community garden', e);
    }
    const sharedIds = new Set(shared.map((r) => r.id));
    gardenStore.forgetMine(sharedIds);
    const rows = [...shared, ...mine.filter((r) => !sharedIds.has(r.id))];
    const pieces = rows.map((r) => this.fromRow(r)).filter(Boolean);
    this.setState({ garden: [...this.state.garden, ...pieces] });
  }
  state = {
    plantedNote: '', saving: false,
    strung: [], homeFlowers: [], reveals: {}, homePatternHeight: 0, stamps: [], ctrlOpen: false, embossOn: false, placingSwirl: false, shape: 'Freestyle', size: 2.5,
    mode: 'flower', part: 'petal', planted: false,
    strands: [], beadColor: '#1F6FB2', beadSize: 6, stringMulti: false, stringNote: '', stemOn: false,
    signing: false, pending: { x: 50, y: 80 }, makerName: '', makerSite: '', signError: '',
    flower: { petal: '#EC6A9C', inner: '#F6C1CF', center: '#F2A71B', count: 6, innerOn: true },
    // your own starter flowers could go here, e.g. { kind: 'flower', petal: '#1F6FB2', ... }
    garden: [],
  };
  pressing = false;
  gDrag = false;
  strokeId = 0;
  beadCount = 0;
  stampPath(st, prev) {
    const x = st[0], y = st[1], r = st[2];
    if (st[3] === 'Freestyle') {
      const w = r * 0.6;
      let line = this.circlePath(x, y, w);
      if (prev && prev[3] === 'Freestyle' && prev[4] === st[4]) {
        const dx = x - prev[0], dy = y - prev[1];
        const len = Math.hypot(dx, dy) || 1;
        // not rounded to whole pixels, so the thinnest lines stay even
        const nx = (-dy / len) * w, ny = (dx / len) * w;
        line += 'M' + (prev[0] + nx) + ' ' + (prev[1] + ny) + 'L' + (x + nx) + ' ' + (y + ny) + 'L' + (x - nx) + ' ' + (y - ny) + 'L' + (prev[0] - nx) + ' ' + (prev[1] - ny) + 'Z';
      }
      return line;
    }
    return this.circlePath(x, y, r);
  }
  addStamp(x, y) {
    const { stamps, size, shape } = this.state;
    const last = stamps[stamps.length - 1];
    const gap = shape === 'Freestyle' ? 6 : size * 3;
    if (last && last[4] === this.strokeId && Math.hypot(last[0] - x, last[1] - y) < gap) return;
    this.setState({ stamps: [...stamps, [x, y, size, shape, this.strokeId]].slice(-1200) });
  }
  nextColor() {
    if (!this.state.stringMulti) return this.state.beadColor;
    const list = this.multiColors();
    this.beadCount += 1;
    return list[this.beadCount % list.length];
  }
  addBead(x, y) {
    const { strands, beadSize } = this.state;
    const last = strands[strands.length - 1];
    if (last && last[4] === this.strokeId && Math.hypot(last[0] - x, last[1] - y) < beadSize * 2 + 1) return;
    this.setState({ strands: [...strands, [x, y, beadSize, this.nextColor(), this.strokeId]].slice(-1500), stringNote: '', planted: false });
  }
  stampPoint(e) {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const scale = rect.width / el.offsetWidth || 1;
    return [Math.round((e.clientX - rect.left) / scale), Math.round((e.clientY - rect.top) / scale)];
  }
  placeSwirl(x, y) {
    const { stamps, size } = this.state;
    const stroke = ++this.strokeId;
    const swirl = Array.from({ length: 37 }, (_, step) => {
      const angle = step * 0.45;
      const radius = step * 1.6;
      return [Math.round(x + radius * Math.cos(angle)), Math.round(y + radius * Math.sin(angle)), size, 'Freestyle', stroke];
    });
    this.setState({ stamps: [...stamps, ...swirl].slice(-1200), placingSwirl: false });
  }
  addPadBead(e) {
    const rect = (e.currentTarget.querySelector("svg") || e.currentTarget).getBoundingClientRect(); // the drawing area inside the dashed border
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 292);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * (this.padH || 200));
    if (x < 2 || y < 2 || x > 290 || y > 198) return;
    this.addBead(x, y);
  }
  setPendingFromEvent(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(96, Math.max(4, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(98, Math.max(12, ((e.clientY - rect.top) / rect.height) * 100));
    this.setState({ pending: { x: this.r1(x), y: this.r1(y) } });
  }
  currentPiece() {
    const { mode, flower, strands, stemOn } = this.state;
    if (mode === 'string') {
      if (!strands.length) return null;
      const g = this.strandGeom(strands, stemOn);
      const k = Math.min(1.5, 150 / Math.max(g.w, g.h));
      return { kind: 'strand', beads: strands, stemOn, stemD: g.stemD, vb: g.vb, w: Math.max(24, Math.round(g.w * k)) };
    }
    return { kind: 'flower', ...flower, stemOn, w: stemOn ? 110 : 96 };
  }
  renderVals() {
    const craftCount = this.crafts.length;
    const colors = ['#C2266B', '#E8553D', '#F2A71B', '#EC6A9C', '#0F9D8F', '#1F6FB2', '#6D3FC0'];
    const art = this.flowerArt || (this.flowerArt = this.buildFlowerArt(colors));
    const [beadShapeD, beadFacetD] = this.beadShapePath(this.beadShape);
    const s = this.state;
    const { strung, stamps, ctrlOpen, embossOn, placingSwirl, shape, size, mode, part, planted, flower, garden, strands, beadColor, beadSize, stringMulti, signing, stemOn, pending } = s;
    const allStrung = strung.length === craftCount;
    // on phones the last two light up where the hint was, so it steps away when the fourth bead is strung
    const hintHidden = allStrung || (window.innerWidth <= 560 && strung.length >= craftCount - 1);
    const centerRadius = allStrung ? this.flowerGeo.centerRadius : this.flowerGeo.smallCenterRadius;
    const ringD = allStrung ? art.ringD : art.smallRingD;
    const embossing = ctrlOpen && mode === 'emboss' && embossOn;
    const isEmbossBackground = (target) => !target.closest('button, a, p, h1, h2, h3, input, label, .panel, .ctrl, .garden-plot, .menu');
    const setFlower = (patch) => this.setState({ flower: { ...flower, ...patch }, planted: false });
    const partNames = { petal: 'petals', inner: 'inner loops', center: 'center' };
    const pvPaths = this.flowerPaths({ ...flower, stemOn });
    const pv = { ...flower, ...pvPaths, pw: stemOn ? 67 : 112 };
    const page = this.strandPaths(strands);
    let sp = { has: false, none: true, sd: {}, gl: {}, thread: '', stemD: '', padH: 200, label: 'bead drawing area. draw in here to string beads' };
    if (strands.length) {
      const g = this.strandGeom(strands, stemOn);
      const k = Math.min(1.5, 100 / Math.max(g.w, g.h));
      sp = { has: true, none: false, sd: page.sd, gl: this.gloss(page.all + g.stemD), thread: page.thread, stemD: g.stemD, padH: stemOn ? Math.min(320, Math.max(200, Math.ceil(g.bottom))) : 200, label: 'preview: a strung bead design of ' + strands.length + ' beads' + (stemOn ? ', on a beaded stem' : '') };
    }
    this.padH = sp.padH; // the drawing box grows downward to fit a stem
    const isSigning = signing && mode !== 'emboss';
    const piece = isSigning ? this.currentPiece() : null;
    let pd = { isFlower: false, isStrand: false, x: 50, y: 80, boxW: 1, sd: {}, gl: {} };
    if (piece) {
      const base = { x: pending.x, y: pending.y, wPct: this.r1(piece.w / 7.68) };
      if (piece.kind === 'strand') {
        const p = this.strandPaths(piece.beads);
        pd = { ...base, isStrand: true, isFlower: false, sd: p.sd, gl: this.gloss(p.all + piece.stemD), thread: p.thread, stemD: piece.stemD, vb: piece.vb };
      } else {
        pd = { ...base, isStrand: false, isFlower: true, sd: {}, ...piece, ...this.flowerPaths(piece), x: pending.x, y: pending.y, wPct: this.r1(piece.w / 7.68) };
      }
    }
    const revealedFlowers = new Map(this.crafts.map((craft) => [s.reveals[craft.name], craft]).filter(([id]) => id));
    const seg = (selected) => ({ bg: selected ? '#2F5D3A' : 'transparent', fg: selected ? '#F2E8CF' : '#2F5D3A' });
    return {
      patternD: this.onGarden ? (this.patternD ??= this.buildPattern()) : '',
      pressD: stamps.map((st, i) => this.stampPath(st, stamps[i - 1])).join(''),
      gardenString: s.gardenString || { thread: '', beads: [], gl: {} },
      page, sp, pv, pd,
      art, centerRadius, ringD, ringGl: this.gloss(ringD), beadShapeD, beadFacetD,
      flowerTop: this.flowerGeo.top,
      flowerHeight: this.flowerGeo.H,
      flowerCenterY: this.r1((this.flowerGeo.cy - this.flowerGeo.top) / this.flowerGeo.H * 100),
      homeFlowers: s.homeFlowers.map((flower) => {
        const craft = revealedFlowers.get(flower.id);
        return craft ? {
          ...flower, ...craft, revealed: true,
          href: 'art.html#' + craft.name.replace(/ /g, '-'),
          centerColor: craft.color === '#F2A71B' ? '#C2266B' : '#F2A71B',
        } : { ...flower, revealed: false };
      }),
      revealedCraft: strung.length ? strung[strung.length - 1] + ' revealed' : '',
      allStrung,
      hintHidden,
      bottomString: s.bottomString ? (hintHidden ? s.bottomString.plain : s.bottomString.besideWords) : { thread: '', beads: [], gl: {} },
      homePatternHeight: s.homePatternHeight,
      pickGl: this.gloss(this.ell(50, 50, 44, 44, 0)),
      ctrlOpen, embossOn, embossing, placingSwirl, size, planted, stemOn,
      embossMode: mode === 'emboss',
      flowerMode: mode === 'flower',
      stringMode: mode === 'string',
      isSigning,
      onHome: this.onHome,
      appPage: !this.staticPage,
      pageString: !this.onGarden, // the garden has its own, behind its titles
      siteName: this.onGarden ? 'salina’s' : 'salina', // only the garden says salina's, so it reads on into community garden
      onGarden: this.onGarden,
      homeCurrent: this.onGarden ? 'false' : 'page',
      signSpace: isSigning ? "45vh" : "0px",
      notSigning: !signing,
      hasPending: !!piece,
      gCursor: piece ? 'crosshair' : 'var(--leaf-cursor)',
      gTouch: piece ? 'none' : 'auto',
      modes: [['flower', 'flower'], ['string', 'freestyle'], ['emboss', 'emboss']].map(([id, label]) => ({
        label, selected: id === mode, ...seg(id === mode),
        pick: () => this.setState({ mode: id, embossOn: id === mode && embossOn, placingSwirl: false, signing: false, signError: '', stringNote: '' })
      })),
      onLabel: embossOn ? 'embossing is on' : 'embossing is off',
      onBg: embossOn ? '#2F5D3A' : 'transparent',
      onFg: embossOn ? '#F2E8CF' : '#2F5D3A',
      addLabel: placingSwirl ? 'cancel swirl' : shape === 'Freestyle' ? 'draw a swirl for me' : 'press a dot for me',
      shapes: [['Freestyle', 'freestyle'], ['Dots', 'dots']].map(([id, label]) => ({
        label, selected: id === shape, ...seg(id === shape),
        pick: () => this.setState({ shape: id, placingSwirl: false })
      })),
      previewLabel: 'preview: ' + this.describe({ ...flower, stemOn }),
      parts: [['petal', 'petals'], ['inner', 'inner'], ['center', 'center']].map(([id, label]) => ({
        label, selected: id === part, ...seg(id === part),
        pick: () => this.setState({ part: id })
      })),
      swatchGroupLabel: 'bead color for the ' + partNames[part],
      swatches: this.palette().map(([name, hex]) => {
        const selected = flower[part] === hex && (part !== 'inner' || flower.innerOn);
        return {
          name, hex, selected,
          ring: selected ? '0 0 0 2px #FBF7EA, 0 0 0 4px #2F5D3A' : 'none',
          pick: () => setFlower(part === 'inner' ? { inner: hex, innerOn: true } : { [part]: hex })
        };
      }),
      petalCountLabel: flower.count + ' petals',
      fewer: () => setFlower({ count: Math.max(5, flower.count - 1) }),
      more: () => setFlower({ count: Math.min(8, flower.count + 1) }),
      innerOn: flower.innerOn,
      innerLabel: flower.innerOn ? 'inner loops: on' : 'inner loops: off',
      toggleInner: () => setFlower({ innerOn: !flower.innerOn }),
      stemLabel: stemOn ? 'stem added' : 'add a stem',
      stemBg: stemOn ? '#2F5D3A' : 'transparent',
      stemFg: stemOn ? '#F2E8CF' : '#2F5D3A',
      toggleStem: () => this.setState({ stemOn: !stemOn, planted: false }),
      colorModes: [[false, 'one color'], [true, 'multicolor']].map(([multi, label]) => ({
        label, selected: multi === stringMulti, ...seg(multi === stringMulti),
        pick: () => this.setState({ stringMulti: multi })
      })),
      stringSwatches: this.palette().map(([name, hex]) => {
        const selected = !stringMulti && hex === beadColor;
        return {
          name, hex, selected,
          ring: selected ? '0 0 0 2px #FBF7EA, 0 0 0 4px #2F5D3A' : 'none',
          pick: () => this.setState({ beadColor: hex, stringMulti: false })
        };
      }),
      beadSizes: [['small', 4], ['medium', 6], ['large', 8]].map(([label, r]) => ({
        label, selected: r === beadSize, ...seg(r === beadSize),
        pick: () => this.setState({ beadSize: r })
      })),
      addLoop: (e) => {
        this.strokeId += 1;
        const cx = Math.round(50 + Math.random() * 192);
        const cy = Math.round(50 + Math.random() * 100);
        const n = Math.floor((Math.PI * 2 * 40) / (beadSize * 2 + 1));
        const loop = [];
        for (let j = 0; j <= n; j++) {
          const a = (j / n) * Math.PI * 2;
          loop.push([Math.round(cx + 40 * Math.cos(a)), Math.round(cy + 40 * Math.sin(a)), beadSize, this.nextColor(), this.strokeId]);
        }
        this.setState({ strands: [...strands, ...loop].slice(-1500), stringNote: '', planted: false });
      },
      undoStrand: () => {
        const lastStroke = strands.length ? strands[strands.length - 1][4] : null;
        this.setState({ strands: strands.filter((st) => st[4] !== lastStroke) });
      },
      clearStrands: () => this.setState({ strands: [] }),
      padDown: (e) => {
        this.padDrawing = true;
        this.strokeId += 1;
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* not needed */ }
        this.addPadBead(e);
      },
      padMove: (e) => { if (this.padDrawing) this.addPadBead(e); },
      padUp: () => { this.padDrawing = false; },
      hasStringNote: !!s.stringNote,
      stringNote: s.stringNote,
      startSign: (e) => {
        if (mode === 'string' && !strands.length) { this.setState({ stringNote: 'string a few beads first' }); return; }
        if (mode === 'string' && strands.length > this.maxBeads) { this.setState({ stringNote: 'that is a lot of beads! undo a few (under ' + this.maxBeads + ') to plant it' }); return; }
        if (!this.onGarden) {
          try { sessionStorage.setItem('salina-carry', JSON.stringify({ mode, flower, strands, stemOn })); } catch (err) { /* storage blocked */ }
          window.location.href = new URL('garden.html', siteFolder).href;
          return;
        }
        this.setState({ signing: true, signError: '', planted: false, pending: { x: 50, y: 80 } });
        const g = e.currentTarget.ownerDocument.getElementById('garden');
        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (g && g.scrollIntoView) g.scrollIntoView({ block: window.innerWidth < 820 ? 'start' : 'center', behavior: reduce ? 'auto' : 'smooth' });
      },
      cancelSign: () => this.setState({ signing: false, signError: '' }),
      gDown: (e) => {
        if (!piece) return;
        this.gDrag = true;
        this.setPendingFromEvent(e);
      },
      gMove: (e) => {
        if (!piece || !this.gDrag) return;
        this.setPendingFromEvent(e);
      },
      gUp: () => { this.gDrag = false; },
      pendingKey: (e) => {
        const step = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
        if (!step) return;
        e.preventDefault();
        this.setState({ pending: { x: Math.min(96, Math.max(4, pending.x + step[0])), y: Math.min(98, Math.max(12, pending.y + step[1])) } });
      },
      makerName: s.makerName,
      makerSite: s.makerSite,
      setMakerName: (e) => this.setState({ makerName: e.target.value, signError: '' }),
      setMakerSite: (e) => this.setState({ makerSite: e.target.value, signError: '' }),
      hasSignError: !!s.signError,
      signError: s.signError,
      confirmPlant: async () => {
        if (s.saving) return;
        const name = s.makerName.trim();
        if (!name) { this.setState({ signError: 'add your name to plant it' }); return; }
        const site = this.cleanUrl(s.makerSite);
        if (site === null || (site && site.length > 200)) { this.setState({ signError: "that website doesn't look right. fix it or leave it empty" }); return; }
        const item = this.currentPiece();
        if (!item) return;
        const planted = { ...item, x: pending.x, y: pending.y, maker: name.slice(0, 40), site };
        const row = this.toRow(planted, this.newId());
        this.setState({ saving: true, signError: '' });
        let note;
        try {
          await gardenStore.plant(row);
          note = 'planted!';
        } catch (e) {
          console.warn('could not plant', e);
          this.setState({ saving: false, signError: "the garden couldn't take it just now. try again in a moment" });
          return;
        }
        gardenStore.rememberMine(row);
        this.setState({ garden: [...this.state.garden, { ...planted, id: row.id }], planted: true, plantedNote: note, saving: false, signing: false, signError: '', strands: mode === 'string' ? [] : this.state.strands });
      },
      plantedNote: s.plantedNote,
      submitLabel: s.saving ? 'planting…' : 'submit',
      gardenCount: garden.length + (garden.length === 1 ? ' flower' : ' flowers'),
      countWord: garden.length === 1 ? 'flower' : 'flowers',
      countDigits: String(garden.length).split('').map((ch, i) => {
        const looks = [
          { bg: '#6D3FC0', fg: '#2F5D3A', font: "'Abril Fatface', serif", weight: 400, size: '64px', rot: '-4deg', pad: '7px 13px 9px', clip: 'polygon(4% 0, 97% 5%, 100% 93%, 0 100%)' },
          { bg: '#2A7FB5', fg: '#6D3FC0', font: "'Lora', serif", weight: 700, size: '64px', rot: '3deg', pad: '8px 14px', clip: 'polygon(0 7%, 100% 0, 95% 100%, 5% 93%)' },
          { bg: '#E39A12', fg: '#2F5D3A', font: "'Young Serif', serif", weight: 400, size: '64px', rot: '-2deg', pad: '7px 13px 8px', clip: 'polygon(6% 3%, 100% 0, 97% 96%, 0 100%)' },
          { bg: '#C2275F', fg: '#C2266B', font: "'Abril Fatface', serif", weight: 400, size: '64px', rot: '5deg', pad: '8px 13px', clip: 'polygon(0 0, 94% 6%, 100% 100%, 3% 92%)' }
        ];
        return { ch, ...looks[(i + Number(ch)) % looks.length] };
      }),
      garden: garden.map((g, i) => {
        const mark = this.marker(i);
        const markerSide = g.x > 50 ? 'left' : 'right';
        const base = { ...g, ...mark, markerSide, wPct: this.r1(g.w / 7.68) };
        if (g.kind === 'strand') {
          const p = this.strandPaths(g.beads);
          return { ...base, isStrand: true, isFlower: false, sd: p.sd, gl: this.gloss(p.all + (g.stemD || '')), thread: p.thread, label: 'a strung bead design of ' + g.beads.length + ' beads' + (g.stemOn ? ' on a beaded stem' : '') + ', made by ' + g.maker + ', marked with a ' + mark.markerName };
        }
        return { ...base, isStrand: false, isFlower: true, sd: {}, thread: '', vb: '0 0 1 1', ...this.flowerPaths(g), label: this.describe(g) + ', made by ' + g.maker + ', marked with a ' + mark.markerName };
      }),
      hasMakers: garden.length > 0,
      noMakers: garden.length === 0,
      makers: garden.map((g, i) => ({ n: i + 1, ...this.marker(i), name: g.maker, url: g.site, hasUrl: !!g.site, noUrl: !g.site })),
      toggleCtrl: () => this.setState({ ctrlOpen: !ctrlOpen, embossOn: false, placingSwirl: false }),
      toggleOn: () => this.setState({ embossOn: !embossOn }),
      changeSize: (e) => this.setState({ size: Number(e.target.value) }),
      addOne: (e) => {
        if (shape === 'Freestyle') {
          this.setState({ placingSwirl: !placingSwirl });
          return;
        }
        const root = e.currentTarget.closest('[data-root]');
        this.strokeId += 1;
        const startX = Math.round(Math.random() * root.offsetWidth);
        const startY = Math.round(Math.random() * root.offsetHeight);
        this.addStamp(startX, startY);
      },
      undo: () => {
        const lastStroke = stamps.length ? stamps[stamps.length - 1][4] : null;
        this.setState({ stamps: stamps.filter((st) => st[4] !== lastStroke) });
      },
      clearAll: () => this.setState({ stamps: [] }),
      clickBackground: (e) => {
        if (placingSwirl && isEmbossBackground(e.target)) this.placeSwirl(...this.stampPoint(e));
      },
      startPress: (e) => {
        if (!embossing || placingSwirl || e.button !== 0 || e.target.closest('.garden') || !isEmbossBackground(e.target)) return;
        this.pressing = true;
        this.strokeId += 1;
        this.addStamp(...this.stampPoint(e));
      },
      movePress: (e) => {
        if (!embossing || !this.pressing) return;
        if (window.getSelection) window.getSelection().removeAllRanges();
        this.addStamp(...this.stampPoint(e));
      },
      endPress: () => { this.pressing = false; },
      beads: this.crafts.map(({ name, color }, i) => {
        const isStrung = strung.includes(name);
        const p = this.flowerSpot(i, isStrung);
        return {
          name, selected: isStrung,
          aria: isStrung ? name + ', strung on the flower' : 'a loose bead, ' + (i + 1) + ' of ' + craftCount + '. string it',
          x: p.x, y: p.y, gl: this.gloss(this.ell(50, 50, 44, 44, 0)),
          w: 7,
          fill: color,
          ring: 'none',
          pick: (e) => this.stringBead(name, e.currentTarget.closest('[data-root]'))
        };
      })
    };
  }
}

// load the shared layout (layout.html), then draw the page. found from this file, so it works from addresses like /a/b/c too.
const siteFolder = new URL('../', document.currentScript.src);
fetch(new URL('layout.html', siteFolder)).then((res) => res.text()).then((html) => {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  mountTemplate(Component, tpl, document.getElementById('app'));
});
