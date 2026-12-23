import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import SystemStatusPage from './pages/SystemStatusPage';
import MotorRegistryPage from './pages/MotorRegistryPage';
import TestRecipesPage from './pages/TestRecipesPage';
import TelemetryPage from './pages/TelemetryPage';
import { MqttProvider } from './hooks/useMqtt';
import { BenchProvider } from './hooks/useBench';
import { DiagProvider } from './hooks/useDiagnostics';
import { ThemeProvider } from './hooks/useTheme';
import { LanguageProvider } from './hooks/useLanguage';

export default function App() {
  return (
    <LanguageProvider>
    <ThemeProvider>
    <MqttProvider>
      <BenchProvider>
      <DiagProvider>
        <Layout>
          <Routes>
            <Route path="/status" element={<SystemStatusPage />} />
            <Route path="/motors" element={<MotorRegistryPage />} />
            <Route path="/recipes" element={<TestRecipesPage />} />
            <Route path="/telemetry" element={<TelemetryPage />} />
            <Route path="*" element={<Navigate to="/status" replace />} />
          </Routes>
        </Layout>
      </DiagProvider>
      </BenchProvider>
    </MqttProvider>
    </ThemeProvider>
    </LanguageProvider>
  );
}
