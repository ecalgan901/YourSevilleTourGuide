import React from "react";
import { View, Text, Button, StyleSheet } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../App";
import { useAuth } from "../contexts/AuthContext";

type HomeProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Home">;
};

export default function HomeScreen({ navigation }: HomeProps) {
  // Obtenemos el usuario y la función para cerrar sesión
  const { user, signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.welcome}>¡Hola de nuevo!</Text>
      {/* Mostramos el email del usuario logueado */}
      <Text style={styles.userText}>{user?.email ?? ""}</Text>
      <Text style={styles.subtitle}>¿Qué quieres explorar hoy?</Text>

      <View style={styles.buttonContainer}>
        <Button
          title="Ver Tours Disponibles"
          onPress={() => navigation.navigate("Tours")}
        />
      </View>

      <Button title="Cerrar Sesión" onPress={handleLogout} color="#F44336" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  welcome: { fontSize: 26, fontWeight: "bold" },
  userText: { fontSize: 12, color: "#6b7280", marginTop: 6 },
  subtitle: { fontSize: 16, color: "#666", marginBottom: 30 },
  buttonContainer: { width: "100%", marginBottom: 15 },
});
