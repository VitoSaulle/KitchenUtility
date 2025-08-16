import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface CalculatedPortion {
  rawAmount: number;
  cookedAmount: number;
}

const PortionsCalculatorScreen: React.FC = () => {
  const [rawPortions, setRawPortions] = useState<string[]>(['']);
  const [totalCooked, setTotalCooked] = useState<string>('');
  const [results, setResults] = useState<CalculatedPortion[]>([]);
  const [calculatedTotalRaw, setCalculatedTotalRaw] = useState<number>(0);

  const addPortion = () => {
    setRawPortions([...rawPortions, '']);
  };

  const removePortion = (index: number) => {
    if (rawPortions.length > 1) {
      const newPortions = rawPortions.filter((_, i) => i !== index);
      setRawPortions(newPortions);
      
      // Ricalcola il totale crudo
      const portions = newPortions
        .map(portion => parseFloat(portion))
        .filter(portion => !isNaN(portion) && portion > 0);
      
      const total = portions.reduce((sum, portion) => sum + portion, 0);
      setCalculatedTotalRaw(total);
    }
  };

  const updatePortion = (index: number, value: string) => {
    const newPortions = [...rawPortions];
    newPortions[index] = value;
    setRawPortions(newPortions);
    
    // Calcola automaticamente il totale crudo
    const portions = newPortions
      .map(portion => parseFloat(portion))
      .filter(portion => !isNaN(portion) && portion > 0);
    
    const total = portions.reduce((sum, portion) => sum + portion, 0);
    setCalculatedTotalRaw(total);
  };

  const calculatePortions = () => {
    // Validazione input
    const totalCookedNum = parseFloat(totalCooked);
    
    if (!totalCookedNum || totalCookedNum <= 0) {
      Alert.alert('Errore', 'Inserisci un valore valido per il totale cotto');
      return;
    }

    const portions = rawPortions
      .map(portion => parseFloat(portion))
      .filter(portion => !isNaN(portion) && portion > 0);

    if (portions.length === 0) {
      Alert.alert('Errore', 'Inserisci almeno una porzione valida');
      return;
    }

    const totalRawNum = portions.reduce((sum, portion) => sum + portion, 0);
    
    if (totalRawNum <= 0) {
      Alert.alert('Errore', 'La somma delle porzioni deve essere maggiore di zero');
      return;
    }

    performCalculation(portions, totalRawNum, totalCookedNum);
  };

  const performCalculation = (portions: number[], totalRawNum: number, totalCookedNum: number) => {
    // Rapporto di conversione crudo -> cotto
    const conversionRatio = totalCookedNum / totalRawNum;

    const calculatedResults: CalculatedPortion[] = portions.map(rawAmount => ({
      rawAmount,
      cookedAmount: Math.round(rawAmount * conversionRatio * 10) / 10, // Arrotonda a 1 decimale
    }));

    setResults(calculatedResults);
  };

  const reset = () => {
    setRawPortions(['']);
    setTotalCooked('');
    setResults([]);
    setCalculatedTotalRaw(0);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          
          {/* Sezione totali */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📏 Totale di Riferimento</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Totale da cotto (g)</Text>
              <TextInput
                style={styles.input}
                value={totalCooked}
                onChangeText={setTotalCooked}
                placeholder="es. 400"
                keyboardType="numeric"
                placeholderTextColor="#999"
              />
            </View>

            {calculatedTotalRaw > 0 && (
              <View style={styles.calculatedTotalContainer}>
                <Text style={styles.calculatedTotalLabel}>
                  📊 Totale calcolato da crudo: 
                  <Text style={styles.calculatedTotalValue}> {calculatedTotalRaw}g</Text>
                </Text>
              </View>
            )}
          </View>

          {/* Sezione porzioni */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>🍽️ Porzioni da Crudo</Text>
              <TouchableOpacity style={styles.addButton} onPress={addPortion}>
                <Text style={styles.addButtonText}>+ Aggiungi</Text>
              </TouchableOpacity>
            </View>

            {rawPortions.map((portion, index) => (
              <View key={index} style={styles.portionRow}>
                <View style={styles.portionInputGroup}>
                  <Text style={styles.portionLabel}>Porzione {index + 1} (g)</Text>
                  <TextInput
                    style={styles.portionInput}
                    value={portion}
                    onChangeText={(value) => updatePortion(index, value)}
                    placeholder="es. 80"
                    keyboardType="numeric"
                    placeholderTextColor="#999"
                  />
                </View>
                {rawPortions.length > 1 && (
                  <TouchableOpacity 
                    style={styles.removeButton}
                    onPress={() => removePortion(index)}
                  >
                    <Text style={styles.removeButtonText}>✕</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>

          {/* Pulsanti azione */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.calculateButton} onPress={calculatePortions}>
              <Text style={styles.calculateButtonText}>🧮 Calcola</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.resetButton} onPress={reset}>
              <Text style={styles.resetButtonText}>🔄 Reset</Text>
            </TouchableOpacity>
          </View>

          {/* Risultati */}
          {results.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>📊 Risultati</Text>
              <View style={styles.resultsContainer}>
                {results.map((result, index) => (
                  <View key={index} style={styles.resultRow}>
                    <Text style={styles.resultText}>
                      Porzione {index + 1}: {result.rawAmount}g crudo → 
                      <Text style={styles.resultHighlight}> {result.cookedAmount}g cotto</Text>
                    </Text>
                  </View>
                ))}
                
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryText}>
                    Totale da crudo: {calculatedTotalRaw}g → Totale da cotto: {results.reduce((sum, r) => sum + r.cookedAmount, 0).toFixed(1)}g
                  </Text>
                </View>
              </View>
            </View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>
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
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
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
    marginBottom: 15,
  },
  inputGroup: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#555',
    marginBottom: 8,
  },
  input: {
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
  },
  calculatedTotalContainer: {
    backgroundColor: '#E8F5E8',
    borderRadius: 10,
    padding: 15,
    marginTop: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#4ECDC4',
  },
  calculatedTotalLabel: {
    fontSize: 16,
    color: '#2C6E49',
    fontWeight: '500',
  },
  calculatedTotalValue: {
    fontWeight: 'bold',
    color: '#4ECDC4',
  },
  portionRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 15,
  },
  portionInputGroup: {
    flex: 1,
  },
  portionLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    marginBottom: 5,
  },
  portionInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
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
  removeButton: {
    backgroundColor: '#FF6B6B',
    width: 35,
    height: 35,
    borderRadius: 17.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  removeButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  calculateButton: {
    backgroundColor: '#FF6B6B',
    flex: 0.48,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  calculateButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  resetButton: {
    backgroundColor: '#95A5A6',
    flex: 0.48,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  resetButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  resultsContainer: {
    backgroundColor: '#F0F8FF',
    borderRadius: 12,
    padding: 15,
  },
  resultRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E6F3FF',
  },
  resultText: {
    fontSize: 16,
    color: '#333',
  },
  resultHighlight: {
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
  summaryRow: {
    paddingTop: 15,
    marginTop: 10,
    borderTopWidth: 2,
    borderTopColor: '#4ECDC4',
  },
  summaryText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4ECDC4',
    textAlign: 'center',
  },
});

export default PortionsCalculatorScreen;