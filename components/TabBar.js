import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../lib/theme';
import { useLanguage } from '../lib/i18n';

// Floating rounded tab bar (same idea as LARI2Gether's): the active icon grows and
// drops a little while its label fades out.
const ICONS = {
  Home: 'home',
  Convert: 'swap-horizontal',
  Learn: 'book',
  Quiz: 'game-controller',
  Profile: 'person',
};

function TabBarButton({ routeName, label, focused, color, onPress, onLongPress }) {
  const scale = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(scale, { toValue: focused ? 1 : 0, useNativeDriver: true, friction: 6 }).start();
  }, [focused, scale]);

  const iconStyle = {
    transform: [
      { scale: scale.interpolate({ inputRange: [0, 1], outputRange: [1, 1.3] }) },
      { translateY: scale.interpolate({ inputRange: [0, 1], outputRange: [0, 7] }) },
    ],
  };
  const textStyle = { opacity: scale.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) };
  const icon = ICONS[routeName] || 'ellipse';

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={styles.button}
      accessibilityRole="button"
      accessibilityState={focused ? { selected: true } : {}}
      accessibilityLabel={label}
    >
      <Animated.View style={iconStyle}>
        <Ionicons name={focused ? icon : `${icon}-outline`} size={22} color={color} />
      </Animated.View>
      <Animated.Text style={[{ color, fontSize: 11, fontWeight: '600' }, textStyle]}>{label}</Animated.Text>
    </Pressable>
  );
}

export default function TabBar({ state, descriptors, navigation }) {
  const themed = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();

  return (
    <View style={[themed.tabbar, { bottom: Math.max(insets.bottom, 12) + 8 }]}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label = options.tabBarLabel ?? options.title ?? route.name;
        const focused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
        };
        const onLongPress = () => navigation.emit({ type: 'tabLongPress', target: route.key });

        return (
          <TabBarButton
            key={route.key}
            routeName={route.name}
            label={t(label)}
            focused={focused}
            color={focused ? colors.tabActive : colors.tabInactive}
            onPress={onPress}
            onLongPress={onLongPress}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
});

const makeStyles = (colors) => StyleSheet.create({
  tabbar: {
    position: 'absolute',
    left: 15,
    right: 15,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.tabBar,
    paddingVertical: 14,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: colors.isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 10,
    shadowOpacity: 0.1,
    elevation: 8,
  },
});
