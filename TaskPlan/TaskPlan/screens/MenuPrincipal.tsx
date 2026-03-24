import React from 'react';
import { View, Text, TouchableOpacity, Animated, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

// --- COMPONENTE DE BOTÃO ANIMADO (Lógica simplificada) ---
const MenuButton = ({ title, icon, onPress }: { title: string, icon: any, onPress: () => void }) => {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={[styles.buttonWrapper, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        style={styles.menuButton}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons name={icon} size={32} color="white" />
        </View>
        <Text style={styles.menuButtonText}>{title}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

// --- TELA PRINCIPAL ---
export default function MenuPrincipal({ navigation }: { navigation: any }) {
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <Text style={styles.title}>TASK PLAN</Text>
      
      <View style={styles.buttonsContainer}>
        <MenuButton 
          title="ALUNOS" 
          icon="account-group" 
          onPress={() => navigation.navigate('Alunos')} 
        />
        <MenuButton 
          title="TRABALHOS" 
          icon="clipboard-text" 
          onPress={() => navigation.navigate('Trabalhos')} 
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F5F5DC', 
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 40,
  },
  buttonsContainer: {
    width: '100%',
    paddingHorizontal: 40,
    gap: 20, // Espaçamento entre os botões
  },
  buttonWrapper: {
    width: '100%',
  },
  menuButton: {
    backgroundColor: '#1693A5',
    flexDirection: 'row',
    alignItems: 'center',      // Centraliza verticalmente
    justifyContent: 'center', // Centraliza horizontalmente o conjunto
    paddingVertical: 20,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  iconContainer: {
    position: 'absolute',
    left: 20,          
  },
  menuButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});