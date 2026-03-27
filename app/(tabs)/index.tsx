import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import {
  cancelTaskNotification,
  setupNotifications,
} from "../services/notifications";

type Task = {
  id: string;
  title: string;
  deadline: number;
  completed?: boolean;
  notificationId?: string;
};

const STORAGE_KEY = "TASKS";

export default function HomeScreen() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);

  // 🔔 init
  useEffect(() => {
    setupNotifications();
    loadTasks();

    const sub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const taskId =
          response.notification.request.content.data.taskId;
        const action = response.actionIdentifier;

        if (action === "COMPLETE") {
          setTasks((prev) =>
            prev.map((t) =>
              t.id === taskId ? { ...t, completed: true } : t
            )
          );
        }

        if (action === "DELETE") {
          setTasks((prev) =>
            prev.filter((t) => t.id !== taskId)
          );
        }
      }
    );

    return () => sub.remove();
  }, []);

  // 💾 авто-збереження
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const loadTasks = async () => {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (data) setTasks(JSON.parse(data));
  };

  const saveTasks = async (tasks: Task[]) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  };

  // ➕ додати
  const addTask = async () => {
    if (!task.trim()) return;

    const deadline = Date.now() + 60000; // ⏰ 1 хв (для тесту)

    const newTask: Task = {
      id: Date.now().toString(),
      title: task,
      deadline,
    };

  };

  // ❌ видалити
  const deleteTask = async (id: string) => {
    const t = tasks.find((x) => x.id === id);

    await cancelTaskNotification(t?.notificationId);

    setTasks(tasks.filter((x) => x.id !== id));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📝 To-Do</Text>

      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Нове завдання..."
          value={task}
          onChangeText={setTask}
          style={styles.input}
        />

        <TouchableOpacity style={styles.addButton} onPress={addTask}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.task}
            onPress={() => deleteTask(item.id)}
          >
            <Text
              style={[
                styles.taskText,
                item.completed && styles.completed,
              ]}
            >
              {item.title}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f5f7fb" },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 20 },

  inputContainer: { flexDirection: "row", marginBottom: 15 },

  input: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
  },

  addButton: {
    marginLeft: 10,
    backgroundColor: "#4CAF50",
    width: 50,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
  },

  addButtonText: { color: "#fff", fontSize: 24 },

  task: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },

  taskText: { fontSize: 16 },

  completed: {
    textDecorationLine: "line-through",
    color: "gray",
  },
});