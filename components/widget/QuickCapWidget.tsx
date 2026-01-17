import * as React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';
import { WidgetDraft, AppSettings } from '../../services/SettingsService';

interface QuickCapWidgetProps {
  draft?: WidgetDraft;
  settings?: AppSettings;
}

export function QuickCapWidget({ draft, settings }: QuickCapWidgetProps) {
  const selectedItem = draft?.item;
  const selectedAmount = draft?.amount;
  const selectedCategory = draft?.category;
  const pricePage = draft?.pricePage || 0;
  const itemPage = draft?.itemPage || 0;
  const categoryPage = draft?.categoryPage || 0;

  const quickItems = settings?.quickItems && settings.quickItems.length > 0 
    ? settings.quickItems 
    : ['Coffee', 'Lunch', 'Bus', 'Gas'];
    
  const quickTags = settings?.quickTags && settings.quickTags.length > 0 
    ? settings.quickTags 
    : ['food', 'transport', 'coffee', 'bills'];
  
  // Pagination Logic for Items
  const itemsPerPage = 4;
  const showItemMore = quickItems.length > 5; // Allow 5 items to fit without button
  const currentItems = showItemMore 
    ? quickItems.slice(itemPage * itemsPerPage, (itemPage * itemsPerPage) + itemsPerPage)
    : quickItems.slice(0, 5);

  // Pagination Logic for Categories
  const catsPerPage = 4;
  const showCategoryMore = quickTags.length > 5;
  const currentTags = showCategoryMore
    ? quickTags.slice(categoryPage * catsPerPage, (categoryPage * catsPerPage) + catsPerPage)
    : quickTags.slice(0, 5);

  // Define Price Pages
  const pricePages = [
    ['5', '10', '15', '20'],        // Low
    ['50', '100', '150', '200'],    // Mid
    ['500', '1000', '2000', '5000'] // High
  ];
  
  const currentPrices = pricePages[pricePage] || pricePages[0];

  const getTextStyle = (selected: boolean) => ({
    color: selected ? '#000000' : '#FFFFFF',
    fontSize: 13,
    fontWeight: (selected ? 'bold' : 'normal') as any,
  });

  const launchLink = `quickcap://home?focus=name${selectedItem ? `&item=${selectedItem}` : ''}${selectedAmount ? `&amount=${selectedAmount}` : ''}${selectedCategory ? `&category=${selectedCategory}` : ''}`;

  return (
    <FlexWidget
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: '#1A1A1A',
        flexDirection: 'column',
        padding: 12,
        borderRadius: 16,
      }}
      clickAction="WIDGET_CLICK"
      clickActionData={{ type: 'ignore' }}
    >
      {/* Header */}
      <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12, alignItems: 'center' }}>
        <TextWidget
          text="QuickCap"
          style={{ fontSize: 16, color: '#FFD700', fontWeight: 'bold' }}
        />
        <FlexWidget 
            style={{ padding: 4 }}
            clickAction="WIDGET_CLICK" 
            clickActionData={{ type: 'reset' }}
        >
            <TextWidget text="Reset" style={{ fontSize: 12, color: '#888888' }} />
        </FlexWidget>
      </FlexWidget>

      {/* Row 1: Items (Paginated) */}
      <FlexWidget style={{ flexDirection: 'row', marginBottom: 8, alignItems: 'center' }}>
        {currentItems.map((item) => (
          <FlexWidget 
            key={item} 
            style={{
                flex: 1,
                backgroundColor: selectedItem === item ? '#FFD700' : '#333333',
                borderRadius: 8,
                paddingVertical: 12,
                paddingHorizontal: 12,
                marginRight: 6,
                alignItems: 'center',
                justifyContent: 'center',
            }}
            clickAction="WIDGET_CLICK" 
            clickActionData={{ type: 'selectItem', item }}
          >
            <TextWidget text={item} style={getTextStyle(selectedItem === item) as any} />
          </FlexWidget>
        ))}

        {showItemMore && (
            <FlexWidget 
                style={{ 
                    backgroundColor: '#222222', 
                    borderRadius: 8, 
                    width: 40,
                    paddingVertical: 12,
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
                clickAction="WIDGET_CLICK"
                clickActionData={{ type: 'nextItemPage' }}
            >
                <TextWidget text=">" style={{ color: '#AAAAAA', fontSize: 16, fontWeight: 'bold' }} />
            </FlexWidget>
        )}
      </FlexWidget>

      {/* Row 2: Categories (Paginated) */}
      <FlexWidget style={{ flexDirection: 'row', marginBottom: 8, alignItems: 'center' }}>
        {currentTags.map((cat) => (
          <FlexWidget 
            key={cat} 
            style={{
                flex: 1,
                backgroundColor: selectedCategory === cat ? '#FFD700' : '#2A2A2A',
                borderColor: selectedCategory === cat ? '#FFD700' : '#555555',
                borderWidth: 1,
                borderRadius: 8,
                paddingVertical: 12,
                paddingHorizontal: 12,
                marginRight: 6,
                alignItems: 'center',
                justifyContent: 'center',
            }}
            clickAction="WIDGET_CLICK" 
            clickActionData={{ type: 'selectCategory', category: cat }}
          >
            <TextWidget text={`#${cat}`} style={getTextStyle(selectedCategory === cat) as any} />
          </FlexWidget>
        ))}

        {showCategoryMore && (
            <FlexWidget 
                style={{ 
                    backgroundColor: '#222222', 
                    borderRadius: 8, 
                    width: 40,
                    paddingVertical: 12,
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
                clickAction="WIDGET_CLICK"
                clickActionData={{ type: 'nextCategoryPage' }}
            >
                <TextWidget text=">" style={{ color: '#AAAAAA', fontSize: 16, fontWeight: 'bold' }} />
            </FlexWidget>
        )}
      </FlexWidget>

      {/* Row 3: Prices (Paginated) */}
      <FlexWidget style={{ flexDirection: 'row', marginBottom: 12, alignItems: 'center' }}>
        {currentPrices.map((amt) => (
          <FlexWidget 
            key={amt} 
            style={{
                flex: 1,
                backgroundColor: selectedAmount === amt ? '#FFD700' : '#444444',
                borderRadius: 8,
                paddingVertical: 12,
                paddingHorizontal: 12,
                marginRight: 6,
                alignItems: 'center',
                justifyContent: 'center',
            }}
            clickAction="WIDGET_CLICK" 
            clickActionData={{ type: 'selectAmount', amount: amt }}
          >
            <TextWidget text={`$${amt}`} style={getTextStyle(selectedAmount === amt) as any} />
          </FlexWidget>
        ))}

        {/* Price Pager Button */}
        <FlexWidget 
            style={{ 
                backgroundColor: '#222222', 
                borderRadius: 8, 
                width: 40,
                paddingVertical: 12,
                marginLeft: 0,
                alignItems: 'center',
                justifyContent: 'center',
            }}
            clickAction="WIDGET_CLICK"
            clickActionData={{ type: 'nextPricePage' }}
        >
            <TextWidget text=">" style={{ color: '#AAAAAA', fontSize: 16, fontWeight: 'bold' }} />
        </FlexWidget>
      </FlexWidget>

      {/* Action Button */}
      <FlexWidget
        style={{
          backgroundColor: (selectedAmount && (selectedItem || selectedCategory)) ? '#FFD700' : '#333333',
          borderRadius: 8,
          paddingVertical: 16,
          paddingHorizontal: 12,
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 4
        }}
        clickAction="OPEN_APP"
        clickActionData={{ link: launchLink }}
      >
        <TextWidget 
            text={(selectedAmount && (selectedItem || selectedCategory)) ? `Save $${selectedAmount}` : "Register Transaction"} 
            style={{ color: (selectedAmount && (selectedItem || selectedCategory)) ? '#000000' : '#888888', fontWeight: 'bold', fontSize: 16 }} 
        />
      </FlexWidget>
    </FlexWidget>
  );
}
