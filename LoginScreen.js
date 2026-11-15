import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const LoginScreen = () => {
  const navigation = useNavigation();
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const handleLogin = () => {
    // Perform login logic here

    // For the sake of the example, assume the login is successful
    // You should replace this with your actual authentication logic
    // If successful, show the success message and navigate to MainScreen
    setShowSuccessMessage(true);
    setTimeout(() => {
      navigation.navigate('MainScreen');
    }, 2000); // Navigate to MainScreen after 2 seconds (adjust as needed)
  };

  return (
    <View style={styles.container}>
      <Text style={styles.headerText}>Please Login to continue</Text>

      {/* Registration Form */}
      <View style={styles.formContainer}>
        <TextInput style={styles.input} placeholder="Username" />
        <TextInput style={styles.input} placeholder="Password" secureTextEntry />

        {/* Login Button */}
        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginButtonText}>Login</Text>
        </TouchableOpacity>
      </View>

      {/* Sign Up Button */}
      <TouchableOpacity style={styles.signUpButton}>
        <Text style={styles.signUpButtonText}>Don't have an account? Sign Up</Text>
      </TouchableOpacity>

      {/* Success Message */}
      {showSuccessMessage && (
        <View style={styles.successMessageContainer}>
          <Text style={styles.successMessageText}>Login Successfully! :)</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F8F8',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      },
      headerText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#191919',
        marginBottom: 20,
      },
      formContainer: {
        width: '100%',
      },
      input: {
        height: 40,
        borderColor: '#FF6B6B',
        borderWidth: 1,
        borderRadius: 8,
        marginBottom: 10,
        paddingHorizontal: 10,
      },
      loginButton: {
        backgroundColor: '#FF6B6B',
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
      },
      loginButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
      },
      signUpButton: {
        marginTop: 20,
      },
      signUpButtonText: {
        color: '#191919',
        fontSize: 14,
      },

  successMessageContainer: {
    marginTop: 20,
    backgroundColor: '#D1FFD1',
    padding: 10,
    borderRadius: 8,
  },
  successMessageText: {
    color: '#008000',
    fontSize: 16,
    textAlign: 'center',
  },
});

export default LoginScreen;
