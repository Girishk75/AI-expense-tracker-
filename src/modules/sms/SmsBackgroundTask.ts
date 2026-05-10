import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import { runSmsImport } from './SmsImportService';

export const SMS_BACKGROUND_TASK = 'SMS_IMPORT_BACKGROUND_TASK';

TaskManager.defineTask(SMS_BACKGROUND_TASK, async () => {
  try {
    const count = await runSmsImport();
    return count > 0
      ? BackgroundFetch.BackgroundFetchResult.NewData
      : BackgroundFetch.BackgroundFetchResult.NoData;
  } catch {
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});

export async function registerSmsBackgroundTask(): Promise<void> {
  const status = await BackgroundFetch.getStatusAsync();
  if (status === BackgroundFetch.BackgroundFetchStatus.Restricted ||
      status === BackgroundFetch.BackgroundFetchStatus.Denied) {
    return;
  }
  const isRegistered = await TaskManager.isTaskRegisteredAsync(SMS_BACKGROUND_TASK);
  if (!isRegistered) {
    await BackgroundFetch.registerTaskAsync(SMS_BACKGROUND_TASK, {
      minimumInterval: 15 * 60, // 15 minutes
      stopOnTerminate: false,
      startOnBoot: true,
    });
  }
}

export async function unregisterSmsBackgroundTask(): Promise<void> {
  const isRegistered = await TaskManager.isTaskRegisteredAsync(SMS_BACKGROUND_TASK);
  if (isRegistered) {
    await BackgroundFetch.unregisterTaskAsync(SMS_BACKGROUND_TASK);
  }
}
