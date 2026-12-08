// Where the sun is over Daejeon right now, drawn on the route's arc.
// Sunrise and sunset follow the NOAA approximation used by SunCalc.
(function () {
  var LAT = 36.35, LNG = 127.38, rad = Math.PI / 180;
  var dayMs = 864e5, J1970 = 2440588, J2000 = 2451545, J0 = 0.0009, e = rad * 23.4397;

  function sunTimes(date) {
    var lw = rad * -LNG, phi = rad * LAT;
    var d = date.valueOf() / dayMs - 0.5 + J1970 - J2000;
    var n = Math.round(d - J0 - lw / (2 * Math.PI));
    var ds = J0 + lw / (2 * Math.PI) + n;
    var M = rad * (357.5291 + 0.98560028 * ds);
    var C = rad * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
    var L = M + C + rad * 102.9372 + Math.PI;
    var dec = Math.asin(Math.sin(e) * Math.sin(L));
    var noon = J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
    var w = Math.acos((Math.sin(rad * -0.833) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec)));
    var set = J2000 + J0 + (w + lw) / (2 * Math.PI) + n + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
    var rise = noon - (set - noon);
    var toDate = function (j) { return new Date((j + 0.5 - J1970) * dayMs); };
    return { rise: toDate(rise), set: toDate(set) };
  }

  var fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", hour12: false });
  var sun = document.getElementById("sun");
  var caption = document.getElementById("sun-caption");
  if (!sun || !caption) return;

  function draw() {
    var now = new Date();
    var t = sunTimes(now);
    var f = (now - t.rise) / (t.set - t.rise);
    var times = "sunrise " + fmt.format(t.rise) + " · sunset " + fmt.format(t.set);
    if (f >= 0 && f <= 1) {
      var x = 40 + 920 * f, y = 320 - 260 * Math.sin(Math.PI * f);
      sun.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")");
      sun.style.display = "";
      caption.textContent = "The dot is the sun over Daejeon now. Today: " + times + " (KST)";
    } else {
      sun.style.display = "none";
      caption.textContent = "The sun is down over Daejeon. Today: " + times + " (KST)";
    }
    caption.hidden = false;
  }
  draw();
  setInterval(draw, 60000);
})();

// A line across the five hours at the time of day in Daejeon, 06:00 to 19:00.
(function () {
  var line = document.getElementById("now");
  var label = document.getElementById("now-label");
  var list = document.querySelector(".hours");
  if (!line || !label || !list) return;
  var HOURS = [6, 9, 12, 16, 19];
  var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", hour12: false });

  function draw() {
    var hm = parts.format(new Date());
    var h = +hm.slice(0, 2) + +hm.slice(3, 5) / 60;
    if (h < HOURS[0] || h > HOURS[HOURS.length - 1]) { line.style.display = "none"; return; }
    var i = 0;
    while (i < HOURS.length - 2 && h > HOURS[i + 1]) i++;
    var f = (i + (h - HOURS[i]) / (HOURS[i + 1] - HOURS[i]) + 0.5) / HOURS.length;
    var cs = getComputedStyle(list);
    var pl = parseFloat(cs.paddingLeft), w = list.clientWidth - pl - parseFloat(cs.paddingRight);
    var pic = list.querySelector(".pic");
    line.style.left = (pl + w * f).toFixed(1) + "px";
    line.style.height = pic.offsetHeight + "px";
    line.classList.toggle("flip", f > 0.75);
    label.textContent = "Now " + hm;
    line.style.display = "";
  }
  draw();
  setInterval(draw, 60000);
  window.addEventListener("resize", draw);
})();
