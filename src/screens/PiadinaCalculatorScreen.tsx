import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface PiadinaIngredients {
  flour: number;
  water: number;
  salt: number;
  oil: number;
}

const PiadinaCalculatorScreen: React.FC = () => {
  const [numberOfPiadine, setNumberOfPiadine] = useState<string>('4');
  const [results, setResults] = useState<PiadinaIngredients | null>(null);

  // Ricetta base per 1 piadina
  const singlePiadinaRecipe = {
    flour: 70, // 70g di farina
    water: 35, // 35g di acqua
    salt: 1.4, // 2% di 70g = 1.4g
    oil: 7, // 7g di olio
  };

  const calculateIngredients = () => {
    const numPiadine = parseInt(numberOfPiadine);
    
    if (!numPiadine || numPiadine <= 0) {
      Alert.alert('Errore', 'Inserisci un numero valido di piadine');
      return;
    }

    if (numPiadine > 50) {
      Alert.alert('Attenzione', 'Numero molto alto di piadine! Sei sicuro?');
    }

    // Calcola gli ingredienti moltiplicando per il numero di piadine
    const flour = Math.round(singlePiadinaRecipe.flour * numPiadine * 10) / 10;
    const water = Math.round(singlePiadinaRecipe.water * numPiadine * 10) / 10;
    const salt = Math.round(singlePiadinaRecipe.salt * numPiadine * 10) / 10;
    const oil = Math.round(singlePiadinaRecipe.oil * numPiadine * 10) / 10;

    setResults({
      flour,
      water,
      salt,
      oil,
    });
  };

  const reset = () => {
    setNumberOfPiadine('4');
    setResults(null);
  };

  const getOilSpoons = (grams: number): string => {
    const spoons = Math.round(grams / 7 * 10) / 10; // ~7g per cucchiaio
    if (spoons === 1) return '1 cucchiaio';
    if (spoons < 1) return `${spoons} cucchiaio`;
    return `${spoons} cucchiai`;
  };

  const getSaltPinches = (grams: number): string => {
    const pinches = Math.round(grams / 0.5 * 10) / 10; // ~0.5g per pizzico
    if (pinches === 1) return '1 pizzico';
    if (pinches < 1) return 'mezzo pizzico';
    if (pinches <= 2) return `${pinches} pizzichi`;
    return `${Math.round(pinches)} pizzichi`;
  };

  // Preset rapidi
  const quickPresets = [
    { number: 1, label: '1 piadina', icon: '👤' },
    { number: 2, label: '2 piadine', icon: '👫' },
    { number: 4, label: '4 piadine', icon: '👨‍👩‍👧‍👦' },
    { number: 6, label: '6 piadine', icon: '👨‍👩‍👧‍👧👫' },
    { number: 8, label: '8 piadine', icon: '🎉' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>🫓 Calcolatore Piadine</Text>
          <Text style={styles.headerSubtitle}>
            Ricetta tradizionale romagnola
          </Text>
        </View>

        {/* Preset rapidi */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🚀 Scelte Rapide</Text>
          <View style={styles.presetsGrid}>
            {quickPresets.map((preset) => (
              <TouchableOpacity
                key={preset.number}
                style={[
                  styles.presetCard,
                  parseInt(numberOfPiadine) === preset.number && styles.presetCardActive,
                ]}
                onPress={() => setNumberOfPiadine(preset.number.toString())}
              >
                <Text style={styles.presetIcon}>{preset.icon}</Text>
                <Text style={[
                  styles.presetText,
                  parseInt(numberOfPiadine) === preset.number && styles.presetTextActive,
                ]}>
                  {preset.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Input numero piadine */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔢 Numero di Piadine</Text>
          <TextInput
            style={styles.numberInput}
            value={numberOfPiadine}
            onChangeText={setNumberOfPiadine}
            placeholder="4"
            keyboardType="numeric"
            placeholderTextColor="#999"
          />
          <Text style={styles.inputNote}>
            Ogni piadina è di circa 115g (peso finale)
          </Text>
        </View>

        {/* Ricetta base visualizzata */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📖 Ricetta Base (1 piadina)</Text>
          <View style={styles.recipeBase}>
            <View style={styles.baseIngredientRow}>
              <Text style={styles.baseIngredient}>🌾 Farina 00</Text>
              <Text style={styles.baseAmount}>70g</Text>
            </View>
            <View style={styles.baseIngredientRow}>
              <Text style={styles.baseIngredient}>💧 Acqua</Text>
              <Text style={styles.baseAmount}>35g</Text>
            </View>
            <View style={styles.baseIngredientRow}>
              <Text style={styles.baseIngredient}>🧂 Sale (2%)</Text>
              <Text style={styles.baseAmount}>1.4g</Text>
            </View>
            <View style={styles.baseIngredientRow}>
              <Text style={styles.baseIngredient}>🫒 Olio EVO</Text>
              <Text style={styles.baseAmount}>7g</Text>
            </View>
          </View>
        </View>

        {/* Pulsanti azione */}
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.calculateButton} onPress={calculateIngredients}>
            <Text style={styles.calculateButtonText}>🧮 Calcola Ingredienti</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.resetButton} onPress={reset}>
            <Text style={styles.resetButtonText}>🔄 Reset</Text>
          </TouchableOpacity>
        </View>

        {/* Risultati */}
        {results && (
          <View style={styles.resultsSection}>
            <Text style={styles.resultsTitle}>🛒 Lista della Spesa</Text>
            
            <View style={styles.resultsContainer}>
              <View style={styles.resultRow}>
                <Text style={styles.ingredientName}>🌾 Farina 00</Text>
                <Text style={styles.ingredientAmount}>{results.flour} g</Text>
              </View>
              
              <View style={styles.resultRow}>
                <Text style={styles.ingredientName}>💧 Acqua</Text>
                <Text style={styles.ingredientAmount}>{results.water} ml</Text>
              </View>
              
              <View style={styles.resultRow}>
                <Text style={styles.ingredientName}>🧂 Sale</Text>
                <Text style={styles.ingredientAmount}>
                  {results.salt} g <Text style={styles.amountNote}>({getSaltPinches(results.salt)})</Text>
                </Text>
              </View>
              
              <View style={styles.resultRow}>
                <Text style={styles.ingredientName}>🫒 Olio EVO</Text>
                <Text style={styles.ingredientAmount}>
                  {results.oil} g <Text style={styles.amountNote}>({getOilSpoons(results.oil)})</Text>
                </Text>
              </View>
              
              <View style={styles.summaryRow}>
                <Text style={styles.summaryText}>
                  📝 Per {numberOfPiadine} piadina{parseInt(numberOfPiadine) > 1 ? 'e' : ''} 
                  (~{Math.round(115 * parseInt(numberOfPiadine))}g totali)
                </Text>
              </View>
            </View>

            {/* Procedimento */}
            <View style={styles.procedureContainer}>
              <Text style={styles.procedureTitle}>👩‍🍳 Procedimento</Text>
              
              <View style={styles.stepContainer}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <Text style={styles.stepText}>
                  Mescola farina e sale in una ciotola
                </Text>
              </View>

              <View style={styles.stepContainer}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>2</Text>
                </View>
                <Text style={styles.stepText}>
                  Aggiungi acqua e olio, impasta fino ad ottenere un impasto liscio
                </Text>
              </View>

              <View style={styles.stepContainer}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>3</Text>
                </View>
                <Text style={styles.stepText}>
                  Avvolgi nella pellicola e lascia riposare 30 min - 1 ora
                </Text>
              </View>

              <View style={styles.stepContainer}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>4</Text>
                </View>
                <Text style={styles.stepText}>
                  Dividi in {numberOfPiadine} panetti e stendi con farina
                </Text>
              </View>

              <View style={styles.stepContainer}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>5</Text>
                </View>
                <Text style={styles.stepText}>
                  Cuoci in padella antiaderente molto calda, 1-2 min per lato
                </Text>
              </View>
            </View>

            {/* Tips */}
            <View style={styles.tipsContainer}>
              <Text style={styles.tipsTitle}>💡 Consigli della Nonna</Text>
              <Text style={styles.tipText}>• L'impasto deve essere morbido ma non appiccicoso</Text>
              <Text style={styles.tipText}>• Se è troppo secco, aggiungi 1 cucchiaino d'acqua</Text>
              <Text style={styles.tipText}>• Stendi sottile, circa 2-3mm di spessore</Text>
              <Text style={styles.tipText}>• La padella deve essere ben calda prima di cuocere</Text>
              <Text style={styles.tipText}>• Si gonfiano = sono pronte da girare!</Text>
            </View>
          </View>
        )}

      </ScrollView>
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
  header: {
    backgroundColor: '#96CEB4',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'white',
    opacity: 0.9,
    textAlign: 'center',
  },
  section: {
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  presetsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  presetCard: {
    width: '48%',
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  presetCardActive: {
    backgroundColor: '#E8F5E8',
    borderColor: '#96CEB4',
  },
  presetIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  presetText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
  },
  presetTextActive: {
    color: '#96CEB4',
  },
  numberInput: {
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 20,
    fontSize: 24,
    textAlign: 'center',
    fontWeight: 'bold',
    marginBottom: 10,
  },
  inputNote: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  recipeBase: {
    backgroundColor: '#F9F9F9',
    borderRadius: 10,
    padding: 15,
  },
  baseIngredientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  baseIngredient: {
    fontSize: 16,
    color: '#555',
  },
  baseAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#96CEB4',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  calculateButton: {
    backgroundColor: '#96CEB4',
    flex: 0.65,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  calculateButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resetButton: {
    backgroundColor: '#95A5A6',
    flex: 0.3,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  resetButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resultsSection: {
    marginBottom: 30,
  },
  resultsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  resultsContainer: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 15,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  ingredientName: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  ingredientAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#96CEB4',
  },
  amountNote: {
    fontSize: 12,
    fontWeight: 'normal',
    color: '#666',
  },
  summaryRow: {
    paddingTop: 15,
    marginTop: 10,
    borderTopWidth: 2,
    borderTopColor: '#96CEB4',
  },
  summaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#96CEB4',
    textAlign: 'center',
  },
  procedureContainer: {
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
  procedureTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  stepContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#96CEB4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  stepNumberText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  stepText: {
    flex: 1,
    fontSize: 16,
    color: '#555',
    lineHeight: 22,
    paddingTop: 3,
  },
  tipsContainer: {
    backgroundColor: '#FFF3E0',
    borderRadius: 15,
    padding: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E65100',
    marginBottom: 10,
  },
  tipText: {
    fontSize: 14,
    color: '#E65100',
    marginBottom: 5,
    lineHeight: 20,
  },
});

export default PiadinaCalculatorScreen;