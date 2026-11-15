import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import AppScreen from './AppScreen'; // Import your main screen component
import LoginScreen from './LoginScreen'; // Import the new login screen component
import MainScreen from './MainScreen'; // Import your main content screen
import CalculatorScreen from './CalculatorScreen';
import PdfScreen from './PdfScreen';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native';

const Stack = createStackNavigator();

const App = ({ navigation }) => {
  const handleNext = () => {
    navigation.navigate('LoginScreen');
  };

  return (
    <View style={styles.container}>
      <Image
        source={require('./assets/BS.png')}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.appName}>BaseMaster.app</Text>
      <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
        <Text style={styles.nextButtonText}>Next</Text>
      </TouchableOpacity>
      <StatusBar style="auto" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFE5E5', // Custom background color
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 150,
    height: 150,
    marginBottom: 20,
    borderRadius: 10, // Add border radius for a rounded border
    borderWidth: 2, // Add border width
    borderColor: '#FF6B6B', // Border color
  },
  appName: {
    fontSize: 24,
    // fontFamily: 'Cascadia Code', // Use a custom font or choose from available system fonts
    fontWeight: 'bold',
    color: '#191919', // Custom text color
    marginBottom: 20,
  },
  nextButton: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  nextButtonText: {
    fontSize: 18,
    color: '#fff',
  },
});

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="AppScreen">
        <Stack.Screen name="AppScreen" component={AppScreen} options={{headerShown: false}}/>
        <Stack.Screen name="LoginScreen" component={LoginScreen} options={{headerShown: false}}/>
        <Stack.Screen name="MainScreen" component={MainScreen} options={{headerShown: false}}/>
        <Stack.Screen name="CalculatorScreen" component={CalculatorScreen} options={{headerShown: false}}/>
        <Stack.Screen name="PdfScreen" component={PdfScreen} options={{headerShown: false}}/>
      </Stack.Navigator>
    </NavigationContainer>
  );
};


export default AppNavigator;