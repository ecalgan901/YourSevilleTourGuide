import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from "react-native";

// Definimos las propiedades que acepta nuestro botón personalizado
interface CustomButtonProps {
  title: string;
  onPress: () => void;
  color?: string; // Color de fondo opcional
  loading?: boolean; // Estado de carga
  style?: ViewStyle; // Estilos adicionales para el contenedor
  textStyle?: TextStyle; // Estilos adicionales para el texto
  disabled?: boolean;
}

export const Button = ({
  title,
  onPress,
  color = "#2196F3",
  loading = false,
  style,
  textStyle,
  disabled = false,
}: CustomButtonProps) => {
  return (
    // TouchableOpacity es un botón que cambia de opacidad al pulsarlo
    <TouchableOpacity
      style={[
        styles.button,
        { backgroundColor: disabled ? "#ccc" : color },
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {/* Si está cargando mostramos el spinner, si no, el texto */}
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={[styles.text, textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 5,
    elevation: 2, // Sombra en Android
    shadowColor: "#000", // Sombra en iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
  },
  text: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
