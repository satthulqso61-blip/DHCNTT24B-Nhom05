import { StatusBar } from 'expo-status-bar';
import { BookProvider } from './src/context/BookContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <BookProvider>
      <StatusBar style="dark" />
      <AppNavigator />
    </BookProvider>
  );
}
