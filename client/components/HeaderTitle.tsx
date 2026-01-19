import React from "react";
import { View, StyleSheet, Image } from "react-native";
import { format } from "date-fns";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";

interface HeaderTitleProps {
  title: string;
  showDate?: boolean;
}

export function HeaderTitle({ title, showDate = true }: HeaderTitleProps) {
  const { theme } = useTheme();
  const today = new Date();

  return (
    <View style={styles.container}>
      <Image
        source={require("../../assets/images/icon.png")}
        style={styles.icon}
        resizeMode="contain"
      />
      <View style={styles.textContainer}>
        <ThemedText type="subheading" style={styles.title}>
          {title}
        </ThemedText>
        {showDate ? (
          <ThemedText
            type="small"
            style={{ color: theme.textSecondary }}
          >
            {format(today, "EEEE, MMM d")}
          </ThemedText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  icon: {
    width: 32,
    height: 32,
    marginRight: Spacing.sm,
    borderRadius: 8,
  },
  textContainer: {
    justifyContent: "center",
  },
  title: {
    lineHeight: 20,
  },
});
