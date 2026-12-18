/**
 * Pfade relativ zur App-Wurzel. Die App funktioniert dadurch unter jeder
 * Adresse, z. B. https://server/ oder https://server/sgm/juniorteam-spielerportal/.
 */
export const APP_ROOT = new URL('../../', import.meta.url);

export function appUrl(path = '') {
  return new URL(path, APP_ROOT).href;
}
