import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from './theme';

interface PowerUpProps {
  icon: string;
  label: string;
  count: number;
  disabled?: boolean;
  onPress: () => void;
}

function PowerUp({ icon, label, count, disabled, onPress }: PowerUpProps) {
  const inactive = disabled || count <= 0;
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }) => [
        styles.button,
        inactive && styles.buttonDisabled,
        pressed && !inactive && styles.buttonPressed,
      ]}
    >
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{count}</Text>
      </View>
    </Pressable>
  );
}

interface Props {
  undos: number;
  bottles: number;
  reveals: number;
  skips: number;
  canUndo: boolean;
  onUndo: () => void;
  onAddBottle: () => void;
  onReveal: () => void;
  onSkip: () => void;
}

export function PowerUpBar(props: Props) {
  return (
    <View style={styles.bar}>
      <PowerUp icon="↩️" label="Undo" count={props.undos} disabled={!props.canUndo} onPress={props.onUndo} />
      <PowerUp icon="🧪" label="Bottle" count={props.bottles} onPress={props.onAddBottle} />
      <PowerUp icon="🔮" label="Reveal" count={props.reveals} onPress={props.onReveal} />
      <PowerUp icon="⏭️" label="Skip" count={props.skips} onPress={props.onSkip} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    paddingVertical: 10,
  },
  button: {
    width: 68,
    height: 64,
    borderRadius: 14,
    backgroundColor: theme.buttonBottom,
    borderWidth: 2,
    borderColor: theme.buttonTop,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    transform: [{ scale: 0.94 }],
  },
  buttonDisabled: {
    opacity: 0.35,
  },
  icon: {
    fontSize: 22,
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
    color: '#5C3A00',
    marginTop: 1,
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: -8,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    backgroundColor: theme.badge,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
});
