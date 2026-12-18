/**
 * Zentrale Schema-Definition der lokalen Datenbank.
 * Alle Module öffnen dieselbe Datenbank mit derselben Version.
 * Siehe docs/DATENMODELL.md, Abschnitt 3.
 */
export const DB_NAME = 'juniorteam-demo';
export const SCHEMA_VERSION = 1;

/** Stores mit Schlüssel und Indizes (Stand Schema-Version 1). */
export const STORES = {
  meta: { keyPath: 'key' },
  profiles: { keyPath: 'id' },
  challengeResults: {
    keyPath: 'id',
    indexes: [
      ['byProfileChallenge', ['profileId', 'challengeId']],
      ['byPerformedAt', 'performedAt'],
    ],
  },
  teamContributions: {
    keyPath: 'id',
    indexes: [
      ['byTeamChallenge', 'teamChallengeId'],
      ['byProfile', 'profileId'],
    ],
  },
  teamStatus: { keyPath: 'teamChallengeId' },
  collectedContributions: {
    keyPath: 'id',
    indexes: [['byTeamChallenge', 'teamChallengeId']],
  },
  trainingSessions: {
    keyPath: 'id',
    indexes: [
      ['byProfileStarted', ['profileId', 'startedAt']],
      ['byStatus', 'status'],
    ],
  },
  earnedBadges: {
    keyPath: 'id',
    indexes: [['byProfileBadge', ['profileId', 'badgeId'], { unique: true }]],
  },
  settings: { keyPath: 'key' },
};

/** Stores mit Synchronisationsfeldern (id, profileId, rev, updatedAt, deviceId, deleted). */
export const SYNCED_STORES = ['profiles', 'challengeResults', 'teamContributions', 'trainingSessions', 'earnedBadges'];

/** Stores, die in einer Sicherung enthalten sind (meta bleibt gerätebezogen). */
export const BACKUP_STORES = [...SYNCED_STORES, 'teamStatus', 'collectedContributions', 'settings'];

/** Stores, deren Datensätze einem Profil gehören. */
export const PROFILE_OWNED_STORES = ['challengeResults', 'teamContributions', 'trainingSessions', 'earnedBadges'];
