import { StatusBar } from 'expo-status-bar';
import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useGame } from '../state/useGame';
import { Bottle } from './Bottle';
import { PowerUpBar } from './PowerUpBar';
import { theme } from './theme';

const MAX_PER_ROW = 6;

export function GameScreen() {
  const game = useGame();
  const { width: screenWidth } = useWindowDimensions();

  const rows = useMemo(() => {
    const n = game.tubes.length;
    if (n === 0) return [] as number[][];
    const rowCount = Math.ceil(n / MAX_PER_ROW);
    const perRow = Math.ceil(n / rowCount);
    const result: number[][] = [];
    for (let r = 0; r < rowCount; r++) {
      const indices = [];
      for (let i = r * perRow; i < Math.min(n, (r + 1) * perRow); i++) indices.push(i);
      result.push(indices);
    }
    return result;
  }, [game.tubes.length]);

  const widest = rows.reduce((m, r) => Math.max(m, r.length), 1);
  const bottleWidth = Math.min(54, (screenWidth - 32 - widest * 10) / widest);
  const bottleHeight = bottleWidth * 0.62 * game.config.capacity;

  if (!game.loaded) {
    return (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator color={theme.gold} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <View style={styles.wizardCircle}>
          <Text style={styles.wizard}>🧙‍♂️</Text>
        </View>
        <Text style={styles.levelText}>Level {game.level}</Text>
        <Pressable onPress={game.restart} style={styles.restartButton} hitSlop={8}>
          <Text style={styles.restartIcon}>↻</Text>
        </Pressable>
      </View>

      <Text style={styles.moves}>Moves: {game.moves}</Text>

      <View style={styles.board}>
        {rows.map((row, r) => (
          <View key={r} style={styles.row}>
            {row.map((i) => (
              <Bottle
                key={i}
                tube={game.tubes[i]}
                capacity={game.config.capacity}
                selected={game.selected === i}
                width={bottleWidth}
                height={bottleHeight}
                onPress={() => game.tapTube(i)}
              />
            ))}
          </View>
        ))}
      </View>

      <PowerUpBar
        undos={game.undosLeft}
        bottles={game.bottlesLeft}
        reveals={game.revealsLeft}
        skips={game.skipsLeft}
        canUndo={game.canUndo}
        onUndo={game.undo}
        onAddBottle={game.addBottle}
        onReveal={game.revealAll}
        onSkip={game.skipLevel}
      />

      {game.won && (
        <Overlay
          title="✨ Level Complete! ✨"
          subtitle={`Solved in ${game.moves} moves`}
          actions={[{ label: `Level ${game.level + 1}  →`, onPress: game.nextLevel, primary: true }]}
        />
      )}

      {game.stuck && (
        <Overlay
          title="🪄 Out of Moves!"
          subtitle="The potions are stuck. Try again or undo."
          actions={[
            { label: 'Restart Level', onPress: game.restart, primary: true },
            ...(game.canUndo ? [{ label: 'Undo Last Pour', onPress: game.undo }] : []),
            ...(game.bottlesLeft > 0
              ? [{ label: 'Add Bottle 🧪', onPress: game.addBottle }]
              : []),
          ]}
        />
      )}
    </View>
  );
}

interface OverlayAction {
  label: string;
  onPress: () => void;
  primary?: boolean;
}

function Overlay({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle: string;
  actions: OverlayAction[];
}) {
  return (
    <View style={styles.overlay}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardSubtitle}>{subtitle}</Text>
        {actions.map((a) => (
          <Pressable
            key={a.label}
            onPress={a.onPress}
            style={({ pressed }) => [
              styles.cardButton,
              a.primary ? styles.cardButtonPrimary : styles.cardButtonSecondary,
              pressed && { transform: [{ scale: 0.96 }] },
            ]}
          >
            <Text style={[styles.cardButtonText, !a.primary && styles.cardButtonTextSecondary]}>
              {a.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.background,
    paddingTop: Platform.OS === 'ios' ? 56 : 40,
    paddingBottom: 20,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  wizardCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: theme.panel,
    borderWidth: 2,
    borderColor: theme.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wizard: {
    fontSize: 30,
  },
  levelText: {
    flex: 1,
    color: theme.text,
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
  },
  restartButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.panel,
    borderWidth: 2,
    borderColor: theme.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restartIcon: {
    color: theme.gold,
    fontSize: 22,
    fontWeight: '800',
  },
  moves: {
    color: theme.textDim,
    textAlign: 'center',
    marginTop: 6,
    fontSize: 13,
    fontWeight: '600',
  },
  board: {
    flex: 1,
    justifyContent: 'space-evenly',
    paddingVertical: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    gap: 10,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10,12,40,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: theme.panel,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: theme.gold,
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  cardTitle: {
    color: theme.text,
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },
  cardSubtitle: {
    color: theme.textDim,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 6,
  },
  cardButton: {
    alignSelf: 'stretch',
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
  },
  cardButtonPrimary: {
    backgroundColor: theme.gold,
  },
  cardButtonSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: theme.gold,
  },
  cardButtonText: {
    color: '#3D2A00',
    fontSize: 16,
    fontWeight: '800',
  },
  cardButtonTextSecondary: {
    color: theme.gold,
  },
});
