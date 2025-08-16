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

type PanShape = 'rectangular' | 'round';
type YeastType = 'fresh' | 'dry';

interface IngredientQuantities {
  flour: number;
  water: number;
  salt: number;
  yeastFresh: number;
  yeastDry: number;
  oil: number;
}

const PizzaDoughCalculatorScreen: React.FC = () => {
  const [selectedShape, setSelectedShape] = useState<PanShape>('rectangular');
  const [width, setWidth] = useState<string>('');
  const [height, setHeight] = useState<string>('');
  const [radius, setRadius] = useState<string>('');
  const [numberOfPans, setNumberOfPans] = useState<string>('1');
  const [includeOil, setIncludeOil] = useState<boolean>(false);
  const [selectedYeast, setSelectedYeast] = useState<YeastType>('fresh');
  const [results, setResults] = useState<IngredientQuantities | null>(null);

  // Ricetta base per 1kg di farina
  const baseRecipe = {
    flour: 100, // 100% (1kg)
    hydration: 80, // 80%
    salt: 2.5, // 2.5%
    yeastFresh: 0.8, // 0.8%
    oil: 2.5, // 2.5% (opzionale)
  };

  const calculateDoughWeight = (): number => {
    if (selectedShape === 'rectangular') {
      const w = parseFloat(width);
      const h = parseFloat(height);
      if (!w || !h || w <= 0 || h <= 0) return 0;
      return (w * h) / 2; // Formula per rettangolare
    } else {
      const r = parseFloat(radius);
      if (!r || r <= 0) return 0;
      return (Math.PI * r * r) / 2; // Formula per tonda: π * r² / 2
    }
  };

  const calculateIngredients = () => {
    const doughWeight = calculateDoughWeight();
    const pans = parseInt(numberOfPans) || 1;
    
    if (doughWeight <= 0) {
      Alert.alert(
        'Errore', 
        'Inserisci le dimensioni valide della teglia'
      );
      return;
    }

    if (pans <= 0) {
      Alert.alert('Errore', 'Il numero di teglie deve essere maggiore di zero');
      return;
    }

    // Peso totale per tutte le teglie
    const totalDoughWeight = doughWeight * pans;
    
    // Calcola la farina necessaria (peso impasto / 1.83 circa per 80% idratazione)
    // Peso impasto = farina + acqua + sale + lievito + olio
    // Con 80% idratazione: peso impasto ≈ farina * 1.83
    const flourWeight = totalDoughWeight / 1.83;
    
    // Calcola tutti gli ingredienti in base alla percentuale della farina
    const flour = Math.round(flourWeight * 10) / 10;
    const water = Math.round(flour * (baseRecipe.hydration / 100) * 10) / 10;
    const salt = Math.round(flour * (baseRecipe.salt / 100) * 10) / 10;
    const yeastFresh = Math.round(flour * (baseRecipe.yeastFresh / 100) * 10) / 10;
    const yeastDry = Math.round(yeastFresh / 2 * 10) / 10;
    const oil = Math.round(flour * (baseRecipe.oil / 100) * 10) / 10;

    setResults({
      flour,
      water,
      salt,
      yeastFresh,
      yeastDry,
      oil,
    });
  };

  const reset = () => {
    setWidth('');
    setHeight('');
    setRadius('');
    setNumberOfPans('1');
    setIncludeOil(false);
    setSelectedYeast('fresh');
    setResults(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Titolo e descrizione */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>🍕 Calcolatore Impasto</Text>
          <Text style={styles.headerSubtitle}>
            Pizza in teglia romana - Ricetta Personale
          </Text>
        </View>

        {/* Selezione forma teglia */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📐 Forma della Teglia</Text>
          
          <View style={styles.shapeSelector}>
            <TouchableOpacity
              style={[
                styles.shapeButton,
                selectedShape === 'rectangular' && styles.shapeButtonActive,
              ]}
              onPress={() => setSelectedShape('rectangular')}
            >
              <Text style={styles.shapeIcon}>⬜</Text>
              <Text style={[
                styles.shapeText,
                selectedShape === 'rectangular' && styles.shapeTextActive,
              ]}>
                Rettangolare
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.shapeButton,
                selectedShape === 'round' && styles.shapeButtonActive,
              ]}
              onPress={() => setSelectedShape('round')}
            >
              <Text style={styles.shapeIcon}>⭕</Text>
              <Text style={[
                styles.shapeText,
                selectedShape === 'round' && styles.shapeTextActive,
              ]}>
                Tonda
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Dimensioni teglia */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📏 Dimensioni (cm)</Text>
          
          {selectedShape === 'rectangular' ? (
            <View style={styles.dimensionsRow}>
              <View style={styles.dimensionGroup}>
                <Text style={styles.inputLabel}>Larghezza</Text>
                <TextInput
                  style={styles.dimensionInput}
                  value={width}
                  onChangeText={setWidth}
                  placeholder="30"
                  keyboardType="numeric"
                  placeholderTextColor="#999"
                />
                <Text style={styles.unitLabel}>cm</Text>
              </View>
              
              <Text style={styles.multiplySymbol}>×</Text>
              
              <View style={styles.dimensionGroup}>
                <Text style={styles.inputLabel}>Altezza</Text>
                <TextInput
                  style={styles.dimensionInput}
                  value={height}
                  onChangeText={setHeight}
                  placeholder="40"
                  keyboardType="numeric"
                  placeholderTextColor="#999"
                />
                <Text style={styles.unitLabel}>cm</Text>
              </View>
            </View>
          ) : (
            <View style={styles.dimensionGroup}>
              <Text style={styles.inputLabel}>Raggio</Text>
              <TextInput
                style={styles.radiusInput}
                value={radius}
                onChangeText={setRadius}
                placeholder="20"
                keyboardType="numeric"
                placeholderTextColor="#999"
              />
              <Text style={styles.unitLabel}>cm</Text>
            </View>
          )}
        </View>

        {/* Numero teglie */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔢 Numero di Teglie</Text>
          <TextInput
            style={styles.input}
            value={numberOfPans}
            onChangeText={setNumberOfPans}
            placeholder="1"
            keyboardType="numeric"
            placeholderTextColor="#999"
          />
        </View>

        {/* Opzioni aggiuntive */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚙️ Opzioni</Text>
          
          <TouchableOpacity
            style={styles.optionRow}
            onPress={() => setIncludeOil(!includeOil)}
          >
            <View style={styles.optionLeft}>
              <Text style={styles.optionTitle}>Olio EVO (2.5%)</Text>
              <Text style={styles.optionSubtitle}>Rende l'impasto più morbido</Text>
            </View>
            <View style={[
              styles.toggle,
              includeOil && styles.toggleActive,
            ]}>
              <Text style={styles.toggleText}>
                {includeOil ? '✓' : ''}
              </Text>
            </View>
          </TouchableOpacity>

          <View style={styles.yeastSelector}>
            <Text style={styles.optionTitle}>Tipo di Lievito</Text>
            <View style={styles.yeastButtons}>
              <TouchableOpacity
                style={[
                  styles.yeastButton,
                  selectedYeast === 'fresh' && styles.yeastButtonActive,
                ]}
                onPress={() => setSelectedYeast('fresh')}
              >
                <Text style={[
                  styles.yeastButtonText,
                  selectedYeast === 'fresh' && styles.yeastButtonTextActive,
                ]}>
                  Fresco
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.yeastButton,
                  selectedYeast === 'dry' && styles.yeastButtonActive,
                ]}
                onPress={() => setSelectedYeast('dry')}
              >
                <Text style={[
                  styles.yeastButtonText,
                  selectedYeast === 'dry' && styles.yeastButtonTextActive,
                ]}>
                  Secco
                </Text>
              </TouchableOpacity>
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
            <Text style={styles.resultsTitle}>📊 Lista della Spesa</Text>
            
            <View style={styles.resultsContainer}>
              <View style={styles.resultRow}>
                <Text style={styles.ingredientName}>🌾 Farina W300-350</Text>
                <Text style={styles.ingredientAmount}>{results.flour} g</Text>
              </View>
              
              <View style={styles.resultRow}>
                <Text style={styles.ingredientName}>💧 Acqua (80%)</Text>
                <Text style={styles.ingredientAmount}>{results.water} ml</Text>
              </View>
              
              <View style={styles.resultRow}>
                <Text style={styles.ingredientName}>🧂 Sale (2.5%)</Text>
                <Text style={styles.ingredientAmount}>{results.salt} g</Text>
              </View>
              
              <View style={styles.resultRow}>
                <Text style={styles.ingredientName}>
                  🍞 Lievito {selectedYeast === 'fresh' ? 'fresco' : 'secco'} ({selectedYeast === 'fresh' ? '0.8%' : '0.4%'})
                </Text>
                <Text style={styles.ingredientAmount}>
                  {selectedYeast === 'fresh' ? results.yeastFresh : results.yeastDry} g
                </Text>
              </View>
              
              {includeOil && (
                <View style={styles.resultRow}>
                  <Text style={styles.ingredientName}>🫒 Olio EVO (2.5%)</Text>
                  <Text style={styles.ingredientAmount}>
                    {results.oil} g <Text style={styles.amountNote}>(~1 cucchiaio)</Text>
                  </Text>
                </View>
              )}
              
              <View style={styles.summaryRow}>
                <Text style={styles.summaryText}>
                  📝 Per {numberOfPans} teglia{parseInt(numberOfPans) > 1 ? 'e' : ''} 
                  {selectedShape === 'rectangular' ? ` ${width}×${height}cm` : ` ⌀${parseFloat(radius) * 2}cm`}
                </Text>
              </View>
            </View>

            {/* Tips */}
            <View style={styles.tipsContainer}>
              <Text style={styles.tipsTitle}>💡 Procedimento </Text>
              <Text style={styles.tipText}>• Impasta per 5 minuti fino ad ottenere un impasto grumoso ma senza farina non integrata</Text>
              <Text style={styles.tipText}>• Autolisi: 1h in frigo</Text>
              <Text style={styles.tipText}>• Effettuare pieghe per formare la zucca e movimento meccanico, riporre in frigo</Text>
              <Text style={styles.tipText}>• Dopo 1h in frigo, rieffettuare zucca, riporre in frigo</Text>
              <Text style={styles.tipText}>• Giro di pieghe, formare panetto/i e riporre a maturare in frigo per 24h</Text>
              <Text style={styles.tipText}>• Ogni 2/3h effettuare giro di pieghe ungendo le mani con olio</Text>
              <Text style={styles.tipText}>• 4h prima di infornare uscire l'impasto stagliare e chiudere in contenitore ermetico stretto</Text>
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
    backgroundColor: '#45B7D1',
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
  shapeSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  shapeButton: {
    flex: 0.48,
    backgroundColor: '#F0F0F0',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  shapeButtonActive: {
    backgroundColor: '#E3F2FD',
    borderColor: '#45B7D1',
  },
  shapeIcon: {
    fontSize: 30,
    marginBottom: 8,
  },
  shapeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  shapeTextActive: {
    color: '#45B7D1',
  },
  dimensionsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  dimensionGroup: {
    flex: 0.4,
    alignItems: 'center',
  },
  multiplySymbol: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#45B7D1',
    marginBottom: 10,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
    marginBottom: 8,
    textAlign: 'center',
  },
  dimensionInput: {
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 15,
    fontSize: 18,
    textAlign: 'center',
    width: '100%',
    marginBottom: 5,
  },
  radiusInput: {
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 15,
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 5,
  },
  unitLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  input: {
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    textAlign: 'center',
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    marginBottom: 15,
  },
  optionLeft: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 3,
  },
  optionSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  toggle: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleActive: {
    backgroundColor: '#45B7D1',
  },
  toggleText: {
    color: 'white',
    fontWeight: 'bold',
  },
  yeastSelector: {
    marginTop: 10,
  },
  yeastButtons: {
    flexDirection: 'row',
    marginTop: 10,
  },
  yeastButton: {
    flex: 1,
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginHorizontal: 5,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  yeastButtonActive: {
    backgroundColor: '#E3F2FD',
    borderColor: '#45B7D1',
  },
  yeastButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  yeastButtonTextActive: {
    color: '#45B7D1',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  calculateButton: {
    backgroundColor: '#45B7D1',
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
    color: '#45B7D1',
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
    borderTopColor: '#45B7D1',
  },
  summaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#45B7D1',
    textAlign: 'center',
  },
  tipsContainer: {
    backgroundColor: '#FFF9E6',
    borderRadius: 15,
    padding: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#FFB74D',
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

export default PizzaDoughCalculatorScreen;