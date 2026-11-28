import { Alert } from 'react-native';
import * as Updates from 'expo-updates';
import { t } from './i18n';

// Over-the-air updates (EAS Update). Publishing with
//   npm run update -- --message "What changed"
// sends new JavaScript to every installed preview app; no new APK is needed unless the
// native side changed (new native package, permission, plugin or app version - see
// runtimeVersion in app.json).

let checking = false;
let ready = false; // a newer update is downloaded and waiting for a restart
let asked = false; // only ask once per app start

// manual: true when started from Settings, so "you're up to date" is shown too
export async function checkForAppUpdate({ manual = false } = {}) {
  if (__DEV__ || !Updates.isEnabled) {
    if (manual) Alert.alert(t('Updates'), t('Updates are only available in installed builds.'));
    return;
  }
  if (checking || (asked && !manual)) return;
  checking = true;
  try {
    if (!ready) {
      const { isAvailable } = await Updates.checkForUpdateAsync();
      if (!isAvailable) {
        if (manual) Alert.alert(t('Updates'), t('You have the latest version.'));
        return;
      }
      const { isNew } = await Updates.fetchUpdateAsync();
      ready = isNew;
    }
    if (!ready) return;
    asked = true;
    Alert.alert(
      t('New version ready'),
      t('Restart BaseMaster to get the latest fixes and features.'),
      [
        { text: t('Later'), style: 'cancel' },
        { text: t('Restart now'), onPress: () => Updates.reloadAsync().catch(() => {}) },
      ],
    );
  } catch (error) {
    // Offline, or the update server can't be reached: try again next time
    if (manual) Alert.alert(t('Updates'), t('Could not check for updates. Check your connection and try again.'));
    console.log('Update check skipped:', error?.message);
  } finally {
    checking = false;
  }
}

// Which code is running, for the version line in Settings
export function runningUpdate() {
  if (!Updates.isEnabled || Updates.isEmbeddedLaunch || !Updates.updateId) {
    return t('built-in');
  }
  const when = Updates.createdAt
    ? Updates.createdAt.toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
    : Updates.updateId.slice(0, 8);
  return t('update {when}', { when });
}
