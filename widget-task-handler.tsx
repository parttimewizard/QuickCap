import * as React from 'react';
import { registerWidgetTaskHandler, WidgetTaskHandlerProps } from 'react-native-android-widget';
import { QuickCapWidget } from './components/widget/QuickCapWidget';
import { SettingsService, WidgetDraft } from './services/SettingsService';

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  const { widgetAction, clickActionData, renderWidget } = props;
  
  console.log('[QuickCap] widgetTaskHandler action:', widgetAction, 'data:', clickActionData);

  const currentState = await SettingsService.loadDraft();
  const settings = await SettingsService.loadSettings();

  switch (widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED':
      renderWidget(<QuickCapWidget draft={currentState} settings={settings} />);
      break;

    case 'WIDGET_CLICK':
      console.log('[QuickCap] Widget Clicked. Data:', clickActionData);
      if (clickActionData?.type === 'selectAmount') {
        const newState = { ...currentState, amount: String(clickActionData.amount) };
        await SettingsService.saveDraft(newState);
        renderWidget(<QuickCapWidget draft={newState} settings={settings} />);
      } else if (clickActionData?.type === 'selectItem') {
        const newState = { ...currentState, item: String(clickActionData.item) };
        await SettingsService.saveDraft(newState);
        renderWidget(<QuickCapWidget draft={newState} settings={settings} />);
      } else if (clickActionData?.type === 'selectCategory') {
        const newState = { ...currentState, category: String(clickActionData.category) };
        await SettingsService.saveDraft(newState);
        renderWidget(<QuickCapWidget draft={newState} settings={settings} />);
      } else if (clickActionData?.type === 'reset') {
        const newState: WidgetDraft = { item: null, amount: null, category: null, pricePage: 0, itemPage: 0, categoryPage: 0 };
        await SettingsService.saveDraft(newState);
        renderWidget(<QuickCapWidget draft={newState} settings={settings} />);
      } else if (clickActionData?.type === 'nextPricePage') {
        const nextPage = ((currentState.pricePage || 0) + 1) % 3; // Cycle 0 -> 1 -> 2 -> 0
        const newState = { ...currentState, pricePage: nextPage };
        await SettingsService.saveDraft(newState);
        renderWidget(<QuickCapWidget draft={newState} settings={settings} />);
      } else if (clickActionData?.type === 'nextItemPage') {
        // Calculate total pages for items
        const quickItems = settings?.quickItems && settings.quickItems.length > 0 
            ? settings.quickItems 
            : ['Coffee', 'Lunch', 'Bus', 'Gas'];
        const itemsPerPage = 4; // 4 items + 1 button = 5 slots
        const totalPages = Math.ceil(quickItems.length / itemsPerPage);
        
        const nextPage = ((currentState.itemPage || 0) + 1) % totalPages;
        const newState = { ...currentState, itemPage: nextPage };
        await SettingsService.saveDraft(newState);
        renderWidget(<QuickCapWidget draft={newState} settings={settings} />);
      } else if (clickActionData?.type === 'nextCategoryPage') {
        // Calculate total pages for categories
        const quickTags = settings?.quickTags && settings.quickTags.length > 0 
            ? settings.quickTags 
            : ['food', 'transport', 'coffee', 'bills'];
        const itemsPerPage = 4; // 4 items + 1 button = 5 slots
        const totalPages = Math.ceil(quickTags.length / itemsPerPage);

        const nextPage = ((currentState.categoryPage || 0) + 1) % totalPages;
        const newState = { ...currentState, categoryPage: nextPage };
        await SettingsService.saveDraft(newState);
        renderWidget(<QuickCapWidget draft={newState} settings={settings} />);
      } else if (clickActionData?.type === 'ignore') {
        // Do nothing, just consume the click
        console.log('[QuickCap] Background click ignored');
      }
      break;

    default:
      break;
  }
}

console.log('[QuickCap] Widget Task Handler registering');
registerWidgetTaskHandler(widgetTaskHandler);
