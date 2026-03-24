import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';
import * as SQLite from 'expo-sqlite';
import { getTrabalhos, deleteTrabalho, Trabalho } from '../database/database';
import { MaterialIcons } from '@expo/vector-icons';
import { styles as globalStyles, colors } from '../style';
import CustomHeader from '../components/CustomHeader';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect } from '@react-navigation/native';

type TrabalhosNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Trabalhos'>;

interface Props {
  navigation: TrabalhosNavigationProp;
}

export default function Trabalhos({ navigation }: Props) {
  const [trabalhos, setTrabalhos] = useState<Trabalho[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      loadTrabalhos();
    }, [])
  );

  const loadTrabalhos = async () => {
    try {
      setLoading(true);
      const db = await SQLite.openDatabaseAsync('taskplan.db');
      if (!db) return;
      const data = await getTrabalhos(db);
      setTrabalhos(data ?? []);
    } catch (error) {
      console.error('Error loading trabalhos:', error);
      Alert.alert('Erro', 'Não foi possível carregar os trabalhos.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (trabalho: Trabalho) => {
    Alert.alert(
      'Confirmar exclusão',
      `Deseja realmente excluir o trabalho "${trabalho?.nome ?? ''}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              const db = await SQLite.openDatabaseAsync('taskplan.db');
              if (!db) return;
              await deleteTrabalho(db, trabalho.id);
              loadTrabalhos();
            } catch (error) {
              console.error('Error deleting trabalho:', error);
              Alert.alert('Erro', 'Não foi possível excluir o trabalho.');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={globalStyles.centerContent}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={globalStyles.screenContainer}>
      <StatusBar style="dark" />
      <CustomHeader
        title="TRABALHOS"
        showBack={true}
        rightButton={{
          label: 'NOVO',
          onPress: () => navigation.navigate('NovoTrabalho', {}),
        }}
      />

      <ScrollView horizontal>
        <View style={{ flex: 1 }}>
          <View style={globalStyles.tableContainer}>
            <View style={globalStyles.tableHeader}>
              <Text style={[globalStyles.tableHeaderText, { width: 150 }]}>NOME</Text>
              <Text style={[globalStyles.tableHeaderText, { width: 150 }]}>DATA ENTREGA</Text>
              <Text style={[globalStyles.tableHeaderText, { width: 100 }]}>HORAS</Text>
              <Text style={[globalStyles.tableHeaderText, { width: 120 }]}>SITUAÇÃO</Text>
              <Text style={[globalStyles.tableHeaderText, { width: 100, textAlign: 'center' }]}>AÇÕES</Text>
            </View>

            {trabalhos?.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Nenhum trabalho cadastrado</Text>
              </View>
            ) : (
              trabalhos?.map?.((trabalho, index) => (
                <TouchableOpacity
                  key={trabalho?.id}
                  style={[
                    globalStyles.tableRow,
                    index % 2 === 1 && globalStyles.tableRowAlternate,
                  ]}
                  onPress={() =>
                    navigation.navigate('Atividades', {
                      trabalhoId: trabalho.id,
                      trabalhoNome: trabalho?.nome ?? '',
                    })
                  }
                >
                  <Text style={[globalStyles.tableCell, { width: 150 }]} numberOfLines={1}>
                    {trabalho?.nome ?? ''}
                  </Text>
                  <Text style={[globalStyles.tableCell, { width: 150 }]}>
                    {trabalho?.dataEntrega ?? ''}
                  </Text>
                  <Text style={[globalStyles.tableCell, { width: 100 }]}>
                    {trabalho?.estimativa?.toFixed?.(1) ?? '0.0'}
                  </Text>
                  <Text style={[globalStyles.tableCell, { width: 120 }]} numberOfLines={1}>
                    {trabalho?.situacao ?? ''}
                  </Text>
                  <View style={{ width: 100, flexDirection: 'row', justifyContent: 'center' }}>
                    <TouchableOpacity
                      style={globalStyles.iconButton}
                      onPress={(e) => {
                        e.stopPropagation();
                        navigation.navigate('NovoTrabalho', { trabalhoId: trabalho.id });
                      }}
                    >
                      <MaterialIcons name="edit" size={20} color={colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={globalStyles.iconButton}
                      onPress={(e) => {
                        e.stopPropagation();
                        navigation.navigate('Atividades', {
                          trabalhoId: trabalho.id,
                          trabalhoNome: trabalho?.nome ?? '',
                        });
                      }}
                    >
                      <MaterialIcons name="visibility" size={20} color={colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={globalStyles.iconButton}
                      onPress={(e) => {
                        e.stopPropagation();
                        handleDelete(trabalho);
                      }}
                    >
                      <MaterialIcons name="delete" size={20} color={colors.danger} />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: colors.gray,
  },
});
