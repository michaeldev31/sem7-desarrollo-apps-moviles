import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Text, TextInput, TouchableOpacity, FlatList, Alert, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

// para guardar las tareas localmente
const STORAGE_KEY = '@todoapp_tasks_v1';

export default function App() {
 
  const [text, setText] = useState('');
  const [tasks, setTasks] = useState([]);
  const [message, setMessage] = useState('');

  // cargar al montar tareass
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setTasks(JSON.parse(raw));
      } catch (e) {
        console.log('Error cargando tareas:', e);
      }
    })();
  }, []);

  // guardar tareas que cambian y update del mensaje
  useEffect(() => {
    (async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      } catch (e) {
        console.log('Error guardando tareas:', e);
      }
    })();

    const total = tasks.length;
    if (total === 0) setMessage('No tienes tareas por ahora');
    else if (total > 5) setMessage('Demasiadas tareas pendientes');
    else setMessage(`Tienes ${total} ${total === 1 ? 'tarea' : 'tareas'}`);
  }, [tasks]);

  // agregattarea
  const addTask = () => {
    const value = text.trim();
    if (!value) {
      Alert.alert('Tarea vacía', 'Escribe algo antes de agregar.');
      return;
    }
    const newTask = { id: Date.now().toString(), text: value, completed: false };
    setTasks((prev) => [newTask, ...prev]);
    setText('');
    Keyboard.dismiss();
  };

  // alternar con completada
  const toggleComplete = (id) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  // eliminar una taarea y confirmar
  const deleteTask = (id) => {
    Alert.alert('Eliminar tarea', '¿Eliminar esta tarea?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => setTasks((prev) => prev.filter((t) => t.id !== id)) },
    ]);
  };

  // eliminar todas las tareas completadas
  const clearCompleted = () => {
    const completedCount = tasks.filter((t) => t.completed).length;
    if (completedCount === 0) {
      Alert.alert('Nada que eliminar', 'No hay tareas completadas.');
      return;
    }
    Alert.alert('Eliminar completadas', `Eliminar ${completedCount} tareas completadas?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => setTasks((prev) => prev.filter((t) => !t.completed)) },
    ]);
  };

  
  const renderItem = ({ item }) => (
    <View className="flex-row items-center justify-between py-2">
      <TouchableOpacity className="px-2" onPress={() => toggleComplete(item.id)}>
        <Text className={`text-xl ${item.completed ? 'text-green-600' : 'text-gray-400'}`}>{item.completed ? '✓' : '○'}</Text>
      </TouchableOpacity>

      <Text className={`flex-1 ml-3 ${item.completed ? 'line-through text-gray-400' : 'text-black'}`}>{item.text}</Text>

      <TouchableOpacity className="px-2" onPress={() => deleteTask(item.id)}>
        <Text className="text-red-600 font-bold">Eliminar</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 px-5 bg-white">
      <View className="mt-6">
        <Text className="text-2xl font-black mt-4">Mis tareas por hacer</Text>
        <Text className={`${tasks.length > 5 ? 'text-red-600' : 'text-gray-600'} mt-2`}>{message}</Text>
      </View>

      <View className="flex-row items-center mt-5 w-full">
        <TextInput
          value={text}
          onChangeText={setText}
          className="border border-gray-300 rounded-lg p-3 flex-1 mr-4"
          placeholder="Agregar una nueva tarea"
          onSubmitEditing={addTask}
        />
        <TouchableOpacity className="bg-blue-800 rounded-lg h-12 px-6 justify-center items-center" onPress={addTask}>
          <Text className="text-white font-bold text-lg">Agregar</Text>
        </TouchableOpacity>
      </View>

      <View className="mt-6 flex-1">
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <View className="h-px bg-gray-200 my-2" />}
          ListEmptyComponent={() => <Text className="text-gray-500 mt-4">No hay tareas, agrega una.</Text>}
        />
      </View>

      <View className="flex-row justify-between items-center py-3">
        <Text className="text-sm text-gray-500">Guardado localmente</Text>
        <TouchableOpacity onPress={clearCompleted} className="px-4 py-2 rounded bg-red-100">
          <Text className="text-red-600 font-semibold">Eliminar completadas</Text>
        </TouchableOpacity>
      </View>

      <StatusBar style="auto" />
    </SafeAreaView>
  );
}
