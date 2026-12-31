import { StatusBar } from 'expo-status-bar';
import { ToastProvider } from './src/components/Toast';
import { BookProvider } from './src/context/BookContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <BookProvider>
      <ToastProvider>
        <StatusBar style="dark" />
        <AppNavigator />
      </ToastProvider>
    </BookProvider>
  );
}
