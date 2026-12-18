/**
 * Regeln zum Zusammenführen von Datensätzen (Import, später Synchronisation).
 * Reine Logik, in Node testbar. Siehe docs/DATENMODELL.md, Abschnitt 5.
 */

/** Schlüssel eines Datensatzes je Store. */
export function keyOf(storeName, record) {
  if (storeName === 'teamStatus') return record.teamChallengeId;
  if (storeName === 'settings') return record.key;
  return record.id;
}

/**
 * Ist `incoming` neuer als `existing`?
 * Reihenfolge: höheres rev, dann späteres updatedAt, dann höhere deviceId
 * (deterministisch, damit alle Geräte zum gleichen Ergebnis kommen).
 */
export function isNewer(incoming, existing) {
  if ((incoming.rev || 0) !== (existing.rev || 0)) return (incoming.rev || 0) > (existing.rev || 0);
  if ((incoming.updatedAt || '') !== (existing.updatedAt || '')) return (incoming.updatedAt || '') > (existing.updatedAt || '');
  return (incoming.deviceId || '') > (existing.deviceId || '');
}

/**
 * Entscheidet für einen einzelnen Datensatz, was beim Zusammenführen passiert.
 * @returns {'neu'|'aktualisiert'|'unveraendert'}
 */
export function decide(storeName, incoming, existing) {
  if (!existing) return 'neu';
  if (storeName === 'settings') return 'unveraendert'; // Einstellungen des Geräts bleiben
  if (storeName === 'teamStatus') {
    return (incoming.statusAt || '') > (existing.statusAt || '') ? 'aktualisiert' : 'unveraendert';
  }
  return isNewer(incoming, existing) ? 'aktualisiert' : 'unveraendert';
}

/**
 * Plant das Zusammenführen einer Liste gegen den vorhandenen Bestand.
 * @param {Map<string, object>} existingByKey
 */
export function planMerge(storeName, incomingList, existingByKey) {
  const plan = { toPut: [], neu: 0, aktualisiert: 0, unveraendert: 0 };
  for (const incoming of incomingList) {
    const result = decide(storeName, incoming, existingByKey.get(keyOf(storeName, incoming)));
    plan[result]++;
    if (result !== 'unveraendert') plan.toPut.push(incoming);
  }
  return plan;
}
