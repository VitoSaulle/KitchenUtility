import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';

interface Utility {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  screen?: keyof RootStackParamList;
  disabled?: boolean;
}

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const utilities: Utility[] = [
    {
      id: 'portions',
      title: 'Calcola Porzioni Cotte',
      description: 'Converti le porzioni da crudo a cotto',
      icon: '🍝',
      color: '#FF6B6B',
      screen: 'PortionsCalculator',
    },
    {
      id: 'timer',
      title: 'Timer Cucina',
      description: 'Timer multipli per la cottura',
      icon: '⏰',
      color: '#4ECDC4',
      screen: 'KitchenTimer',
    },
    {
      id: 'converter',
      title: 'Impasto Pizza',
      description: 'Calcola ingredienti per pizza in teglia',
      icon: '🍕',
      color: '#45B7D1',
      screen: 'PizzaDoughCalculator',
    },
    {
      id: 'recipes',
      title: 'Piadine',
      description: 'Calcola ingredienti per piadine',
      icon: '🫓',
      color: '#96CEB4',
      screen: 'PiadinaCalculator',
    },
  ];

  const handleUtilityPress = (utility: Utility) => {
    if (!utility.disabled && utility.screen) {
      navigation.navigate(utility.screen);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#FF6B6B" />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🍳 Utility Cucina</Text>
        <Text style={styles.headerSubtitle}>La tua assistente personale in cucina</Text>
      </View>
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.utilitiesContainer}>
          {utilities.map((utility) => (
            <TouchableOpacity
              key={utility.id}
              style={[
                styles.utilityCard,
                { backgroundColor: utility.color },
                utility.disabled && styles.disabledCard,
              ]}
              onPress={() => handleUtilityPress(utility)}
              activeOpacity={utility.disabled ? 1 : 0.8}
            >
              <Text style={styles.utilityIcon}>{utility.icon}</Text>
              <Text style={styles.utilityTitle}>{utility.title}</Text>
              <Text style={styles.utilityDescription}>{utility.description}</Text>
              
              {utility.disabled && (
                <View style={styles.disabledOverlay}>
                  <Text style={styles.disabledText}>Presto disponibile</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
        
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            💡 Suggerimento: Tocca una utility per iniziare!
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
    opacity: 0.9,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  utilitiesContainer: {
    paddingTop: 25,
    paddingBottom: 20,
  },
  utilityCard: {
    borderRadius: 20,
    padding: 25,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 6,
    position: 'relative',
    overflow: 'hidden',
  },
  utilityIcon: {
    fontSize: 40,
    textAlign: 'center',
    marginBottom: 15,
  },
  utilityTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 8,
  },
  utilityDescription: {
    fontSize: 14,
    color: 'white',
    textAlign: 'center',
    opacity: 0.9,
  },
  disabledCard: {
    opacity: 0.6,
  },
  disabledOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  disabledText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  footer: {
    paddingVertical: 20,
    paddingHorizontal: 10,
  },
  footerText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    fontStyle: 'italic',
  },
});

export default HomeScreen;