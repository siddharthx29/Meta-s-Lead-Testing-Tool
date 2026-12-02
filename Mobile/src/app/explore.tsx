import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { createLead, simulateTestLead } from '@/services/api';

export default function AddLeadScreen() {
  const colors = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [leadId, setLeadId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async () => {
    if (!name.trim() && !email.trim() && !phone.trim()) {
      setStatus({ type: 'error', text: 'Enter at least a name, email, or phone number.' });
      return;
    }

    setSubmitting(true);
    setStatus(null);

    try {
      const created = await createLead({
        lead_id: leadId.trim() || `LEAD_${Date.now()}`,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
      });
      setName('');
      setEmail('');
      setPhone('');
      setLeadId('');
      setStatus({ type: 'success', text: `Saved lead ${created.name || created.lead_id}` });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save lead',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSimulate = async () => {
    setSubmitting(true);
    setStatus(null);

    try {
      const result = await simulateTestLead();
      const created = result.lead;
      setStatus({ type: 'success', text: `Added ${created?.name || 'sample lead'}` });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to add sample lead',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = [
    styles.input,
    {
      color: colors.text,
      backgroundColor: colors.background,
      borderColor: colors.backgroundSelected,
    },
  ];

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}>
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
            <ThemedText type="title">Add Lead</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              New entries are saved to SQLite and pushed to all connected dashboards.
            </ThemedText>

            <ThemedView type="backgroundElement" style={styles.formCard}>
              <View style={styles.field}>
                <ThemedText type="smallBold">Full Name</ThemedText>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Mridula"
                  placeholderTextColor={colors.textSecondary}
                  style={inputStyle}
                />
              </View>

              <View style={styles.field}>
                <ThemedText type="smallBold">Email</ThemedText>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="mridula@gmail.com"
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={inputStyle}
                />
              </View>

              <View style={styles.field}>
                <ThemedText type="smallBold">Phone</ThemedText>
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="9876543210"
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="phone-pad"
                  style={inputStyle}
                />
              </View>

              <View style={styles.field}>
                <ThemedText type="smallBold">Lead ID (optional)</ThemedText>
                <TextInput
                  value={leadId}
                  onChangeText={setLeadId}
                  placeholder="Auto-generated if left blank"
                  placeholderTextColor={colors.textSecondary}
                  autoCapitalize="none"
                  style={inputStyle}
                />
              </View>

              {status ? (
                <ThemedView
                  type="backgroundSelected"
                  style={[
                    styles.banner,
                    status.type === 'error' ? styles.errorBanner : styles.successBanner,
                  ]}>
                  <ThemedText type="small">{status.text}</ThemedText>
                </ThemedView>
              ) : null}

              <View style={styles.actions}>
                <Pressable
                  onPress={handleSubmit}
                  disabled={submitting}
                  style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}>
                  <ThemedText type="smallBold" style={styles.primaryBtnText}>
                    {submitting ? 'Saving...' : 'Save Lead'}
                  </ThemedText>
                </Pressable>

                <Pressable
                  onPress={handleSimulate}
                  disabled={submitting}
                  style={({ pressed }) => [
                    styles.secondaryBtn,
                    { borderColor: colors.backgroundSelected },
                    pressed && styles.pressed,
                  ]}>
                  <ThemedText type="smallBold">Add Sample Lead</ThemedText>
                </Pressable>
              </View>
            </ThemedView>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.four,
    gap: Spacing.three,
    paddingBottom: Spacing.six,
  },
  formCard: {
    padding: Spacing.four,
    borderRadius: Spacing.three,
    gap: Spacing.three,
  },
  field: {
    gap: Spacing.one,
  },
  input: {
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 15,
  },
  banner: {
    padding: Spacing.three,
    borderRadius: Spacing.two,
    borderLeftWidth: 3,
  },
  successBanner: {
    borderLeftColor: '#16A34A',
  },
  errorBanner: {
    borderLeftColor: '#DC2626',
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: '#208AEF',
    paddingVertical: Spacing.three,
    borderRadius: Spacing.two,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
  },
  secondaryBtn: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.two,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
});
