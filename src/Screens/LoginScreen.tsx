import React, { useState } from "react";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { supabase } from "../services/supabase";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../App";
import { Button } from "../components/Button";

type LoginProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Login">;
};

// Validación de email
function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function friendlyAuthError(message: string) {
  const msg = message.toLowerCase();
  if (msg.includes("invalid login credentials")) return "Email o contraseña incorrectos.";
  if (msg.includes("email not confirmed")) return "Debes confirmar tu email antes de iniciar sesión.";
  if (msg.includes("missing email or phone")) return "Introduce un email válido.";
  return message;
}

export default function LoginScreen({ navigation }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleLogin = async () => {
    // Limpiar errores previos
    setEmailError(null);
    setPasswordError(null);
    setFormError(null);

    if (!email.trim()) setEmailError("El email es obligatorio.");
    else if (!isValidEmail(email)) setEmailError("Introduce un email válido.");

    if (!password) setPasswordError("La contraseña es obligatoria.");

    if (!email.trim() || !isValidEmail(email) || !password) return;

    setLoading(true); // Activamos carga
    try {
      // Intentamos iniciar sesión con Supabase
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;
    } catch (err: any) {
      setFormError(friendlyAuthError(err?.message ?? "Error de acceso"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>YourSevilleTourGuide</Text>

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={(v) => {
          setEmail(v);
          if (emailError) setEmailError(null);
          if (formError) setFormError(null);
        }}
        style={[styles.input, emailError ? styles.inputError : null]}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}

      <TextInput
        placeholder="Contraseña"
        value={password}
        onChangeText={(v) => {
          setPassword(v);
          if (passwordError) setPasswordError(null);
          if (formError) setFormError(null);
        }}
        secureTextEntry
        style={[styles.input, passwordError ? styles.inputError : null]}
      />
      {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}
      {formError ? <Text style={styles.errorText}>{formError}</Text> : null}

      {/* Usamos nuestro botón con la propiedad loading */}
      <Button
        title="ENTRAR"
        onPress={handleLogin}
        color="#4CAF50"
        loading={loading}
      />

      <TouchableOpacity
        onPress={() => navigation.navigate("Register")}
        style={styles.linkContainer}
      >
        <Text style={styles.linkText}>¿No tienes cuenta? Regístrate aquí</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 25,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 30,
    textAlign: "center",
    color: "#2c3e50",
  },
  input: {
    borderWidth: 1,
    padding: 15,
    marginBottom: 15,
    borderRadius: 10,
    borderColor: "#eee",
    backgroundColor: "#f9f9f9",
  },
  inputError: {
    borderColor: "#ef4444",
  },
  errorText: {
    color: "#b91c1c",
    fontWeight: "600",
    marginBottom: 10,
  },
  linkContainer: {
    marginTop: 20,
  },
  linkText: {
    color: "#2196F3",
    textAlign: "center",
    fontWeight: "600",
  },
});
