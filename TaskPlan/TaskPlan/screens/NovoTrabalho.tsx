import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
  Platform,
  StyleSheet,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../App';
import * as SQLite from 'expo-sqlite';
import {
  getAlunos,
  getTrabalhoById,
  getAlunosByTrabalho,
  getAtividadesByTrabalho,
  createTrabalho,
  updateTrabalho,
  Aluno,
  Atividade,
} from '../database/database';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { MaterialIcons } from '@expo/vector-icons';
import { styles as globalStyles, colors } from '../style';
import CustomHeader from '../components/CustomHeader';
import { StatusBar } from 'expo-status-bar';

type NovoTrabalhoNavigationProp = NativeStackNavigationProp<RootStackParamList, 'NovoTrabalho'>;
type NovoTrabalhoRouteProp = RouteProp<RootStackParamList, 'NovoTrabalho'>;

interface Props {
  navigation: NovoTrabalhoNavigationProp;
  route: NovoTrabalhoRouteProp;
}

export default function NovoTrabalho({ navigation, route }: Props) {
  const trabalhoId = route?.params?.trabalhoId;
  const isEditing = !!trabalhoId;

  const [loading, setLoading] = useState(false);
  const [allAlunos, setAllAlunos] = useState<Aluno[]>([]);
  const [nome, setNome] = useState('');
  const [selectedAlunos, setSelectedAlunos] = useState<number[]>([]);
  const [dataEntrega, setDataEntrega] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [situacao, setSituacao] = useState('Pendente');
  const [atividades, setAtividades] = useState<Atividade[]>([
    { descricao: '', alunoId: null, situacao: 'Pendente', estimativa: 0 },
  ]);
  const [showAlunoModal, setShowAlunoModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const db = await SQLite.openDatabaseAsync('taskplan.db');
      const alunos = await getAlunos(db);
      setAllAlunos(alunos ?? []);

      if (isEditing && trabalhoId) {
        const trabalho = await getTrabalhoById(db, trabalhoId);
        if (trabalho) {
          setNome(trabalho?.nome ?? '');
          setSituacao(trabalho?.situacao ?? 'Pendente');

          const dateStr = trabalho?.dataEntrega ?? '';
          const [day, month, year] = dateStr.split('/');
          if (day && month && year) {
            setDataEntrega(new Date(parseInt(year), parseInt(month) - 1, parseInt(day)));
          }

          const trabalhoAlunos = await getAlunosByTrabalho(db, trabalhoId);
          setSelectedAlunos(trabalhoAlunos?.map?.((a) => a?.id) ?? []);

          const atividadesData = await getAtividadesByTrabalho(db, trabalhoId);
          if (atividadesData?.length > 0) {
            setAtividades(atividadesData);
          }
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('Erro', 'Não foi possível carregar os dados.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: Date): string => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const calculateEstimativa = (): number => {
    return atividades.reduce((sum, a) => sum + (a?.estimativa ?? 0), 0);
  };

  const toggleAlunoSelection = (alunoId: number) => {
    if (selectedAlunos.includes(alunoId)) {
      setSelectedAlunos(selectedAlunos.filter((id) => id !== alunoId));
    } else {
      setSelectedAlunos([...selectedAlunos, alunoId]);
    }
  };

  const handleAddAtividade = () => {
    setAtividades([...atividades, { descricao: '', alunoId: null, situacao: 'Pendente', estimativa: 0 }]);
  };

  const handleRemoveAtividade = (index: number) => {
    if (atividades.length > 1) {
      setAtividades(atividades.filter((_, i) => i !== index));
    }
  };

  const handleUpdateAtividade = (index: number, field: keyof Atividade, value: any) => {
    const updated = [...atividades];
    updated[index] = { ...updated[index], [field]: value };
    setAtividades(updated);
  };

  const handleSave = async () => {
    if (!nome?.trim()) {
      Alert.alert('Erro', 'Preencha o nome do trabalho.');
      return;
    }

    if (selectedAlunos?.length === 0) {
      Alert.alert('Erro', 'Selecione pelo menos um aluno.');
      return;
    }

    for (const atividade of atividades ?? []) {
      if (!atividade?.descricao?.trim()) {
        Alert.alert('Erro', 'Preencha a descrição de todas as atividades.');
        return;
      }
    }

    try {
      setLoading(true);
      const db = await SQLite.openDatabaseAsync('taskplan.db');

      if (isEditing && trabalhoId) {
        await updateTrabalho(
          db,
          trabalhoId,
          nome.trim(),
          formatDate(dataEntrega),
          situacao,
          selectedAlunos,
          atividades
        );
      } else {
        await createTrabalho(
          db,
          nome.trim(),
          formatDate(dataEntrega),
          situacao,
          selectedAlunos,
          atividades
        );
      }

      navigation.goBack();
    } catch (error) {
      console.error('Error saving trabalho:', error);
      Alert.alert('Erro', 'Não foi possível salvar o trabalho.');
    } finally {
      setLoading(false);
    }
  };

  const selectedAlunosData = allAlunos.filter((a) => selectedAlunos.includes(a?.id));
  const linkedAlunos = allAlunos.filter((a) => selectedAlunos.includes(a?.id));

  if (loading && isEditing) {
    return (
      <View style={globalStyles.centerContent}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={globalStyles.screenContainer}>
      <StatusBar style="dark" />
      <CustomHeader title={isEditing ? 'EDITAR TRABALHO' : 'NOVO TRABALHO'} showBack={true} />

      <ScrollView style={globalStyles.formContainer}>
        <View style={globalStyles.formGroup}>
          <Text style={globalStyles.inputLabel}>NOME</Text>
          <TextInput
            style={globalStyles.input}
            value={nome}
            onChangeText={setNome}
            placeholder="Nome do trabalho"
          />
        </View>

        <View style={globalStyles.formGroup}>
          <Text style={globalStyles.inputLabel}>ALUNOS</Text>
          <TouchableOpacity
            style={[globalStyles.input, { justifyContent: 'center' }]}
            onPress={() => setShowAlunoModal(true)}
          >
            <Text style={{ color: selectedAlunos?.length > 0 ? colors.black : colors.gray }}>
              {selectedAlunos?.length > 0
                ? `${selectedAlunos.length} aluno(s) selecionado(s)`
                : 'Selecione os alunos'}
            </Text>
          </TouchableOpacity>
          <View style={globalStyles.chipContainer}>
            {selectedAlunosData?.map?.((aluno) => (
              <View key={aluno?.id} style={globalStyles.chip}>
                <Text style={globalStyles.chipText}>{aluno?.nome ?? ''}</Text>
                <TouchableOpacity onPress={() => toggleAlunoSelection(aluno.id)}>
                  <MaterialIcons name="close" size={16} color={colors.white} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        <View style={globalStyles.formGroup}>
          <Text style={globalStyles.inputLabel}>DATA DE ENTREGA</Text>
          <TouchableOpacity
            style={globalStyles.input}
            onPress={() => setShowDatePicker(true)}
          >
            <Text>{formatDate(dataEntrega)}</Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={dataEntrega}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, date) => {
                setShowDatePicker(Platform.OS === 'ios');
                if (date) setDataEntrega(date);
              }}
            />
          )}
        </View>

        <View style={globalStyles.formGroup}>
          <Text style={globalStyles.inputLabel}>ESTIMATIVA (HORAS)</Text>
          <TextInput
            style={[globalStyles.input, globalStyles.inputReadonly]}
            value={calculateEstimativa().toFixed(1)}
            editable={false}
          />
        </View>

        <View style={globalStyles.formGroup}>
          <Text style={globalStyles.inputLabel}>SITUAÇÃO</Text>
          <View style={[globalStyles.input, { padding: 0 }]}>
            <Picker selectedValue={situacao} onValueChange={(value) => setSituacao(value)}>
              <Picker.Item label="Pendente" value="Pendente" />
              <Picker.Item label="Em Andamento" value="Em Andamento" />
              <Picker.Item label="Concluído" value="Concluído" />
            </Picker>
          </View>
        </View>

        <View style={globalStyles.formSection}>
          <Text style={globalStyles.formSectionTitle}>ATIVIDADES</Text>
          {atividades?.map?.((atividade, index) => (
            <View key={index} style={globalStyles.activityCard}>
              <View style={globalStyles.activityCardHeader}>
                <Text style={{ fontSize: 16, fontWeight: '600' }}>Atividade {index + 1}</Text>
                <View style={{ flexDirection: 'row' }}>
                  {atividades.length > 1 && (
                    <TouchableOpacity
                      style={[globalStyles.circleButton, { backgroundColor: colors.danger, marginRight: 8 }]}
                      onPress={() => handleRemoveAtividade(index)}
                    >
                      <MaterialIcons name="remove" size={20} color={colors.white} />
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={[globalStyles.circleButton, { backgroundColor: colors.primary }]}
                    onPress={handleAddAtividade}
                  >
                    <MaterialIcons name="add" size={20} color={colors.white} />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={globalStyles.formGroup}>
                <Text style={globalStyles.inputLabel}>DESCRIÇÃO</Text>
                <TextInput
                  style={globalStyles.input}
                  value={atividade?.descricao ?? ''}
                  onChangeText={(text) => handleUpdateAtividade(index, 'descricao', text)}
                  placeholder="Descrição da atividade"
                />
              </View>

              <View style={globalStyles.formGroup}>
                <Text style={globalStyles.inputLabel}>ALUNO</Text>
                <View style={[globalStyles.input, { padding: 0 }]}>
                  <Picker
                    selectedValue={atividade?.alunoId}
                    onValueChange={(value) => handleUpdateAtividade(index, 'alunoId', value)}
                  >
                    <Picker.Item label="Nenhum" value={null} />
                    {linkedAlunos?.map?.((aluno) => (
                      <Picker.Item key={aluno?.id} label={aluno?.nome ?? ''} value={aluno?.id} />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={globalStyles.formGroup}>
                <Text style={globalStyles.inputLabel}>SITUAÇÃO</Text>
                <View style={[globalStyles.input, { padding: 0 }]}>
                  <Picker
                    selectedValue={atividade?.situacao ?? 'Pendente'}
                    onValueChange={(value) => handleUpdateAtividade(index, 'situacao', value)}
                  >
                    <Picker.Item label="Pendente" value="Pendente" />
                    <Picker.Item label="Em Andamento" value="Em Andamento" />
                    <Picker.Item label="Concluída" value="Concluída" />
                  </Picker>
                </View>
              </View>

              <View style={globalStyles.formGroup}>
                <Text style={globalStyles.inputLabel}>ESTIMATIVA (HORAS)</Text>
                <TextInput
                  style={globalStyles.input}
                  value={String(atividade?.estimativa ?? 0)}
                  onChangeText={(text) => handleUpdateAtividade(index, 'estimativa', parseFloat(text) || 0)}
                  keyboardType="numeric"
                  placeholder="0"
                />
              </View>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={[globalStyles.button, { marginTop: 24, marginBottom: 32 }]}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color={colors.white} />
          ) : (
            <Text style={globalStyles.buttonText}>SALVAR</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={showAlunoModal} transparent animationType="slide">
        <View style={globalStyles.modalOverlay}>
          <View style={[globalStyles.modalCard, { maxHeight: '70%' }]}>
            <Text style={globalStyles.modalTitle}>SELECIONAR ALUNOS</Text>
            <ScrollView>
              {allAlunos?.map?.((aluno) => (
                <TouchableOpacity
                  key={aluno?.id}
                  style={styles.checkboxRow}
                  onPress={() => toggleAlunoSelection(aluno.id)}
                >
                  <MaterialIcons
                    name={selectedAlunos.includes(aluno.id) ? 'check-box' : 'check-box-outline-blank'}
                    size={24}
                    color={colors.primary}
                  />
                  <Text style={styles.checkboxLabel}>{aluno?.nome ?? ''}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={[globalStyles.button, { marginTop: 16 }]}
              onPress={() => setShowAlunoModal(false)}
            >
              <Text style={globalStyles.buttonText}>FECHAR</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.beigeLight,
  },
  checkboxLabel: {
    marginLeft: 12,
    fontSize: 16,
    color: colors.black,
  },
});
