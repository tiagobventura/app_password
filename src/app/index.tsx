import { FlatButton } from '@/components/FlatButton';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View, } from "react-native";

import { Desenvolvimento, listar } from '../database/database';

interface ItemRegistro {
  id: string;
  nome: string;
  dataHora: string;
  icone: keyof typeof Ionicons.glyphMap;
}

const DADOS_EXEMPLO: ItemRegistro[] = [
  {
    id: '1',
    nome: 'Relatório de Produção',
    dataHora: '24/11/2026 10:20',
    icone: 'document-text-outline',
  },
  {
    id: '2',
    nome: 'Controle de Colheita - Talhão 04',
    dataHora: '24/11/2026 09:45',
    icone: 'leaf-outline',
  },
  {
    id: '3',
    nome: 'Apontamento de Máquinas',
    dataHora: '23/11/2026 17:10',
    icone: 'construct-outline',
  },
  {
    id: '4',
    nome: 'Análise de Solo e Insumos',
    dataHora: '23/11/2026 14:30',
    icone: 'analytics-outline',
  },
  {
    id: '5',
    nome: 'Testes',
    dataHora: '23/11/2026 14:30',
    icone: 'analytics-outline',
  },
  {
    id: '6',
    nome: 'Apontamento de Máquinas',
    dataHora: '23/11/2026 17:10',
    icone: 'construct-outline',
  },
  {
    id: '7',
    nome: 'Análise de Solo e Insumos',
    dataHora: '23/11/2026 14:30',
    icone: 'analytics-outline',
  },
  {
    id: '8',
    nome: 'Testes',
    dataHora: '23/11/2026 14:30',
    icone: 'analytics-outline',
  },
  {
    id: '9',
    nome: 'Testes',
    dataHora: '23/11/2026 14:30',
    icone: 'analytics-outline',
  },
];

interface CardItemProps {
  item: ItemRegistro;
  onPress: (item: ItemRegistro) => void;
}

export function CardItem({ item, onPress }: CardItemProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.75}
      onPress={() => onPress(item)}
    >
      <View style={styles.iconContainer}>
        <Ionicons name={item.icone} size={28} color="#374151" />
      </View>

      <View style={styles.content}>
        <Text style={styles.nome} numberOfLines={2}>
          {item.nome}
        </Text>

        <Text style={styles.dataHora}>{item.dataHora}</Text>
      </View>
    </TouchableOpacity>
  );
}


export default function Index() {

  const db = useSQLiteContext();
  const [itens, setItens] = useState<Desenvolvimento[]>([]);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      listar(db).then((rows) => ativo && setItens(rows));
      return () => {
        ativo = false;
      };
    }, [db])
  );

  function handlePressCard(item: ItemRegistro) {
    console.log('Item selecionado:', item.nome);
    router.push({
    pathname: '/detail',
    params: { id: String(item.id) }, // Garante string
    });
  }

  const abrirManutencao = (id: number) =>
    router.push({ pathname: '/detail', params: { id } });

  function handleNovoItem() {
    router.push({
      pathname: '/detail',
      params: { id: String(0) },
    }); // Ajuste para a rota desejada
  }

  return (    
    <View style={styles.container}>  
      <View style={styles.headerRow}>
        
      </View>

      {/* Lista de cards */}
      {/*<FlatList
        data={itens}
        keyExtractor={(item) => itens.id}
        renderItem={({ item }) => (
          <CardItem item={item} onPress={handlePressCard} />
        )}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        showsVerticalScrollIndicator={false}
      />*/}
      
      <View style={styles.container_view}>
            <FlatList
              data={itens}
              keyExtractor={(item) => String(item.id)}
              contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
              ListEmptyComponent={
                <Text style={styles.vazio}>Nenhum registro. Toque em "+" para criar.</Text>
              }
              renderItem={({ item }) => (
              <TouchableOpacity
              style={styles.card}
              activeOpacity={0.75}
              onPress={() => abrirManutencao(item.id)}
              >
                <View style={styles.iconContainer}>
                  <Ionicons name="document-text-outline" size={28} color="#374151" />
                </View>

                <View style={styles.content}>
                  <Text style={styles.nome} numberOfLines={2}>
                    {item.nome}
                  </Text>

                  {/*<Text style={styles.dataHora}>{item.dataHora}</Text>*/}
                </View>
              </TouchableOpacity>
              )}
            />
      
            {/* id = 0 -> tela de manutenção abre em modo "novo registro" */}
            <TouchableOpacity style={styles.fab} onPress={() => abrirManutencao(0)}>
              <Text style={styles.fabTexto}>+</Text>
            </TouchableOpacity>
          </View>
      <FlatButton
          title=""
          iconName="plus"
          onPress={handleNovoItem}
          style={styles.actionButton}
        />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
   /* alignItems: "center",
    justifyContent: "center",*/
  },
  container_view: { flex: 1, backgroundColor: '#f2f2f7' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  titulo: { fontSize: 18, fontWeight: '600', marginBottom: 4 },
  descricao: { color: '#555', marginBottom: 8 },
  status: { color: '#0a84ff', fontWeight: '500' },
  vazio: { textAlign: 'center', marginTop: 40, color: '#888' },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#0a84ff',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  fabTexto: { color: '#fff', fontSize: 30, lineHeight: 34 },  


  screenTitle: {
    width: '100%',
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 16,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  separator: {
    height: 12,
  },
  /*card: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 88,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    gap: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },*/
  iconContainer: {
    alignSelf: 'stretch',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e5e7eb',
    borderRadius: 10,
  },
  content: {
    flex: 1,
    alignSelf: 'stretch',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nome: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginTop: 10,
  },
  dataHora: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  headerRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  actionButton: {
    paddingHorizontal: 8,
  },
});
