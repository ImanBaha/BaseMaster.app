import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { loadAudio } from './AudioService';

const MainScreen = () => {
  const navigation = useNavigation();
  const [isModalVisible, setModalVisible] = useState(false);

  const handleLogout = () => {
    navigation.navigate('LoginScreen');
  };


  
  const toggleModal = () => {
    setModalVisible(!isModalVisible);
  };

  useEffect(()=> {
    loadAudio(require("./assets/BsSong.mp3"))

  }, [])

  return (
    <View style={styles.container}>
      {/* <Image source={require('./assets/GreyBg.jpg')} style={styles.backgroundImage} /> */}

      {/* Hamburger Menu Icon (Moved to Top-Right) */}
      <TouchableOpacity style={styles.menuIcon} onPress={toggleModal}>
        <Ionicons name="ios-menu" size={40} color="#FF6B6B" />
      </TouchableOpacity>

      {/* Logo Container */}
      <View style={styles.logoContainer}>
        <Image
          source={require('./assets/LogoBaseMaster.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      {/* Icons for PDF and Calculator */}
      <View style={styles.iconContainer}>
        <TouchableOpacity
          style={[styles.iconButton, styles.pdfIcon]}
          onPress={() => navigation.navigate('PdfScreen')}
        >
          <Ionicons name="ios-document" size={50} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.iconButton, styles.calculatorIcon]}
          onPress={() => navigation.navigate('CalculatorScreen')}
        >
          <Ionicons name="ios-calculator" size={50} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Logout Modal */}
      <Modal animationType="slide" transparent={true} visible={isModalVisible} onRequestClose={toggleModal}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <TouchableOpacity style={styles.closeButton} onPress={toggleModal}>
              <Ionicons name="ios-close" size={30} color="#191919" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.optionButton} onPress={handleLogout}>
              <Text style={styles.optionText}>Log Out</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  menuIcon: {
    position: 'absolute',
    top: 20,
    right: 20,
    padding: 10, // Add padding to increase touchable area
    zIndex: 1, // Ensure the icon is in front of other components
  },
  logoContainer: {
    marginBottom: 130, // Adjusted margin for better positioning
    width: '110%', // Adjust the width to make the logo bigger
    alignItems: 'center',
  },
  logo: {
    // width: 250,
    height: 230,
    marginTop: 130, 
    borderRadius: 10,
    width: '80%',
  },
  iconContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 30,
    height: 350,
  },
  iconButton: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  pdfIcon: {
    backgroundColor: '#FF6B6B',
  },
  calculatorIcon: {
    backgroundColor: '#FF6B6B',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    width: '100%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: 10,
  },
  optionButton: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  optionText: {
    fontSize: 16,
    color: '#FF6B6B',
  },
});

export default MainScreen;
