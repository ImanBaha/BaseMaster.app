import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import RNPickerSelect from 'react-native-picker-select';

const CalculatorScreen = () => {
  const [inputNumber, setInputNumber] = useState('');
  const [selectedBase, setSelectedBase] = useState('10');
  const [hexadecimal, setHexadecimal] = useState('');
  const [decimal, setDecimal] = useState('');
  const [octal, setOctal] = useState('');
  const [binary, setBinary] = useState('');

  const handleConvert = () => {
    const fromBase = parseInt(selectedBase, 10);
    const decimalResult = parseInt(inputNumber, fromBase);

    setDecimal(decimalResult.toString(10));
    setHexadecimal(decimalResult.toString(16));
    setOctal(decimalResult.toString(8));
    setBinary(decimalResult.toString(2));
  };

  const baseOptions = [
    { label: 'Decimal (10)', value: '10' },
    { label: 'Binary (2)', value: '2' },
    { label: 'Octal (8)', value: '8' },
    { label: 'Hexadecimal (16)', value: '16' },
  ];

  return (
    <View style={styles.container}>
  

      {/* Logo Container */}
      <View style={styles.logoContainer}>
        <Image
          source={require('./assets/BaseCalculator.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Enter the number"
          onChangeText={(text) => setInputNumber(text)}
          value={inputNumber}
          keyboardType="default"
        />

        <RNPickerSelect
          placeholder={{ label: 'Select Base', value: null }}
          items={baseOptions}
          onValueChange={(value) => setSelectedBase(value)}
          style={pickerSelectStyles}
        />
      </View>

      <TouchableOpacity style={styles.convertButton} onPress={handleConvert}>
        <Text style={styles.convertButtonText}>Convert</Text>
      </TouchableOpacity>

      <View style={styles.outputContainer}>
        <Text style={styles.outputText}>Hexadecimal: {hexadecimal}</Text>
        <Text style={styles.outputText}>Decimal: {decimal}</Text>
        <Text style={styles.outputText}>Octal: {octal}</Text>
        <Text style={styles.outputText}>Binary: {binary}</Text>
      </View>
    </View>
  );
};

const pickerSelectStyles = StyleSheet.create({
  inputIOS: {
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#FF6B6B',
    borderRadius: 8,
    color: '#333',
    paddingRight: 30,
  },
  inputAndroid: {
    fontSize: 16,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#FF6B6B',
    borderRadius: 8,
    color: '#333',
    paddingRight: 30,
  },
});
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  logoContainer: {
    marginBottom: 50,
    
  },
  logo: {
    width: 390,
    height: 100,
    borderRadius: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    marginHorizontal: 35,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#FF6B6B',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    marginRight: 10,
    color: '#333',
    fontSize: 16,
  },
  convertButton: {
    backgroundColor: '#FF6B6B',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    width: '80%',
    alignSelf: 'center',
    marginBottom: 20,
  },
  convertButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  outputContainer: {
    borderWidth: 1,
    borderColor: '#FF6B6B',
    borderRadius: 8,
    padding: 15,
    marginTop: 20,
    width: '80%',
    alignSelf: 'center',
  },
  outputText: {
    fontSize: 16,
    marginBottom: 10,
  },
});

export default CalculatorScreen;
