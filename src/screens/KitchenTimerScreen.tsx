import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  Modal,
  Platform,
  Vibration,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';

// Configura come gestire le notifiche quando l'app è aperta
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

interface Timer {
  id: string;
  name: string;
  totalSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
  isFinished: boolean;
}

const KitchenTimerScreen: React.FC = () => {
  const [timers, setTimers] = useState<Timer[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newTimerName, setNewTimerName] = useState('');
  const [newTimerMinutes, setNewTimerMinutes] = useState('');
  const [newTimerSeconds, setNewTimerSeconds] = useState('');

  const intervalRefs = useRef<{ [key: string]: NodeJS.Timeout }>({});

  // Presets comuni per la cucina
  const timerPresets = [
    { name: 'Pasta', minutes: 8, seconds: 0, icon: '🍝' },
    { name: 'Uova sode', minutes: 10, seconds: 0, icon: '🥚' },
    { name: 'Pizza (forno)', minutes: 12, seconds: 0, icon: '🍕' },
    { name: 'Riso', minutes: 18, seconds: 0, icon: '🍚' },
    { name: 'Pane (lievitazione)', minutes: 60, seconds: 0, icon: '🍞' },
    { name: 'Bistecca', minutes: 3, seconds: 0, icon: '🥩' },
  ];

  useEffect(() => {
    setupNotifications();
    
    // Cleanup degli intervalli quando il componente viene smontato
    return () => {
      Object.values(intervalRefs.current).forEach(clearInterval);
    };
  }, []);

  const setupNotifications = async () => {
    try {
      // Richiedi permessi per le notifiche
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        Alert.alert(
          'Permessi Notifiche', 
          'Per sentire l\'allarme del timer, abilita le notifiche nelle impostazioni del telefono.'
        );
        return;
      }

      // Configura il canale di notifiche per Android (importante per il suono!)
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('timer-alarms', {
          name: 'Timer Allarmi',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
          sound: 'default', // Usa il suono di notifica predefinito
          enableVibrate: true,
          showBadge: true,
        });
      }
    } catch (error) {
      console.log('Errore setup notifiche:', error);
    }
  };

  const triggerAlarm = async (timerName: string) => {
    try {
      // 1. Vibrazione immediata
      Vibration.vibrate([0, 1000, 500, 1000, 500, 1000]);
      
      // 2. Notifica push con suono
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '⏰ TIMER FINITO!',
          body: `🍳 ${timerName} è pronto! Controlla subito la cottura.`,
          sound: 'default', // Suono di sistema
          priority: Notifications.AndroidNotificationPriority.MAX,
          vibrate: [0, 250, 250, 250], // Pattern vibrazione
          categoryIdentifier: 'timer-alarm',
          data: { timerName },
        },
        trigger: null, // Notifica immediata
        identifier: `timer-${timerName}-${Date.now()}`,
      });

      // 3. Alert nell'app come backup (senza suono, solo per controllo)
      setTimeout(() => {
        Alert.alert(
          '🚨 TIMER FINITO!',
          `⏰ ${timerName} è pronto!\n\nHai ricevuto una notifica con suono.`,
          [
            {
              text: 'OK',
              onPress: () => {
                Vibration.cancel();
              },
            },
          ]
        );
      }, 500); // Piccolo delay per dare priorità alla notifica
    } catch (error) {
      console.log('Errore trigger allarme:', error);
      // Fallback: solo vibrazione e alert
      Vibration.vibrate([0, 1000, 500, 1000]);
      Alert.alert('⏰ TIMER FINITO!', `${timerName} è pronto!`);
    }
  };

  const createTimer = (name: string, minutes: number, seconds: number) => {
    const totalSeconds = minutes * 60 + seconds;
    
    if (totalSeconds <= 0) {
      Alert.alert('Errore', 'Inserisci un tempo valido');
      return;
    }

    const newTimer: Timer = {
      id: Date.now().toString(),
      name: name || 'Timer',
      totalSeconds,
      remainingSeconds: totalSeconds,
      isRunning: false,
      isFinished: false,
    };

    setTimers(prev => [...prev, newTimer]);
    setModalVisible(false);
    setNewTimerName('');
    setNewTimerMinutes('');
    setNewTimerSeconds('');
  };

  const createPresetTimer = (preset: typeof timerPresets[0]) => {
    createTimer(preset.name, preset.minutes, preset.seconds);
  };

  const startTimer = (id: string) => {
    setTimers(prev => prev.map(timer => 
      timer.id === id ? { ...timer, isRunning: true, isFinished: false } : timer
    ));

    intervalRefs.current[id] = setInterval(() => {
      setTimers(prev => prev.map(timer => {
        if (timer.id === id && timer.isRunning) {
          const newRemainingSeconds = timer.remainingSeconds - 1;
          
          if (newRemainingSeconds <= 0) {
            // Timer finito
            clearInterval(intervalRefs.current[id]);
            delete intervalRefs.current[id];
            
            // Trigger allarme con vibrazione e notifica
            triggerAlarm(timer.name);
            
            return {
              ...timer,
              remainingSeconds: 0,
              isRunning: false,
              isFinished: true,
            };
          }
          
          return { ...timer, remainingSeconds: newRemainingSeconds };
        }
        return timer;
      }));
    }, 1000);
  };

  const pauseTimer = (id: string) => {
    setTimers(prev => prev.map(timer => 
      timer.id === id ? { ...timer, isRunning: false } : timer
    ));
    
    if (intervalRefs.current[id]) {
      clearInterval(intervalRefs.current[id]);
      delete intervalRefs.current[id];
    }
  };

  const resetTimer = (id: string) => {
    pauseTimer(id);
    setTimers(prev => prev.map(timer => 
      timer.id === id ? { 
        ...timer, 
        remainingSeconds: timer.totalSeconds, 
        isRunning: false,
        isFinished: false,
      } : timer
    ));
  };

  const deleteTimer = (id: string) => {
    pauseTimer(id);
    setTimers(prev => prev.filter(timer => timer.id !== id));
  };

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getTimerProgress = (timer: Timer): number => {
    return ((timer.totalSeconds - timer.remainingSeconds) / timer.totalSeconds) * 100;
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Sezione Preset */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🚀 Timer Rapidi</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetsContainer}>
            {timerPresets.map((preset, index) => (
              <TouchableOpacity
                key={index}
                style={styles.presetCard}
                onPress={() => createPresetTimer(preset)}
              >
                <Text style={styles.presetIcon}>{preset.icon}</Text>
                <Text style={styles.presetName}>{preset.name}</Text>
                <Text style={styles.presetTime}>{preset.minutes}m</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Timer Attivi */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>⏱️ Timer Attivi ({timers.length})</Text>
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => setModalVisible(true)}
            >
              <Text style={styles.addButtonText}>+ Personalizzato</Text>
            </TouchableOpacity>
          </View>

          {timers.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>Nessun timer attivo</Text>
              <Text style={styles.emptyStateSubtext}>Usa i preset o crea un timer personalizzato</Text>
            </View>
          ) : (
            timers.map((timer) => (
              <View key={timer.id} style={[
                styles.timerCard,
                timer.isFinished && styles.finishedTimerCard,
                timer.isRunning && styles.runningTimerCard,
              ]}>
                <View style={styles.timerHeader}>
                  <Text style={styles.timerName}>{timer.name}</Text>
                  <TouchableOpacity 
                    style={styles.deleteButton}
                    onPress={() => deleteTimer(timer.id)}
                  >
                    <Text style={styles.deleteButtonText}>✕</Text>
                  </TouchableOpacity>
                </View>
                
                <Text style={[
                  styles.timerTime,
                  timer.isFinished && styles.finishedTime,
                  timer.isRunning && styles.runningTime,
                ]}>
                  {formatTime(timer.remainingSeconds)}
                </Text>
                
                {/* Barra di progresso */}
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill, 
                      { width: `${getTimerProgress(timer)}%` },
                      timer.isFinished && styles.finishedProgress,
                    ]} 
                  />
                </View>
                
                <View style={styles.timerControls}>
                  {!timer.isRunning ? (
                    <TouchableOpacity 
                      style={[styles.controlButton, styles.startButton]}
                      onPress={() => startTimer(timer.id)}
                      disabled={timer.isFinished}
                    >
                      <Text style={styles.controlButtonText}>
                        {timer.isFinished ? '✅ Finito' : '▶️ Start'}
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity 
                      style={[styles.controlButton, styles.pauseButton]}
                      onPress={() => pauseTimer(timer.id)}
                    >
                      <Text style={styles.controlButtonText}>⏸️ Pausa</Text>
                    </TouchableOpacity>
                  )}
                  
                  <TouchableOpacity 
                    style={[styles.controlButton, styles.resetButton]}
                    onPress={() => resetTimer(timer.id)}
                  >
                    <Text style={styles.controlButtonText}>🔄 Reset</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Modal per nuovo timer */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>⏰ Nuovo Timer</Text>
            
            <View style={styles.modalInputGroup}>
              <Text style={styles.modalLabel}>Nome Timer</Text>
              <TextInput
                style={styles.modalInput}
                value={newTimerName}
                onChangeText={setNewTimerName}
                placeholder="es. Verdure al vapore"
                placeholderTextColor="#999"
              />
            </View>
            
            <View style={styles.timeInputRow}>
              <View style={styles.timeInputGroup}>
                <Text style={styles.modalLabel}>Minuti</Text>
                <TextInput
                  style={styles.timeInput}
                  value={newTimerMinutes}
                  onChangeText={setNewTimerMinutes}
                  placeholder="0"
                  keyboardType="numeric"
                  placeholderTextColor="#999"
                />
              </View>
              
              <View style={styles.timeInputGroup}>
                <Text style={styles.modalLabel}>Secondi</Text>
                <TextInput
                  style={styles.timeInput}
                  value={newTimerSeconds}
                  onChangeText={setNewTimerSeconds}
                  placeholder="0"
                  keyboardType="numeric"
                  placeholderTextColor="#999"
                />
              </View>
            </View>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Annulla</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.createButton]}
                onPress={() => createTimer(
                  newTimerName, 
                  parseInt(newTimerMinutes) || 0, 
                  parseInt(newTimerSeconds) || 0
                )}
              >
                <Text style={styles.createButtonText}>Crea Timer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  section: {
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  presetsContainer: {
    paddingVertical: 10,
  },
  presetCard: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 15,
    marginRight: 12,
    alignItems: 'center',
    minWidth: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  presetIcon: {
    fontSize: 30,
    marginBottom: 8,
  },
  presetName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  presetTime: {
    fontSize: 12,
    color: '#666',
  },
  addButton: {
    backgroundColor: '#4ECDC4',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  emptyState: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 40,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  timerCard: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  runningTimerCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#4ECDC4',
  },
  finishedTimerCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B6B',
    backgroundColor: '#FFF5F5',
  },
  timerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  timerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  deleteButton: {
    backgroundColor: '#FF6B6B',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  timerTime: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 15,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  runningTime: {
    color: '#4ECDC4',
  },
  finishedTime: {
    color: '#FF6B6B',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    marginBottom: 20,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4ECDC4',
    borderRadius: 4,
  },
  finishedProgress: {
    backgroundColor: '#FF6B6B',
  },
  timerControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  controlButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    minWidth: 100,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#4ECDC4',
  },
  pauseButton: {
    backgroundColor: '#FF9500',
  },
  resetButton: {
    backgroundColor: '#95A5A6',
  },
  controlButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 25,
    margin: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalInputGroup: {
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#555',
    marginBottom: 8,
  },
  modalInput: {
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
  },
  timeInputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  timeInputGroup: {
    flex: 0.45,
  },
  timeInput: {
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 0.45,
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#95A5A6',
  },
  createButton: {
    backgroundColor: '#4ECDC4',
  },
  cancelButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  createButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default KitchenTimerScreen;