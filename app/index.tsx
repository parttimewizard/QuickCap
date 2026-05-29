import * as React from 'react';
import { useState, useCallback, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Alert, AppState } from 'react-native';
import { useRouter, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Settings, Plus, DollarSign } from 'lucide-react-native';
import { requestWidgetUpdate } from 'react-native-android-widget';
import * as Linking from 'expo-linking';
import { Colors } from '../constants/Colors';
import { VaultService } from '../services/VaultService';
import { SettingsService, AppSettings } from '../services/SettingsService';
import { QuickCapWidget } from '../components/widget/QuickCapWidget';
import { DateSelector } from '../components/DateSelector';

export default function Home() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const url = Linking.useURL();
  
  const [item, setItem] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [config, setConfig] = useState<AppSettings | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const nameInputRef = useRef<TextInput>(null);
  const amountInputRef = useRef<TextInput>(null);

  const reloadDraft = useCallback(async () => {
    const draft = await SettingsService.loadDraft();
    console.log('[Home] Reloading draft from storage:', draft);
    if (draft.amount) {
      setAmount(draft.amount);
    }
    if (draft.item) {
      setItem(draft.item);
    }
    if (draft.category) {
      setSelectedTags([draft.category]);
    }
  }, []);

  // Sync with AppState changes
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        console.log('[Home] App became active, reloading draft...');
        reloadDraft();
      }
    });
    return () => subscription.remove();
  }, [reloadDraft]);

  // Trigger widget update on mount
  useEffect(() => {
    console.log('[QuickCap] Requesting widget update from foreground app...');
    try {
        requestWidgetUpdate({
          widgetName: 'QuickCapWidget',
          renderWidget: (props) => {
              console.log('[QuickCap] Foreground renderWidget callback called');
              return <QuickCapWidget />;
          },
        });
    } catch (e) {
        console.error('[QuickCap] Failed to update widget:', e);
    }
  }, []);

  // Handle Deep Links via Linking API (more robust)
  useEffect(() => {
    console.log('[Home] Raw URL received:', url);
    if (url) {
        const parsed = Linking.parse(url);
        console.log('[Home] Parsed URL:', parsed);
        
        const { queryParams } = parsed;
        
        if (queryParams?.amount) {
            console.log('[Home] Setting amount from URL:', queryParams.amount);
            setAmount(queryParams.amount as string);
        }
        if (queryParams?.item) {
            console.log('[Home] Setting item from URL:', queryParams.item);
            setItem(queryParams.item as string);
        }
        if (queryParams?.category) {
            console.log('[Home] Setting category from URL:', queryParams.category);
            setSelectedTags([queryParams.category as string]);
        }
        
        if (queryParams?.focus === 'amount') {
            setTimeout(() => amountInputRef.current?.focus(), 500);
        } else {
            setTimeout(() => nameInputRef.current?.focus(), 500);
        }
    }
  }, [url]);

  // Also handle params from expo-router (fallback)
  useEffect(() => {
    console.log('[Home] Params received:', params);
    if (params.amount) {
      setAmount(params.amount as string);
    }
    if (params.item) {
      setItem(params.item as string);
    }
    if (params.category) {
      setSelectedTags([params.category as string]);
    }
  }, [params.amount, params.item, params.category]);

  // Reload settings and check for widget draft whenever the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      SettingsService.loadSettings().then(setConfig);
      reloadDraft();
    }, [reloadDraft])
  );

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleCapture = async () => {
    if (!item && !amount) {
      Alert.alert('Empty', 'Please enter an item or amount.');
      return;
    }

    setIsSaving(true);
    const tagsString = selectedTags.map(t => `#${t}`).join(' ');
    console.log('[Home] Capturing:', { item, amount, tagsString });
    const entry = `- ${item} $${amount} ${tagsString}`.trim();

    try {
      await VaultService.appendEntry(entry, selectedDate);
      // Clear widget draft after successful capture
      const emptyDraft = { item: null, amount: null, category: null, pricePage: 0, itemPage: 0, categoryPage: 0 };
      await SettingsService.saveDraft(emptyDraft);
      requestWidgetUpdate({
        widgetName: 'QuickCapWidget',
        renderWidget: () => <QuickCapWidget draft={emptyDraft} />,
      });

      Alert.alert('Captured', entry);
      // Reset form
      setItem('');
      setAmount('');
      setSelectedTags([]);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to save entry. Check permissions in Settings.');
    } finally {
      setIsSaving(false);
    }
  };

  const quickAmounts = config?.quickAmounts || [];
  const quickTags = config?.quickTags || [];
  const quickItems = config?.quickItems || [];

  // Filter items based on input text (Autocomplete)
  const filteredItems = React.useMemo(() => {
    if (!item) return quickItems;
    const lowerInput = item.toLowerCase();
    return quickItems.filter(i => i.toLowerCase().includes(lowerInput));
  }, [item, quickItems]);

  return (
    <View style={styles.container}>
      {/* Header Actions */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/settings')} style={styles.iconButton}>
          <Settings color={Colors.textDim} size={24} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Date Selector */}
        <DateSelector selectedDate={selectedDate} onSelectDate={setSelectedDate} />

        {/* Main Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Item</Text>
          <TextInput
            ref={nameInputRef}
            style={styles.mainInput}
            placeholder="What did you pay for?"
            placeholderTextColor={Colors.textDim}
            value={item}
            onChangeText={setItem}
            returnKeyType="next"
            blurOnSubmit={false}
          />
        </View>

        {/* Quick Items */}
        <View style={styles.chipsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {filteredItems.map(itm => (
              <TouchableOpacity
                key={itm}
                style={[styles.chip, item === itm && styles.chipActive]}
                onPress={() => setItem(itm)}
              >
                <Text style={[styles.chipText, item === itm && styles.chipTextActive]}>{itm}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Amount</Text>
          <View style={styles.amountContainer}>
            <DollarSign color={Colors.primary} size={24} style={styles.currencyIcon} />
            <TextInput
              ref={amountInputRef}
              style={styles.amountInput}
              placeholder="0.00"
              placeholderTextColor={Colors.textDim}
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
            />
          </View>
        </View>

        {/* Quick Amounts */}
        <View style={styles.chipsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {quickAmounts.map(amt => (
              <TouchableOpacity
                key={amt}
                style={[styles.chip, amount === amt && styles.chipActive]}
                onPress={() => setAmount(amt)}
              >
                <Text style={[styles.chipText, amount === amt && styles.chipTextActive]}>${amt}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Tags */}
        <Text style={styles.label}>Tags</Text>
        <View style={styles.chipsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {quickTags.map(tag => (
              <TouchableOpacity
                key={tag}
                style={[styles.chip, selectedTags.includes(tag) && styles.chipActive]}
                onPress={() => toggleTag(tag)}
              >
                <Text style={[styles.chipText, selectedTags.includes(tag) && styles.chipTextActive]}>#{tag}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </ScrollView>

      {/* Footer / Capture Button */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.captureButton, isSaving && styles.captureButtonDisabled]} 
          onPress={handleCapture}
          disabled={isSaving}
        >
          <Plus color="#000" size={32} />
          <Text style={styles.captureText}>{isSaving ? 'Saving...' : 'Capture'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: 16,
    alignItems: 'flex-end',
  },
  iconButton: {
    padding: 8,
  },
  scrollContent: {
    padding: 24,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    color: Colors.textDim,
    fontSize: 14,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  mainInput: {
    fontSize: 28,
    color: Colors.text,
    borderBottomWidth: 2,
    borderBottomColor: Colors.surface,
    paddingVertical: 8,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: Colors.surface,
  },
  currencyIcon: {
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 32,
    color: Colors.primary,
    fontWeight: 'bold',
    paddingVertical: 8,
  },
  chipsContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    marginHorizontal: -24, // bleed to edges
    paddingHorizontal: 24,
  },
  chip: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    color: Colors.text,
    fontSize: 16,
  },
  chipTextActive: {
    color: '#000',
    fontWeight: 'bold',
  },
  footer: {
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: Colors.surface,
  },
  captureButton: {
    backgroundColor: Colors.accent,
    borderRadius: 16,
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureButtonDisabled: {
    opacity: 0.7,
  },
  captureText: {
    color: '#000',
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
