import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ 
        headerLargeTitleEnabled: true, 
        headerTitle: 'Senhas',
        headerTitleAlign: 'center' }} />
      <Stack.Screen name="detail/[id]" options={{ 
        headerLargeTitleEnabled: true, 
        headerUserInterfaceStyle: 'dark',
        title: 'Criar/Editar Senha' }} />
    </Stack>
  );
}
