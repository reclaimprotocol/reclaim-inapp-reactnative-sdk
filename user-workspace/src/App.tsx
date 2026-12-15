import { useEffect, useState } from 'react';
import {
  Text,
  View,
  StyleSheet,
  TextInput,
  Button,
  ScrollView,
  StatusBar,
  Clipboard,
} from 'react-native';
import { ReclaimVerification } from '@reclaimprotocol/inapp-rn-sdk';
import { Snackbar } from 'react-native-snackbar';
import { SafeAreaView } from 'react-native-safe-area-context';

const reclaimVerification = new ReclaimVerification();

export default function App() {
  // The `verificationUrl` of a session your backend created with Reclaim
  // Builder for the in-app SDK.
  const [verificationUrl, setVerificationUrl] = useState('');
  const [result, setResult] = useState<ReclaimVerification.Response | null>(null);

  useEffect(() => {
    reclaimVerification.addEventListener('sessionIdentityUpdate', (event) => {
      console.info({ type: 'ReclaimEvent', name: 'sessionIdentityUpdate', value: event });
    });

    reclaimVerification.setOverrides({
      logConsumer: {
        onLogs: (log, _) => {
          // You can directly send and handle logs on your server
          // or you can parse logs and view them here
          const entry = reclaimVerification.parseLog(log);
          if (entry.eventType) {
            // Logs that have eventType are important milestones or errors in the user's verification journey
            console.info(`[EVENT] `, entry)
          } else {
            console.info(entry);
          }
        },
        canLogMetadata: true,
        canSdkPrintLogs: true,
      },
    }).catch(e => {
      console.warn({ e });
    });
  }, []);

  const handleStartVerification = async () => {
    const url = verificationUrl.trim();
    if (!url) {
      Snackbar.show({
        text: 'Verification URL is required',
        duration: Snackbar.LENGTH_LONG,
      });
      return;
    }

    try {
      // Your backend receives the verified result through its callback
      // subscription.
      const verificationResult = await reclaimVerification.startVerificationFromUrl(url);
      setResult(verificationResult);
    } catch (error) {
      console.info({
        verificationError: error,
      });
      if (error instanceof ReclaimVerification.ReclaimVerificationException) {
        switch (error.type) {
          case ReclaimVerification.ExceptionType.Cancelled:
            Snackbar.show({
              text: 'Verification cancelled',
              duration: Snackbar.LENGTH_LONG,
            });
            break;
          case ReclaimVerification.ExceptionType.Dismissed:
            Snackbar.show({
              text: 'Verification dismissed',
              duration: Snackbar.LENGTH_LONG,
            });
            break;
          case ReclaimVerification.ExceptionType.SessionExpired:
            Snackbar.show({
              text: 'Verification session expired',
              duration: Snackbar.LENGTH_LONG,
            });
            break;
          case ReclaimVerification.ExceptionType.Failed:
          default:
            Snackbar.show({
              text: 'Verification failed',
              duration: Snackbar.LENGTH_LONG,
            });
        }
      } else {
        Snackbar.show({
          text: error instanceof Error ? error.message : 'An unknown verification error occurred',
          duration: Snackbar.LENGTH_LONG,
        });
      }
    }
  };

  const copyProof = async () => {
    if (!result) {
      Snackbar.show({
        text: 'No proof to copy',
        duration: Snackbar.LENGTH_LONG,
      });
      return;
    }
    try {
      Clipboard.setString(JSON.stringify(result));
      Snackbar.show({
        text: 'Proof copied to clipboard',
        duration: Snackbar.LENGTH_LONG,
      });
    } catch (error) {
      Snackbar.show({
        text: error instanceof Error ? error.message : 'Failed to copy proof',
        duration: Snackbar.LENGTH_LONG,
      });
    }
  }

  const onPing = async () => {
    try {
      const result = await reclaimVerification.ping();
      if (result) {
        Snackbar.show({
          text: 'Received ping',
          duration: Snackbar.LENGTH_LONG,
        });
      }
    } catch (error) {
      console.error(error);
      Snackbar.show({
        text: error instanceof Error ? error.message : 'Ping failed',
        duration: Snackbar.LENGTH_LONG,
      });
    }
  };
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar />

      {/* App Bar */}
      <View style={styles.appBar}>
        <Text style={styles.appBarTitle}>
          Reclaim React Native InApp SDK Example
        </Text>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        <Text style={styles.hint}>
          Create a session on your backend with Reclaim Builder, then paste its verificationUrl.
        </Text>

        <TextInput
          style={styles.input}
          value={verificationUrl}
          onChangeText={setVerificationUrl}
          inputMode="url"
          keyboardType="url"
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="Verification URL"
          placeholderTextColor="#666"
        />

        <Button
          title="Start Verification"
          onPress={handleStartVerification}
          disabled={!verificationUrl.trim()}
        />

        <Text style={styles.button}  />

        <Button
          title="Ping"
          onPress={onPing}
        />

        {/* Result Display */}
        <ScrollView style={styles.resultContainer}>
          {result && (
            <Text style={styles.resultText} onPress={copyProof} >
              {JSON.stringify(result, null, 2)}
            </Text>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  appBar: {
    backgroundColor: '#2196F3',
    padding: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  appBarTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  hint: {
    fontSize: 14,
    color: '#333',
    marginBottom: 12,
  },
  button: {
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    padding: 8,
    marginBottom: 16,
  },
  resultContainer: {
    marginTop: 16,
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    padding: 8,
  },
  resultText: {
    fontFamily: 'monospace',
  },
});
