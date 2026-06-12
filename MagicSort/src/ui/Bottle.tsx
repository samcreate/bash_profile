import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { isTubeComplete } from '../game/engine';
import { Tube } from '../game/types';
import { POTION_COLORS, theme } from './theme';

interface Props {
  tube: Tube;
  capacity: number;
  selected: boolean;
  width: number;
  height: number;
  onPress: () => void;
}

export function Bottle({ tube, capacity, selected, width, height, onPress }: Props) {
  const lift = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(lift, {
      toValue: selected ? -16 : 0,
      useNativeDriver: true,
      speed: 30,
      bounciness: 8,
    }).start();
  }, [selected, lift]);

  const complete = isTubeComplete(tube, capacity);
  const innerHeight = height - 2 * GLASS_PADDING;
  const segmentHeight = innerHeight / capacity;

  // Render top-down: last element of the tube is the topmost liquid.
  const segmentsTopFirst = [...tube].reverse();

  return (
    <Animated.View style={{ transform: [{ translateY: lift }] }}>
      <Pressable onPress={onPress} hitSlop={6}>
        <View style={[styles.cap, { width: width * 0.7 }]} />
        <View
          style={[
            styles.glass,
            {
              width,
              height,
              borderRadius: width * 0.3,
              borderColor: complete ? theme.bottleDoneBorder : theme.bottleBorder,
            },
          ]}
        >
          {segmentsTopFirst.map((seg, i) => {
            const isTopSegment = i === 0;
            const isBottomSegment = i === segmentsTopFirst.length - 1 && tube.length === capacity;
            return (
              <View
                key={tube.length - i}
                style={[
                  styles.segment,
                  {
                    height: segmentHeight - 2,
                    backgroundColor: seg.hidden ? theme.mystery : POTION_COLORS[seg.color],
                    borderTopLeftRadius: isTopSegment ? 6 : 2,
                    borderTopRightRadius: isTopSegment ? 6 : 2,
                    borderBottomLeftRadius: isBottomSegment ? width * 0.24 : 2,
                    borderBottomRightRadius: isBottomSegment ? width * 0.24 : 2,
                  },
                ]}
              >
                {seg.hidden && <Text style={styles.mystery}>?</Text>}
              </View>
            );
          })}
        </View>
        {complete && <Text style={styles.check}>✓</Text>}
      </Pressable>
    </Animated.View>
  );
}

const GLASS_PADDING = 3;

const styles = StyleSheet.create({
  cap: {
    alignSelf: 'center',
    height: 9,
    borderRadius: 4,
    backgroundColor: '#2A2F6E',
    borderWidth: 1.5,
    borderColor: theme.bottleBorder,
    marginBottom: -2,
    zIndex: 1,
  },
  glass: {
    borderWidth: 2,
    backgroundColor: theme.bottleGlass,
    padding: GLASS_PADDING,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  segment: {
    marginVertical: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mystery: {
    color: theme.mysteryText,
    fontSize: 16,
    fontWeight: '800',
  },
  check: {
    position: 'absolute',
    bottom: -20,
    alignSelf: 'center',
    color: theme.gold,
    fontSize: 14,
    fontWeight: '900',
  },
});
