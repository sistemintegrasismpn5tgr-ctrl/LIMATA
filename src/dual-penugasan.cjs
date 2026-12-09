'use strict';
const activities = Object.freeze(['piket','rapat','panitia','pengawas','pengganti','rutin']);
function eligible(settings, activity, fallback) {
  if (!activities.includes(activity)) throw new Error('Jenis kegiatan tidak dikenal');
  const value = settings && Object.prototype.hasOwnProperty.call(settings, activity) ? settings[activity] : undefined;
  return typeof value === 'boolean' ? value : fallback === true;
}
if (typeof module !== 'undefined' && module.exports) module.exports = { activities, eligible };
