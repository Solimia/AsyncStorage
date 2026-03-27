import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// 🔐 Дозвіл + канал
export async function setupNotifications() {
  if (Device.isDevice) {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== "granted") {
      alert("Немає доступу до нотифікацій!");
    }
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      sound: "notification.wav",
    });
  }

  // 🔘 Дії
  await Notifications.setNotificationCategoryAsync("task-actions", [
    {
      identifier: "COMPLETE",
      buttonTitle: "Complete ✅",
    },
    {
      identifier: "DELETE",
      buttonTitle: "Delete ❌",
      options: { isDestructive: true },
    },
  ]);
}

// ⏰ Запланува


// ❌ Скасувати
export async function cancelTaskNotification(id?: string) {
  if (id) {
    await Notifications.cancelScheduledNotificationAsync(id);
  }
}