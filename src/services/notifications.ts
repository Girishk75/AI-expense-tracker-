import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: true,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Default',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
    await Notifications.setNotificationChannelAsync('budget-alerts', {
      name: 'Budget Alerts',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleWeeklySummary(totalSpent: number, currencySymbol: string): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Weekly Spending Summary',
      body: `You spent ${currencySymbol}${totalSpent.toFixed(2)} this week. Tap to see details.`,
      data: { type: 'weekly_summary' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
      weekday: 1, // Sunday
      hour: 9,
      minute: 0,
    },
  });
}

export async function scheduleBudgetAlert(categoryId: string, percentage: number): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `Budget Alert — ${percentage}% used`,
      body: percentage >= 100
        ? 'You have exceeded your budget for this category!'
        : `You've used ${percentage}% of your budget in this category.`,
      data: { type: 'budget_alert', categoryId },
      channelId: 'budget-alerts',
    },
    trigger: null, // immediate
  });
}

export async function scheduleNewSmsImportNotification(pendingCount: number): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'New bank transactions detected',
      body: `${pendingCount} transaction${pendingCount > 1 ? 's' : ''} ready to review.`,
      data: { type: 'sms_import', pendingCount },
      badge: pendingCount,
    },
    trigger: null,
  });
}

export async function clearAllNotifications(): Promise<void> {
  await Notifications.dismissAllNotificationsAsync();
  await Notifications.setBadgeCountAsync(0);
}
