import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';
import * as SQLite from 'expo-sqlite';
import { getAlunos, createAluno, updateAluno, deleteAluno, Aluno } from '../database/database';
import { MaterialIcons } from '@expo/vector-icons';
import { styles as globalStyles, colors } from '../style';
import CustomHeader from '../components/CustomHeader';
import { StatusBar } from 'expo-status-bar';

type AlunosNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Alunos'>;

interface Props {
  navigation: AlunosNavigationProp;
}

export default function Alunos({ navigation }: Props) {
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingAluno, setEditingAluno] = useState<Aluno | null>(null);
  const [ra, setRa] = useState('');
  const [nome, setNome] = useState('');

  useEffect(() => {
    loadAlunos();
  }, []);

  const loadAlunos = async () => {
    try {
      const db = await SQLite.openDatabaseAsync('taskplan.db');
      const data = await getAlunos(db);
      setAlunos(data ?? []);
    } catch (error) {
      console.error('Error loading alunos:', error);
      Alert.alert('Erro', 'Não foi possível carregar os alunos.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (aluno?: Aluno) => {
    if (aluno) {
      setEditingAluno(aluno);
      setRa(aluno?.ra ?? '');
      setNome(aluno?.nome ?? '');
    } else {
      setEditingAluno(null);
      setRa('');
      setNome('');
    }
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!ra?.trim() || !nome?.trim()) {
      Alert.alert('Erro', 'Preencha todos os campos.');
      return;
    }

    try {
      const db = await SQLite.openDatabaseAsync('taskplan.db');
      if (editingAluno) {
        await updateAluno(db, editingAluno.id, ra.trim(), nome.trim());
      } else {
        await createAluno(db, ra.trim(), nome.trim());
      }
      setModalVisible(false);
      loadAlunos();
    } catch (error) {
      console.error('Error saving aluno:', error);
      Alert.alert('Erro', 'Não foi possível salvar o aluno.');
    }
  };

  const handleDelete = (aluno: Aluno) => {
    Alert.alert(
      'Confirmar exclusão',
      `Deseja realmente excluir o aluno "${aluno?.nome ?? ''}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              const db = await SQLite.openDatabaseAsync('taskplan.db');
              await deleteAluno(db, aluno.id);
              loadAlunos();
            } catch (error) {
              console.error('Error deleting aluno:', error);
              Alert.alert('Erro', 'Não foi possível excluir o aluno.');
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
        title="ALUNOS"
        showBack={true}
        rightButton={{
          label: 'NOVO',
          onPress: () => handleOpenModal(),
        }}
      />

      <ScrollView>
        <View style={globalStyles.tableContainer}>
          <View style={globalStyles.tableHeader}>
            <Text style={[globalStyles.tableHeaderText, { flex: 1 }]}>RA</Text>
            <Text style={[globalStyles.tableHeaderText, { flex: 2 }]}>NOME</Text>
            <Text style={[globalStyles.tableHeaderText, { width: 80, textAlign: 'center' }]}>AÇÕES</Text>
          </View>

          {alunos?.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Nenhum aluno cadastrado</Text>
            </View>
          ) : (
            alunos?.map?.((aluno, index) => (
              <View
                key={aluno?.id}
                style={[
                  globalStyles.tableRow,
                  index % 2 === 1 && globalStyles.tableRowAlternate,
                ]}
              >
                <Text style={[globalStyles.tableCell, { flex: 1 }]} numberOfLines={1}>
                  {aluno?.ra ?? ''}
                </Text>
                <Text style={[globalStyles.tableCell, { flex: 2 }]} numberOfLines={1}>
                  {aluno?.nome ?? ''}
                </Text>
                <View style={{ width: 80, flexDirection: 'row', justifyContent: 'center' }}>
                  <TouchableOpacity
                    style={globalStyles.iconButton}
                    onPress={() => handleOpenModal(aluno)}
                  >
                    <MaterialIcons name="edit" size={20} color={colors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={globalStyles.iconButton}
                    onPress={() => handleDelete(aluno)}
                  >
                    <MaterialIcons name="delete" size={20} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={globalStyles.modalOverlay}>
          <View style={globalStyles.modalCard}>
            <Text style={globalStyles.modalTitle}>
              {editingAluno ? 'EDITAR ALUNO' : 'NOVO ALUNO'}
            </Text>

            <View style={globalStyles.formGroup}>
              <Text style={globalStyles.inputLabel}>RA</Text>
              <TextInput
                style={globalStyles.input}
                value={ra}
                onChangeText={setRa}
                placeholder="Digite o RA"
              />
            </View>

            <View style={globalStyles.formGroup}>
              <Text style={globalStyles.inputLabel}>NOME</Text>
              <TextInput
                style={globalStyles.input}
                value={nome}
                onChangeText={setNome}
                placeholder="Digite o nome"
              />
            </View>

            <View style={globalStyles.modalButtons}>
              <TouchableOpacity
                style={[globalStyles.button, globalStyles.buttonDanger, globalStyles.modalButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={globalStyles.buttonText}>CANCELAR</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[globalStyles.button, globalStyles.modalButton]}
                onPress={handleSave}
              >
                <Text style={globalStyles.buttonText}>SALVAR</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
