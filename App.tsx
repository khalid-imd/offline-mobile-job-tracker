import React from 'react';
import { StyleSheet } from 'react-native';
import {
  MD3DarkTheme,
  MD3LightTheme,
  PaperProvider,
} from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { JobTrackerScreen } from './src/screens/JobTrackerScreen';
import { useJobStore } from './src/store/useJobStore';

export default function App() {
  const isDarkMode = useJobStore((state) => state.isDarkMode);
  const toggleTheme = useJobStore((state) => state.toggleTheme);
  const activeTheme = isDarkMode ? MD3DarkTheme : MD3LightTheme;

  return (
    <SafeAreaProvider
      style={[
        styles.root,
        { backgroundColor: activeTheme.colors.background },
      ]}
    >
      <PaperProvider theme={activeTheme}>
        <JobTrackerScreen
          isDarkMode={isDarkMode}
          onToggleTheme={toggleTheme}
        />
      </PaperProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
