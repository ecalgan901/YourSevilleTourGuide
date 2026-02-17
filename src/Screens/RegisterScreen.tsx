import React, { useState } from "react";
import {
  View,
  TextInput,
  Text,
  Alert,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { supabase } from "../services/supabase";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../App";
// Importación segura de nuestro componente personalizado
import { Button } from "../components/Button";

type RegisterProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Register">;
};

// Validación simple de formato de email con expresión regular
function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// Convierte mensajes de error técnicos a texto amigable
function friendlyAuthError(message: string) {
  const msg = message.toLowerCase();
  if (msg.includes("password")) return "La contraseña no cumple los requisitos.";
  if (msg.includes("user already registered") || msg.includes("already registered"))
    return "Ese email ya está registrado.";
  return message;
}

export default function Register({ navigation }: RegisterProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleRegister = async () => {
    // 1. Validación básica de campos (vacíos, longitud, formato)
    setEmailError(null);
    setPasswordError(null);
    setFormError(null);

    if (!email.trim()) setEmailError("El email es obligatorio.");
    else if (!isValidEmail(email)) setEmailError("Introduce un email válido.");

    if (!password) setPasswordError("La contraseña es obligatoria.");

    if (password.length < 6) {
      setPasswordError("La contraseña debe tener al menos 6 caracteres.");
    }

    if (!email.trim() || !isValidEmail(email) || !password || password.length < 6) return;

    setLoading(true); // Activamos spinner de carga
    try {
      // 2. Registro en Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });

      if (authError) throw authError;

      if (authData.user) {
        // 3. Crear perfil en la tabla 'profiles' (opcional)
        const { error: profileError } = await supabase.from("profiles").insert([
          {
            id: authData.user.id,
            username: email.trim(),
          },
        ]);

        if (profileError) {
          console.warn("Error creando perfil:", profileError.message);
        }

        if (!authData.session) {
          // Si requiere confirmación por email
          Alert.alert(
            "Cuenta creada",
            "Revisa tu email para confirmar la cuenta antes de iniciar sesión.",
          );
          navigation.goBack();
        } else {
          Alert.alert("¡Bienvenido!", "Cuenta creada correctamente.");
          // La navegación cambia automáticamente gracias al AuthContext en App.tsx
        }
      }
    } catch (err: any) {
      setFormError(friendlyAuthError(err?.message ?? "Error en el registro"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Crear nueva cuenta</Text>
      <Text style={styles.subtitle}>
        Únete para explorar los mejores tours de Sevilla
      </Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Correo Electrónico</Text>
        <TextInput
          value={email}
          onChangeText={(v) => {
            setEmail(v);
            if (emailError) setEmailError(null);
            if (formError) setFormError(null);
          }}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="ejemplo@correo.com"
          style={[styles.input, emailError ? styles.inputError : null]}
        />
        {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Contraseña</Text>
        <TextInput
          value={password}
          onChangeText={(v) => {
            setPassword(v);
            if (passwordError) setPasswordError(null);
            if (formError) setFormError(null);
          }}
          secureTextEntry
          placeholder="Mínimo 6 caracteres"
          style={[styles.input, passwordError ? styles.inputError : null]}
        />
        {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}
      </View>

      {formError ? <Text style={styles.errorText}>{formError}</Text> : null}

      {/* Uso de nuestro botón personalizado con feedback visual */}
      <Button
        title="REGISTRARME"
        onPress={handleRegister}
        color="#2196F3"
        loading={loading}
      />

      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.backButton}
      >
        <Text style={styles.backButtonText}>
          ¿Ya tienes cuenta? Inicia sesión
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 25,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#2c3e50",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#7f8c8d",
    textAlign: "center",
    marginBottom: 30,
    marginTop: 5,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#34495e",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    padding: 15,
    borderRadius: 10,
    borderColor: "#eee",
    backgroundColor: "#f9f9f9",
    fontSize: 16,
  },
  inputError: {
    borderColor: "#ef4444",
  },
  errorText: {
    color: "#b91c1c",
    fontWeight: "600",
    marginTop: 8,
  },
  backButton: {
    marginTop: 20,
  },
  backButtonText: {
    textAlign: "center",
    color: "#7f8c8d",
    textDecorationLine: "underline",
  },
});
