const {
  withAndroidManifest,
  withAndroidStyles,
} = require('@expo/config-plugins');

const DEPRECATED_EDGE_TO_EDGE_STYLE_ITEMS = new Set([
  'android:statusBarColor',
  'android:navigationBarColor',
  'android:navigationBarDividerColor',
  'android:windowLayoutInDisplayCutoutMode',
]);

/**
 * Resolves Google Play Console Android 15 & Android 16 UX recommendations:
 * 1. Android 15 Edge-to-Edge: removes deprecated XML theme items
 *    (`android:statusBarColor`, `android:navigationBarColor`, etc.) from AppTheme
 *    so Android 15+ system edge-to-edge runs without deprecated parameter warnings.
 * 2. Android 16 Large Screens: removes `android:screenOrientation` lock and sets
 *    `android:resizeableActivity="true"` so foldables & tablets resize smoothly.
 */
function withAndroidPlayCompliance(config) {
  // 1. Strip deprecated edge-to-edge XML parameters from res/values/styles.xml
  config = withAndroidStyles(config, (modConfig) => {
    const styles = modConfig.modResults?.resources?.style;
    if (Array.isArray(styles)) {
      for (const style of styles) {
        if (Array.isArray(style.item)) {
          style.item = style.item.filter(
            (item) => !DEPRECATED_EDGE_TO_EDGE_STYLE_ITEMS.has(item?.$?.name)
          );
        }
      }
    }
    return modConfig;
  });

  // 2. Remove screen orientation restriction & explicitly enable large-screen resizability
  config = withAndroidManifest(config, (modConfig) => {
    const application = modConfig.modResults?.manifest?.application?.[0];
    const activities = application?.activity;
    if (Array.isArray(activities)) {
      for (const activity of activities) {
        if (activity?.$) {
          delete activity.$['android:screenOrientation'];
          activity.$['android:resizeableActivity'] = 'true';
        }
      }
    }
    return modConfig;
  });

  return config;
}

module.exports = withAndroidPlayCompliance;
