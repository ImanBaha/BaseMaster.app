// AppScreen.js
import React, { useEffect } from 'react';
import { View, Image, StyleSheet } from 'react-native';

const AppScreen = ({ navigation }) => {
  useEffect(() => {
    // Simulate a loading delay (e.g., fetching data, checking user authentication, etc.)
    const splashTimeout = setTimeout(() => {
      // Navigate to the LoginScreen after the splash duration
      navigation.navigate('LoginScreen');
    }, 3000); // Adjust the duration as needed

    // Clear the timeout if the component is unmounted
    return () => clearTimeout(splashTimeout);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <Image
        source={require('./assets/LogoBaseMaster.png')}
        style={styles.logo}
        resizeMode="contain"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8', // Main color: Off-white
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  logo: {
    width: '110%',
    height: 350,
    marginBottom: -10,
    borderRadius: 10,
  },
});

export default AppScreen;
