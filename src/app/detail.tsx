import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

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
    const { id } = useLocalSearchParams<{id: string}>();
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

async function handleFormSubmit(data: FormUsuarioData) {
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

      <KeyboardAvoidingView
              style={styles.flex}
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
      {/*<Text style={styles.screenTitle}>Cadastro de Usuário</Text>*/}

      <View style={styles.formCard}>
        {/* Campo Nome */}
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

        {/* Campo Usuário */}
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

        {/* Campo Senha com Ícone de Olho */}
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
        {/* Campo Observação */}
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

      {/* Barra de ações na parte inferior */}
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
            onPress={()=>{handleSubmit(handleFormSubmit)}}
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
});