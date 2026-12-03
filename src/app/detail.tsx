import { LinearGradient } from 'expo-linear-gradient';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

import { atualizar, buscarPorId, excluir, inserir } from '../database/database';

interface FormUsuarioData {
  nome: string;
  usuario: string;
  senha: string;
  observacao: string;
}

interface FormularioUsuarioProps {
  valoresIniciais?: Partial<FormUsuarioData>;
  modoEdicao?: boolean;
  onSalvar?: (data: FormUsuarioData) => Promise<void> | void;
  onCancelar?: () => void;
  onDeletar?: () => Promise<void> | void;
}

export default function Detail({
  valoresIniciais,
  modoEdicao = true,
  onSalvar,
  onCancelar,
  onDeletar,
}: FormularioUsuarioProps) {
    const db = useSQLiteContext();
    const { reset } = useForm<FormUsuarioData>(); 
    //const { id } = useLocalSearchParams<{id: string}>();
    const {id: idParam} = useLocalSearchParams<{id?: string}>();
    const id = Number(idParam ?? 0);

    {/* */}
    const[nome, setNome] = useState('');      
    const[usuario, setUsuario] = useState('');
    const[senha, setSenha] = useState('');
    const[observacao, setObservacao] = useState<string | null>('');
    {/* */}
    const [mostrarSenha, setMostrarSenha] = useState(false);

    const usuarioRef = useRef<React.ComponentRef<typeof TextInput>>(null);    
    const senhaRef = useRef<React.ComponentRef<typeof TextInput>>(null);
    const observacaoRef = useRef<React.ComponentRef<typeof TextInput>>(null);

    const {
      control,
      handleSubmit,
      formState: { errors, isSubmitting, isDirty },
    } = useForm<FormUsuarioData>({
    defaultValues: {
      nome: valoresIniciais?.nome ?? '',
      usuario: valoresIniciais?.usuario ?? '',
      senha: valoresIniciais?.senha ?? '',
      observacao: valoresIniciais?.observacao ?? '',
    },
    mode: 'onBlur', // Valida ao sair do campo e no submit, evitando ruído enquanto digita
    });

    useEffect(() => {
      if (id > 0) {
        buscarPorId(db, id).then((reg) => {
          if (!reg) {
            Alert.alert('Atenção', 'Registro não encontrado.');
            router.back();
            return;
          }
          setNome(reg.nome);
          setUsuario(reg.usuario ?? '');
          setSenha(reg.senha);
          setObservacao(reg.observacao);
          
        });
      }
    }, [db, id]);    


  const salvar = async () => {
    if (!nome.trim()) {
      Alert.alert('Atenção', 'Informe o nome.');
      return;
    }
    const dados = {
      nome: nome.trim(),
      usuario: usuario.trim(),
      senha: senha.trim(),
      observacao: observacao ?? ''
    };
    try {
      if (id > 0) await atualizar(db, { id, ...dados });
      else await inserir(db, dados);
      router.back();
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível salvar.');
    }
  };
 
  const confirmarExclusao = () =>
    Alert.alert('Excluir', 'Deseja excluir este registro?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await excluir(db, id);
          router.back();
        },
      },
    ]);    
{/* 
    async function handleFormSubmit(data: FormUsuarioData) {
      const dados = {
        nome: data.nome,
        usuario: data.usuario,
        senha: data.senha,
        observacao: data.observacao
      }
      alert(data.nome)
      await inserir(db, dados);
      router.back();

      if (onSalvar) {
        await onSalvar(data);
      } else {
        Alert.alert('Dados válidos', JSON.stringify(data, null, 2));
      }
    }
      

    function handleConfirmarDelete() {
      Alert.alert(
        'Excluir registro',
        'Tem certeza de que deseja excluir este usuário? Essa ação não poderá ser desfeita.',
        [
          { text: 'Voltar', style: 'cancel' },
          {
            text: 'Excluir',
            style: 'destructive',
            onPress: async () => {
              if (onDeletar) {
                await onDeletar();
              } else {
                Alert.alert('Excluído', 'Registro removido.');
              }
            },
          },
        ]
      );
    }  

    function handleConfirmarCancelar() {
      if (onCancelar) {
        onCancelar();
      } else {
        Alert.alert('Cancelado', 'Alterações descartadas.');
      }
    }
*/}
  return (
    <View style={styles.flex}>
      <Stack.Screen
        options={{
          title: 'Criar/Editar Senha',
          headerTitle: 'Criar/Editar Senha',
          headerShown: true,
          headerTitleAlign: 'center',
        }}/>
      <Text>Detalhe</Text>
      <Text>ID recebido: {id}</Text>
      <LinearGradient
        colors={['#d1d5db', '#ffffff']}
        style={StyleSheet.absoluteFill}
      />
{/*
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
*/}        
      {/*<Text style={styles.screenTitle}>Cadastro de Usuário</Text>*/}
{/* 
      <View style={styles.formCard}>
        {/* Campo Nome 
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Nome</Text>
          <Controller
            control={control}
            name="nome"
            rules={{
              required: 'Informe o nome completo.',
              minLength: {
                value: 2,
                message: 'O nome deve ter pelo menos 2 caracteres.',
              },
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={[
                  styles.input,
                  errors.nome && styles.inputError,
                ]}
                placeholder="Ex.: Nome da credencial"
                placeholderTextColor="#9ca3af"
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                autoCapitalize="words"
                returnKeyType="next"
                onSubmitEditing={()=> usuarioRef.current?.focus()}
                submitBehavior="submit"                
              />
            )}
          />
          {errors.nome && (
            <Text style={styles.errorText}>{errors.nome.message}</Text>
          )}
        </View>

        {/* Campo Usuário 
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Usuário</Text>
          <Controller
            control={control}
            name="usuario"
            rules={{
              required: 'Informe o nome de usuário.',
              minLength: {
                value: 3,
                message: 'O usuário deve ter pelo menos 3 caracteres.',
              },
              pattern: {
                value: /^[a-zA-Z0-9._-]+$/,
                message: 'Use apenas letras, números, ponto, traço ou sublinhado.',
              },
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                ref={usuarioRef}
                style={[
                  styles.input,
                  errors.usuario && styles.inputError,
                ]}
                
                placeholder="Ex.: ana.silva"
                placeholderTextColor="#9ca3af"
                value={value}
                onBlur={onBlur}
                onChangeText={(text) => onChange(text.trim())}
                autoCapitalize="none"
                autoCorrect={false}
                onSubmitEditing={()=> senhaRef.current?.focus()}
                returnKeyType="next"
              />
            )}
          />
          {errors.usuario && (
            <Text style={styles.errorText}>{errors.usuario.message}</Text>
          )}
        </View>

        {/* Campo Senha com Ícone de Olho *
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Senha</Text>
          <Controller
            control={control}
            name="senha"
            rules={{
              required: 'Informe a senha.',
              minLength: {
                value: 3,
                message: 'A senha deve ter pelo menos 3 caracteres.',
              },
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <View
                style={[
                  styles.passwordWrapper,
                  errors.senha && styles.inputError,
                ]}
              >
                <TextInput
                  ref={senhaRef}
                  style={styles.passwordInput}
                  placeholder="Digite sua senha"
                  placeholderTextColor="#9ca3af"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  secureTextEntry={!mostrarSenha}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"                  
                  onSubmitEditing={()=> observacaoRef.current?.focus()}
                  
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setMostrarSenha((prev) => !prev)}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={
                    mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'
                  }
                >
                  <Ionicons
                    name={mostrarSenha ? 'eye-off-outline' : 'eye-outline'}
                    size={22}
                    color="#4b5563"
                  />
                </TouchableOpacity>
              </View>
            )}
          />
          {errors.senha && (
            <Text style={styles.errorText}>{errors.senha.message}</Text>
          )}
        </View>
        {/* Campo Observação 
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Observação</Text>
          <Controller
            control={control}
            name="observacao"
            rules={{
              required: 'Informe o nome completo.',
              minLength: {
                value: 2,
                message: 'O nome deve ter pelo menos 2 caracteres.',
              },
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                ref={observacaoRef}
                multiline
                style={[
                  styles.input_observacao
                ]}
                placeholder="Observação"
                numberOfLines={4}
                maxLength={40}
                placeholderTextColor="#9ca3af"
                value={value}
                onBlur={onBlur}
                onChangeText={onChange}
                textAlignVertical="top" 
                autoCapitalize="words"
                returnKeyType="next"
                onSubmitEditing={() => Keyboard.dismiss()}
              />
            )}
          />
        </View>
      </View>
      </ScrollView>
*/}
      {/* Barra de ações na parte inferior 
      <View style={styles.footer}>
        <View style={styles.actionsRow}>
          {modoEdicao && (
            <TouchableOpacity
              style={[styles.button, styles.deleteButton]}
              onPress={handleConfirmarDelete}
              disabled={isSubmitting}
              activeOpacity={0.8}
            >
              <Ionicons name="trash-outline" size={18} color="#b91c1c" />
              <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={handleConfirmarCancelar}
            disabled={isSubmitting}
            activeOpacity={0.8}
          >
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button,
              styles.saveButton,
              (!isDirty && modoEdicao) && styles.saveButtonSubtle,
              isSubmitting && styles.buttonDisabled,
            ]}
            onPress={()=> {handleSubmit(handleFormSubmit)}}
            disabled={isSubmitting}
            activeOpacity={0.8}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <>
                <Ionicons name="checkmark" size={18} color="#ffffff" />
                <Text style={styles.saveButtonText}>Salvar</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View> 
      </KeyboardAvoidingView>
*/}
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen
        options={{ title: id > 0 ? `Editar #${id}` : 'Novo registro' }}
      />
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.label}>Nome</Text>
        <TextInput
          style={styles.input}
          value={nome}
          onChangeText={setNome}
          placeholder="Ex.: Nome da informação"
        />
 
        <Text style={styles.label}>Usuário</Text>
        <TextInput
          style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
          value={usuario}
          onChangeText={setUsuario}
          placeholder="Nome do usuário..."
        />

        <Text style={styles.label}>Senha</Text>
        <TextInput
          style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
          value={senha}
          onChangeText={setSenha}
          placeholder="Senha"
        />

        <Text style={styles.label}>Observação</Text>
        <TextInput
          style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
          value={observacao ?? ''}
          onChangeText={setObservacao}
          multiline
          placeholder="Nome do usuário..."
        />
 
        <TouchableOpacity style={styles.botaoSalvar} onPress={salvar}>
          <Text style={styles.botaoTexto}>Salvar</Text>
        </TouchableOpacity>
 
        {id > 0 && (
          <TouchableOpacity style={styles.botaoExcluir} onPress={confirmarExclusao}>
            <Text style={styles.botaoTexto}>Excluir</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
      </KeyboardAvoidingView>  
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  flex: {
    flex: 1,
  },
  screen: {
    flex: 1,
    paddingTop: 56,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  screenTitle: {
    width: '100%',
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 20,
  },
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    gap: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 18,
    color: '#111827',
    backgroundColor: '#f9fafb',
  },
  input_observacao: {
    minHeight: 80,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 3,
    fontSize: 18,
    color: '#111827',
    backgroundColor: '#f9fafb',
  },  
  passwordWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    backgroundColor: '#f9fafb',
    overflow: 'hidden',
  },
  passwordInput: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 14,
    fontSize: 18,
    color: '#111827',
  },
  eyeButton: {
    minWidth: 48,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputError: {
    borderColor: '#dc2626',
    backgroundColor: '#fef2f2',
  },
  errorText: {
    fontSize: 12,
    color: '#dc2626',
    marginTop: 2,
  },
  footer: {
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 60,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  button: {
    flex: 1,
    minHeight: 48,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
  deleteButton: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  deleteButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#b91c1c',
  },
  cancelButton: {
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  saveButton: {
    backgroundColor: '#111827',
  },
  saveButtonSubtle: {
    opacity: 0.92,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  buttonDisabled: {
    opacity: 0.5,
  },  

  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#d0d0d5',
    backgroundColor: '#fff',
    marginRight: 8,
  },
  chipAtivo: { backgroundColor: '#0a84ff', borderColor: '#0a84ff' },
  chipTextoAtivo: { color: '#fff' },
  botaoSalvar: {
    backgroundColor: '#0a84ff',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 28,
  },
  botaoExcluir: {
    backgroundColor: '#ff3b30',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  botaoTexto: { color: '#fff', fontWeight: '600', fontSize: 16 },  
});
