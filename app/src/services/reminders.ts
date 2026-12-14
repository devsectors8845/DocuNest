import * as Notifications from 'expo-notifications';

// Local reminders work without Cloud Functions — the MVP fallback.
// Cloud Functions (Phase 1.5) will mirror these via FCM for users who rarely open the app.
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: true }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleLocalReminders(docId: string, title: string, expiryDate: number): Promise<void> {
  try {
    await requestNotificationPermission();
    const days = [90, 30, 7, 1];
    for (const d of days) {
      const triggerDate = new Date(expiryDate - d * 86_400_000);
      if (triggerDate.getTime() <= Date.now()) continue;
      await Notifications.scheduleNotificationAsync({
        content: { title: 'DocuNest — Renewal reminder', body: `${title} expires in ${d} days. Open your Renewal Playbook.` },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
        identifier: `${docId}-${d}`,
      });
    }
  } catch (e) {
    // Notifications unavailable (web / denied) — do not crash the save flow.
    // eslint-disable-next-line no-console
    console.log('[DocuNest] local reminders unavailable:', e);
  }
}

export async function cancelReminders(docId: string): Promise<void> {
  try {
    for (const d of [90, 30, 7, 1]) {
      await Notifications.cancelScheduledNotificationAsync(`${docId}-${d}`);
    }
  } catch { /* ignore */ }
}
