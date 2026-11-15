import React from 'react';
import { Image, StyleSheet, View, TouchableOpacity, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import PagerView from 'react-native-pager-view';

export default function PdfScreen() {
  const navigation = useNavigation();

  const handleBack = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Image
        source={require('./assets/Numberbases.png')}
        style={styles.logo}
        resizeMode="contain"
      />

      <PagerView style={styles.viewPager} initialPage={0} orientation={'vertical'}>
        <View style={styles.page} key="1">
          <Image
            style={styles.image}
            source={require('./assets/PBS1.png')}
            resizeMode="contain" // Set resizeMode to contain
          />
        </View>
        <View style={styles.page} key="2">
        <Image
            style={styles.image}
            source={require('./assets/PBS2.png')}
            resizeMode="contain" // Set resizeMode to contain
          />
        </View>
        <View style={styles.page} key="3">
        <Image
            style={styles.image}
            source={require('./assets/PBS3.png')}
            resizeMode="contain" // Set resizeMode to contain
          />
        </View>
        <View style={styles.page} key="4">
        <Image
            style={styles.image}
            source={require('./assets/PBS4.png')}
            resizeMode="contain" // Set resizeMode to contain
          />
        </View>
        <View style={styles.page} key="5">
        <Image
            style={styles.image}
            source={require('./assets/PBS5.png')}
            resizeMode="contain" // Set resizeMode to contain
          />
        </View>
        <View style={styles.page} key="6">
        <Image
            style={styles.image}
            source={require('./assets/PBS6.png')}
            resizeMode="contain" // Set resizeMode to contain
          />
        </View>
        <View style={styles.page} key="7">
        <Image
            style={styles.image}
            source={require('./assets/PBS7.png')}
            resizeMode="contain" // Set resizeMode to contain
          />
        </View>
        <View style={styles.page} key="8">
        <Image
            style={styles.image}
            source={require('./assets/PBS8.png')}
            resizeMode="contain" // Set resizeMode to contain
          />
        </View>
        <View style={styles.page} key="9">
        <Image
            style={styles.image}
            source={require('./assets/PBS9.png')}
            resizeMode="contain" // Set resizeMode to contain
          />
        </View>
      </PagerView>

      {/* Add a back button for navigation */}
      <TouchableOpacity style={styles.buttonContainer} onPress={handleBack}>
        <View style={styles.button}>
          <Text style={styles.buttonText}>Back</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
    paddingVertical: 30, // Adjusted padding for better spacing
  },
  logo: {
    width: 390,
    height: 100,
    borderRadius: 1,
  },
  image: {
    flex: 1,
    width: '100%',
    borderRadius: 10,
    marginBottom: 20, // Adjusted margin for better spacing
  },
  buttonContainer: {
    marginTop: 20, // Adjusted margin for better spacing
    width: '40%',
  },
  button: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  viewPager: {
    height: "60%",
    width: "100%",
  },
  page: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
