/*
 * Demo-Uhr (nur in der Demo-Version): verschiebt die Zeit der App, damit man
 * Wochen und Monate in Sekunden durchspielen kann. Wird als normales Skript
 * vor den App-Modulen geladen. Startpunkt: Saisonbeginn 05.01.2027, 08:00 Uhr.
 */
(function () {
  var KEY = 'jtdemo-offset';
  var RealDate = window.Date;
  var stored = window.localStorage.getItem(KEY);
  var offset = stored === null ? new RealDate(2027, 0, 5, 8, 0, 0).getTime() - RealDate.now() : Number(stored);
  if (stored === null) window.localStorage.setItem(KEY, String(offset));

  function DemoDate() {
    var args = Array.prototype.slice.call(arguments);
    if (!(this instanceof DemoDate)) return new RealDate(RealDate.now() + offset).toString();
    if (args.length === 0) return new RealDate(RealDate.now() + offset);
    return new (Function.prototype.bind.apply(RealDate, [null].concat(args)))();
  }
  DemoDate.prototype = RealDate.prototype;
  DemoDate.now = function () { return RealDate.now() + offset; };
  DemoDate.parse = RealDate.parse;
  DemoDate.UTC = RealDate.UTC;
  Object.defineProperty(DemoDate, Symbol.hasInstance, { value: function (x) { return x instanceof RealDate; } });
  window.Date = DemoDate;

  window.__demoClock = {
    now: function () { return RealDate.now() + offset; },
    /** Setzt die Uhr dauerhaft auf einen Zeitpunkt (ms). */
    set: function (ms) { offset = ms - RealDate.now(); window.localStorage.setItem(KEY, String(offset)); },
    /** Setzt die Uhr nur vorübergehend (ohne Speichern). */
    setTemporary: function (ms) { offset = ms - RealDate.now(); },
    restore: function () { offset = Number(window.localStorage.getItem(KEY)); },
    reset: function () { window.localStorage.removeItem(KEY); },
  };
})();

/* Demo-Mitspieler für Challenge-Duelle (Kartenwert relativ zum eigenen Wert). */
window.JT_DEMO_TEAMMATES = [
  { nick: 'BOMBER', avatar: 'rakete', delta: 9 },
  { nick: 'KOBRA', avatar: 'symbol-hai', delta: 5 },
  { nick: 'NINJA', avatar: 'symbol-ninja', delta: 2 },
  { nick: 'FLITZER', avatar: 'symbol-komet', delta: 0 },
  { nick: 'WAND', avatar: 'symbol-drache', delta: -4 },
  { nick: 'DIAMANT', avatar: 'symbol-diamant', delta: -7 },
];
