import { Stack } from "expo-router";
import { SQLiteProvider } from 'expo-sqlite';
import { migrateDb } from '../database/database';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="app.db" onInit={migrateDb}>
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
    </SQLiteProvider>
  );
}
