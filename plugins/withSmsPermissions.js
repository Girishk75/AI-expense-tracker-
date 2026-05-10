const { withAndroidManifest } = require('@expo/config-plugins');

function addPermission(manifest, name) {
  if (!manifest['uses-permission']) manifest['uses-permission'] = [];
  const exists = manifest['uses-permission'].some((p) => p.$?.['android:name'] === name);
  if (!exists) manifest['uses-permission'].push({ $: { 'android:name': name } });
}

function addReceiver(application) {
  if (!application.receiver) application.receiver = [];
  const exists = application.receiver.some(
    (r) => r.$?.['android:name'] === '.SmsListenerModule'
  );
  if (!exists) {
    application.receiver.push({
      $: {
        'android:name': '.SmsListenerModule',
        'android:enabled': 'true',
        'android:exported': 'true',
      },
      'intent-filter': [
        {
          $: { 'android:priority': '999' },
          action: [{ $: { 'android:name': 'android.provider.Telephony.SMS_RECEIVED' } }],
        },
      ],
    });
  }
}

module.exports = function withSmsPermissions(config) {
  return withAndroidManifest(config, async (config) => {
    const manifest = config.modResults.manifest;
    addPermission(manifest, 'android.permission.READ_SMS');
    addPermission(manifest, 'android.permission.RECEIVE_SMS');

    const application = manifest.application?.[0];
    if (application) addReceiver(application);

    return config;
  });
};
