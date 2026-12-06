import { ReclaimVerification } from '@reclaimprotocol/inapp-rn-sdk';
import React, { useState } from 'react';
import { Button, Clipboard, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Snackbar from 'react-native-snackbar';

export default function HomeScreen() {
    // The `verificationUrl` of a session your backend created with Reclaim
    // Builder for the in-app SDK.
    const [verificationUrl, setVerificationUrl] = useState('');
    const [result, setResult] = useState<ReclaimVerification.Response | null>(null);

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
            const reclaimVerification = new ReclaimVerification();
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
            const reclaimVerification = new ReclaimVerification();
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
        <SafeAreaView style={{ flex: 1, backgroundColor: '#ffffff' }}>
            <Text style={{ fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 20, color: '#000000' }}>
                Reclaim InApp React Native Expo Example
            </Text>

            <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
                <Text style={{ fontSize: 14, color: '#333333', marginBottom: 12 }}>
                    Create a session on your backend with Reclaim Builder, then paste its verificationUrl.
                </Text>
                <Text style={{ fontSize: 16, fontWeight: '600', marginBottom: 8, color: '#000000' }}>
                    Verification URL
                </Text>
                <TextInput
                    style={{
                        borderWidth: 1,
                        borderColor: '#cccccc',
                        borderRadius: 8,
                        padding: 12,
                        fontSize: 16,
                        backgroundColor: '#ffffff',
                    }}
                    inputMode="url"
                    keyboardType="url"
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={verificationUrl}
                    onChangeText={setVerificationUrl}
                    placeholder="Enter verification URL"
                    placeholderTextColor="#999999"
                />
            </View>

            <Button
                title="Start Verification"
                onPress={handleStartVerification}
                disabled={!verificationUrl.trim()}
            />

            {/* Result Display */}
            <ScrollView style={{
                marginTop: 16,
                flex: 1,
                borderWidth: 1,
                borderColor: '#ccc',
                borderRadius: 4,
                padding: 8,
            }}>
                <Text style={{
                    fontFamily: 'monospace',
                }}  >
                    Results:
                </Text>
                {result && (
                    <Text style={{
                        fontFamily: 'monospace',
                    }} onPress={copyProof} >
                        {JSON.stringify(result, null, 2)}
                    </Text>
                )}
            </ScrollView>

            <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
                <Button
                    title="Ping"
                    onPress={onPing}
                />
            </View>


        </SafeAreaView>
    );
}
