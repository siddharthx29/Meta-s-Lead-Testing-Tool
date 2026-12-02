import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { connectSocket, getLeads, simulateTestLead } from '@/services/api';

type Lead = {
  id?: number;
  lead_id: string;
  name: string;
  email: string;
  phone: string;
  created_at: string;
};

export default function HomeScreen() {
  const colors = useTheme();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [totalLeads, setTotalLeads] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  const loadLeads = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const data: Lead[] = await getLeads();
      setLeads(data);
      setTotalLeads(data.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load leads');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      setLoading(true);
      setError(null);

      try {
        const data: Lead[] = await getLeads();
        if (!isMounted) return;
        setLeads(data);
        setTotalLeads(data.length);
      } catch (err) {
        if (!isMounted) return;
        setError(err instanceof Error ? err.message : 'Unable to load leads');
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    init();

    const socket = connectSocket();

    const handleNewLead = (newLead: Lead) => {
      setLeads((prev) => {
        const exists = prev.some((item) => item.lead_id === newLead.lead_id);
        if (exists) {
          return prev;
        }
        setTotalLeads((count) => count + 1);
        return [newLead, ...prev];
      });
    };

    socket.on('new_lead', handleNewLead);

    return () => {
      isMounted = false;
      socket.off('new_lead', handleNewLead);
      socket.disconnect();
    };
  }, []);

  const handleSimulateLead = async () => {
    if (simulating) return;
    setSimulating(true);
    setError(null);

    try {
      await simulateTestLead();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to simulate lead');
    } finally {
      setSimulating(false);
    }
  };

  const normalizedQuery = query.trim().toLowerCase();
  const filteredLeads = normalizedQuery
    ? leads.filter((item) =>
        [item.name, item.email, item.phone, item.lead_id]
          .filter(Boolean)
          .some((field) => field.toLowerCase().includes(normalizedQuery))
      )
    : leads;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <ThemedText type="title">Meta Leads</ThemedText>
          <View style={styles.headerActions}>
            <Pressable
              onPress={handleSimulateLead}
              disabled={simulating}
              style={({ pressed }) => [styles.simButton, pressed && styles.simButtonPressed]}>
              <ThemedText type="smallBold" style={styles.simButtonText}>
                {simulating ? 'Sending...' : '+ Add Sample'}
              </ThemedText>
            </Pressable>
            <ThemedView type="backgroundElement" style={styles.countBadge}>
              <ThemedText type="smallBold">Total: {totalLeads}</ThemedText>
            </ThemedView>
          </View>
        </View>

        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search name, email, phone, or ID..."
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.searchInput,
            {
              color: colors.text,
              backgroundColor: colors.backgroundElement,
              borderColor: colors.backgroundSelected,
            },
          ]}
        />

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" />
          </View>
        ) : error ? (
          <ThemedView type="backgroundElement" style={styles.emptyCard}>
            <ThemedText type="smallBold">Connection Error</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {error}
            </ThemedText>
          </ThemedView>
        ) : (
          <FlatList
            data={filteredLeads}
            keyExtractor={(item) => item.lead_id}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={() => loadLeads(true)} />
            }
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <ThemedView type="backgroundElement" style={styles.emptyCard}>
                <ThemedText type="small" themeColor="textSecondary">
                  {normalizedQuery
                    ? 'No matching leads found.'
                    : 'No leads yet. New leads will appear here in real time.'}
                </ThemedText>
              </ThemedView>
            }
            renderItem={({ item }) => (
              <ThemedView type="backgroundElement" style={styles.card}>
                <View style={styles.cardTop}>
                  <ThemedText type="subtitle">{item.name || 'Unnamed Lead'}</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {new Date(item.created_at).toLocaleString()}
                  </ThemedText>
                </View>
                {item.email ? (
                  <ThemedText type="small" themeColor="textSecondary">
                    {item.email}
                  </ThemedText>
                ) : null}
                {item.phone ? (
                  <ThemedText type="small" themeColor="textSecondary">
                    {item.phone}
                  </ThemedText>
                ) : null}
                <ThemedText type="small" themeColor="textSecondary">
                  ID: {item.lead_id}
                </ThemedText>
              </ThemedView>
            )}
          />
        )}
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
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.three,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  simButton: {
    backgroundColor: '#208AEF',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.two,
  },
  simButtonPressed: {
    opacity: 0.75,
  },
  simButtonText: {
    color: '#FFFFFF',
  },
  countBadge: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.two,
  },
  searchInput: {
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    marginBottom: Spacing.three,
    fontSize: 14,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    gap: Spacing.three,
    paddingBottom: Spacing.six,
  },
  card: {
    padding: Spacing.four,
    borderRadius: Spacing.three,
    gap: Spacing.one,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
    flexWrap: 'wrap',
  },
  emptyCard: {
    padding: Spacing.four,
    borderRadius: Spacing.three,
    alignItems: 'center',
  },
});
