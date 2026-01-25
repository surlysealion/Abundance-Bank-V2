import React, { useEffect, useRef } from "react";
import { StyleSheet, View, Dimensions } from "react-native";
import ConfettiCannon from "react-native-confetti-cannon";
import * as Haptics from "expo-haptics";

interface ConfettiOverlayProps {
  visible: boolean;
  onComplete?: () => void;
}

const { width, height } = Dimensions.get("window");

export function ConfettiOverlay({ visible, onComplete }: ConfettiOverlayProps) {
  const confettiRef = useRef<ConfettiCannon>(null);

  useEffect(() => {
    if (visible && confettiRef.current) {
      confettiRef.current.start();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      <ConfettiCannon
        ref={confettiRef}
        count={150}
        origin={{ x: width / 2, y: -20 }}
        autoStart={true}
        fadeOut={true}
        fallSpeed={3000}
        explosionSpeed={400}
        colors={["#D4AF37", "#1B5E3F", "#2A9D4E", "#FFD700", "#228B22"]}
        onAnimationEnd={onComplete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
  },
});
