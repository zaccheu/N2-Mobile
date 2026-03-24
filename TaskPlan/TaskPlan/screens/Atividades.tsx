import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, ActivityIndicator, Dimensions, StyleSheet, TouchableOpacity } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { styles as globalStyles, colors } from '../style';
import CustomHeader from '../components/CustomHeader';
import { StatusBar } from 'expo-status-bar';
import * as SQLite from 'expo-sqlite';
import { getAtividadesComResumo, AtividadeResumo, updateAtividadeStatus } from '../database/database';
import { Alert } from 'react-native';

const screenWidth = Dimensions.get('window').width;

export default function Atividades({ navigation, route }: any) {
  const { trabalhoId = 0, trabalhoNome = '' } = route?.params ?? {};
  const [atividades, setAtividades] = useState<AtividadeResumo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadAtividades(); }, []);

  const loadAtividades = async () => {
    try {
      const db = await SQLite.openDatabaseAsync('taskplan.db');
      if (!db) return;
      const data = await getAtividadesComResumo(db, trabalhoId);
      setAtividades(data ?? []);
    } finally { setLoading(false); }
  };

  const totalHoras = atividades.reduce((sum, a) => sum + (a?.estimativa ?? 0), 0);
  const horasConcluidas = atividades.reduce((sum, a) => sum + (a?.horasConcluidas ?? 0), 0);
  const horasRestantes = Math.max(0, totalHoras - horasConcluidas);

  // Configuração simplificada para os gráficos não "colarem"
  const createChartData = (value: number, total: number, color: string) => [
    { name: 'Value', hours: value, color: color, legendFontColor: 'transparent', legendFontSize: 0 },
    { name: 'Rest', hours: total - value, color: '#E0E0E0', legendFontColor: 'transparent', legendFontSize: 0 },
  ];

  const toggleSituacao = async (id: number, situacaoAtual: string) => {
    const novaSituacao = situacaoAtual === 'Concluída' ? 'Pendente' : 'Concluída';
    try {
      const db = await SQLite.openDatabaseAsync('taskplan.db');
      await updateAtividadeStatus(db, id, novaSituacao);
      loadAtividades(); // Recarrega os dados e os gráficos
    } catch (error) {
      Alert.alert("Erro", "Não foi possível atualizar a atividade.");
    }
  };

  if (loading) return <View style={globalStyles.centerContent}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <View style={[globalStyles.screenContainer, { backgroundColor: '#F8F9FA' }]}>
      <StatusBar style="dark" />
      <CustomHeader title={`ATIVIDADES - ${trabalhoNome}`} showBack={true} />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* SEÇÃO DE GRÁFICOS LADO A LADO */}
        <View style={styles.chartsWrapper}>
          <View style={styles.chartCard}>
            <PieChart
              data={createChartData(horasConcluidas, totalHoras, colors.success)}
              width={screenWidth / 2.5}
              height={100}
              chartConfig={{ color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})` }}
              accessor="hours"
              backgroundColor="transparent"
              paddingLeft={(screenWidth / 10).toString()} // Centraliza o círculo
              hasLegend={false} // Remove a legenda que tá quebrando o layout
              absolute
            />
            <Text style={styles.chartLabel}>CONCLUÍDAS</Text>
            <Text style={[styles.chartSubValue, { color: colors.success }]}>{horasConcluidas.toFixed(1)}h</Text>
          </View>

          <View style={styles.chartCard}>
            <PieChart
              data={createChartData(horasRestantes, totalHoras, colors.danger)}
              width={screenWidth / 2.5}
              height={100}
              chartConfig={{ color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})` }}
              accessor="hours"
              backgroundColor="transparent"
              paddingLeft={(screenWidth / 10).toString()}
              hasLegend={false}
              absolute
            />
            <Text style={styles.chartLabel}>RESTANTES</Text>
            <Text style={[styles.chartSubValue, { color: colors.danger }]}>{horasRestantes.toFixed(1)}h</Text>
          </View>
        </View>

        {/* RESUMO EM CARDS */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total Geral</Text>
            <Text style={styles.summaryValue}>{totalHoras.toFixed(1)}h</Text>
          </View>
          <View style={[styles.summaryItem, styles.summaryBorder]}>
            <Text style={styles.summaryLabel}>Concluído</Text>
            <Text style={[styles.summaryValue, { color: colors.success }]}>
              {totalHoras > 0 ? ((horasConcluidas / totalHoras) * 100).toFixed(0) : 0}%
            </Text>
          </View>
        </View>

       {/* LISTA DE ATIVIDADES INTERATIVA */}
        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>DETALHES DAS ATIVIDADES</Text>
          <Text style={styles.helperText}>Toque no card para alterar o status</Text>
          
          {atividades.map((atividade, index) => (
            <TouchableOpacity 
              key={atividade.id || index} 
              style={styles.activityCard}
              onPress={() => toggleSituacao(atividade.id!, atividade.situacao)}
              activeOpacity={0.7}
            >
              <View style={styles.activityHeader}>
                <Text style={styles.activityTitle}>{atividade.descricao}</Text>
                <View style={[
                  styles.badge, 
                  { backgroundColor: atividade.situacao === 'Concluída' ? colors.success : '#FFE0B2' }
                ]}>
                   <Text style={styles.badgeText}>{atividade.situacao.toUpperCase()}</Text>
                </View>
              </View>
              
              <View style={styles.detailsGrid}>
                <View style={styles.detailBox}>
                  <Text style={styles.detailLabel}>ALUNO</Text>
                  <Text style={styles.detailValue}>{atividade.alunoNome || 'Não atribuído'}</Text>
                </View>
                <View style={styles.detailBox}>
                  <Text style={styles.detailLabel}>CONCLUÍDO</Text>
                  <Text style={[
                    styles.detailValue, 
                    { color: atividade.situacao === 'Concluída' ? colors.success : colors.gray }
                  ]}>
                    {atividade.horasConcluidas.toFixed(1)}h
                  </Text>
                </View>
                <View style={styles.detailBox}>
                  <Text style={styles.detailLabel}>PROGRESSO</Text>
                  <Text style={styles.detailValue}>{atividade.percentual.toFixed(0)}%</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  helperText: { 
    fontSize: 11, 
    color: '#999', 
    marginBottom: 10, 
    fontStyle: 'italic' 
  },
  chartsWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    paddingVertical: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  chartCard: {
    alignItems: 'center',
    width: screenWidth / 2.2,
  },
  chartLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#666',
    marginTop: -10, // Aproxima o texto do gráfico
  },
  chartSubValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  summaryContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    margin: 16,
    borderRadius: 12,
    padding: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryBorder: {
    borderLeftWidth: 1,
    borderLeftColor: '#EEE',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#888',
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  listSection: {
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#444',
    marginBottom: 12,
    letterSpacing: 1,
  },
  activityCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 5,
    borderLeftColor: colors.primary, // Dá um destaque lateral
    elevation: 1,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#333',
  },
  detailsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 10,
  },
  detailBox: {
    alignItems: 'flex-start',
  },
  detailLabel: {
    fontSize: 9,
    color: '#AAA',
    fontWeight: 'bold',
  },
  detailValue: {
    fontSize: 13,
    color: '#444',
    fontWeight: '600',
  },
});