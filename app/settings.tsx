import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Colors } from '../constants/Colors';
import { SettingsService, AppSettings } from '../services/SettingsService';
import { useRouter } from 'expo-router';
import * as FileSystem from 'expo-file-system';
import { requestWidgetUpdate } from 'react-native-android-widget';
import { QuickCapWidget } from '../components/widget/QuickCapWidget';

const { StorageAccessFramework } = FileSystem;

export default function SettingsScreen() {
  const router = useRouter();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [dirty, setDirty] = useState(false);
  
  const [tagsInput, setTagsInput] = useState('');
  const [amountsInput, setAmountsInput] = useState('');
  const [itemsInput, setItemsInput] = useState('');

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const s = await SettingsService.loadSettings();
    setSettings(s);
    setTagsInput(s.quickTags.join(', '));
    setAmountsInput(s.quickAmounts.join(', '));
    setItemsInput(s.quickItems.join(', '));
  };

  const handleSave = async () => {
    if (!settings) return;
    
    const finalTags = parseArray(tagsInput);
    const finalAmounts = parseArray(amountsInput);
    const finalItems = parseArray(itemsInput);
    
    const finalSettings = {
      ...settings,
      quickTags: finalTags,
      quickAmounts: finalAmounts,
      quickItems: finalItems
    };

    await SettingsService.saveSettings(finalSettings);
    setSettings(finalSettings); 
    setDirty(false);

    try {
        const draft = await SettingsService.loadDraft();
        requestWidgetUpdate({
            widgetName: 'QuickCapWidget',
            renderWidget: () => <QuickCapWidget draft={draft} settings={finalSettings} />,
        });
    } catch (e) {
        console.error('Failed to update widget settings:', e);
    }

    Alert.alert('Saved', 'Settings updated.');
  };

  const update = (key: keyof AppSettings, val: any) => {
    if (!settings) return;
    setSettings({ ...settings, [key]: val });
    setDirty(true);
  };

  const parseArray = (val: string) => {
    return val.split(',').map(s => s.trim()).filter(s => s.length > 0);
  };

  const onTagsChange = (text: string) => {
    setTagsInput(text);
    setDirty(true);
  };

  const onAmountsChange = (text: string) => {
    setAmountsInput(text);
    setDirty(true);
  };

  const onItemsChange = (text: string) => {
    setItemsInput(text);
    setDirty(true);
  };

  const pickVault = async () => {
    try {
      const permissions = await StorageAccessFramework.requestDirectoryPermissionsAsync();
      if (permissions.granted) {
        const uri = permissions.directoryUri;
        update('vaultUri', uri);
        Alert.alert('Success', 'Vault folder selected!');
      } else {
        Alert.alert('Cancelled', 'Permission not granted');
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to pick directory');
    }
  };

  const resetToDefaults = () => {
    const defaults = SettingsService.getDefaults();
    setSettings(defaults);
    setTagsInput(defaults.quickTags.join(', '));
    setAmountsInput(defaults.quickAmounts.join(', '));
    setItemsInput(defaults.quickItems.join(', '));
    setDirty(true);
  };

  if (!settings) return <View style={styles.container}><Text style={{color: Colors.text}}>Loading...</Text></View>;

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 80}
    >
      <ScrollView 
        style={styles.container} 
        contentContainerStyle={{paddingBottom: 300}}
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets={true}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Configuration</Text>
          {dirty && (
            <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
          )}
        </View>
        
        <View style={styles.section}>
          <Text style={styles.label}>Vault Location</Text>
          {settings.vaultUri ? (
            <View>
              <Text style={styles.pathText} numberOfLines={2}>
                {decodeURIComponent(settings.vaultUri)}
              </Text>
              <TouchableOpacity onPress={pickVault} style={styles.outlineButton}>
                <Text style={styles.outlineButtonText}>Change Folder</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={pickVault} style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Select Vault Folder</Text>
            </TouchableOpacity>
          )}
          <Text style={styles.hint}>
            Select the folder where your Daily Notes are stored.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Section Header</Text>
          <TextInput 
            style={styles.input} 
            value={settings.headerName} 
            onChangeText={(t) => update('headerName', t)}
          />
          <Text style={styles.hint}>
            The header under which new items will be added.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>File Name Format</Text>
          <TextInput 
            style={styles.input} 
            value={settings.dailyNoteFormat} 
            onChangeText={(t) => update('dailyNoteFormat', t)}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Note Template</Text>
          <TextInput 
            style={[styles.input, { height: 120, textAlignVertical: 'top' }]} 
            value={settings.dailyNoteTemplate} 
            onChangeText={(t) => update('dailyNoteTemplate', t)}
            multiline
            placeholder="# {{date}}\n\n{{content}}"
          />
          <Text style={styles.hint}>
            Use {'{{date}}'} for the filename and {'{{content}}'} for where the expenses should go.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Quick Items (Comma Separated)</Text>
          <TextInput 
            style={styles.input} 
            value={itemsInput} 
            onChangeText={onItemsChange}
            placeholder="Coffee, Lunch, Bus"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Quick Tags (Comma Separated)</Text>
          <TextInput 
            style={styles.input} 
            value={tagsInput} 
            onChangeText={onTagsChange}
            placeholder="food, transport, bills"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Quick Amounts (Comma Separated)</Text>
          <TextInput 
            style={styles.input} 
            value={amountsInput} 
            onChangeText={onAmountsChange}
            placeholder="5, 10, 20"
            keyboardType="numeric"
          />
        </View>

        <TouchableOpacity onPress={resetToDefaults} style={styles.resetButton}>
          <Text style={styles.resetText}>Reset to Defaults</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  saveText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  section: {
    marginBottom: 24,
  },
  label: {
    color: Colors.textDim,
    fontSize: 14,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: Colors.surface,
    color: Colors.text,
    padding: 16,
    borderRadius: 8,
    fontSize: 16,
  },
  pathText: {
    color: Colors.accent,
    fontSize: 14,
    marginBottom: 8,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  hint: {
    color: Colors.textDim,
    fontSize: 12,
    marginTop: 8,
  },
  resetButton: {
    marginTop: 20,
    alignItems: 'center',
  },
  resetText: {
    color: Colors.error,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  outlineButton: {
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  outlineButtonText: {
    color: Colors.text,
  }
});
