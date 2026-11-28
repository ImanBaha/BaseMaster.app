import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Updates from 'expo-updates';
import { t } from '../lib/i18n';

// If a screen throws while drawing, show this instead of closing the app.
// Sits outside the theme provider so it still works when the theme is what broke,
// so its colours are fixed.
class ErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('BaseMaster crashed:', error, info?.componentStack);
  }

  restart = () => {
    // A fresh start also picks up any update waiting to be used
    Updates.reloadAsync().catch(() => this.setState({ error: null }));
  };

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <View style={styles.container}>
        <Ionicons name="bug-outline" size={64} color="#FF6B6B" />
        <Text style={styles.title}>{t('Something went wrong')}</Text>
        <Text style={styles.text}>{t('Sorry about that. Restart the app to carry on.')}</Text>
        <TouchableOpacity style={styles.button} onPress={this.restart}>
          <Ionicons name="refresh" size={18} color="#fff" />
          <Text style={styles.buttonText}>{t('Restart app')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondary} onPress={() => this.setState({ error: null })}>
          <Text style={styles.secondaryText}>{t('Try again')}</Text>
        </TouchableOpacity>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#FFE5E5',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#191919',
    marginTop: 16,
    marginBottom: 8,
  },
  text: {
    fontSize: 15,
    color: '#555',
    textAlign: 'center',
    marginBottom: 24,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FF6B6B',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondary: {
    marginTop: 16,
    padding: 8,
  },
  secondaryText: {
    color: '#FF6B6B',
    fontSize: 15,
    fontWeight: '600',
  },
});

export default ErrorBoundary;
