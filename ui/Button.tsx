import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

interface ButtonProps {
  title: string;
  onPress: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
  variant?: "primary" | "secondary" | "danger" | "success";
  disabled?: boolean;
  gradient?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  style,
  textStyle,
  variant = "primary",
  disabled = false,
  gradient = false,
}) => {
  const getButtonStyle = () => {
    const baseStyle = [styles.button, style];

    if (disabled) {
      return [...baseStyle, styles.disabled];
    }

    switch (variant) {
      case "secondary":
        return [...baseStyle, styles.secondary];
      case "danger":
        return [...baseStyle, styles.danger];
      case "success":
        return [...baseStyle, styles.success];
      default:
        return baseStyle;
    }
  };

  const getTextStyle = () => {
    const baseTextStyle = [styles.text, textStyle];

    if (disabled) {
      return [...baseTextStyle, styles.disabledText];
    }

    switch (variant) {
      case "secondary":
        return [...baseTextStyle, styles.secondaryText];
      case "danger":
        return [...baseTextStyle, styles.dangerText];
      case "success":
        return [...baseTextStyle, styles.successText];
      default:
        return baseTextStyle;
    }
  };

  const getGradientColors = (): [string, string] => {
    if (disabled) return ["#cccccc", "#cccccc"];

    switch (variant) {
      case "secondary":
        return ["#6c757d", "#5a6268"];
      case "danger":
        return ["#dc3545", "#c82333"];
      case "success":
        return ["#28a745", "#1e7e34"];
      default:
        return ["#007bff", "#0056b3"];
    }
  };

  if (gradient) {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        style={getButtonStyle()}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={getGradientColors()}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Text style={getTextStyle()}>{title}</Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={getButtonStyle()}
      activeOpacity={0.8}
    >
      <Text style={getTextStyle()}>{title}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
  },
  gradient: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  text: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  secondary: {
    backgroundColor: "#6c757d",
  },
  secondaryText: {
    color: "#ffffff",
  },
  danger: {
    backgroundColor: "#dc3545",
  },
  dangerText: {
    color: "#ffffff",
  },
  success: {
    backgroundColor: "#28a745",
  },
  successText: {
    color: "#ffffff",
  },
  disabled: {
    backgroundColor: "#cccccc",
  },
  disabledText: {
    color: "#666666",
  },
});
