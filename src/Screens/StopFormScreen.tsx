import React, { useEffect, useMemo, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../App";
import { Button } from "../components/Button";
import { supabase } from "../services/supabase";

type Props = {
  route: RouteProp<RootStackParamList, "StopForm">;
  navigation: NativeStackNavigationProp<RootStackParamList, "StopForm">;
};

type StopRow = {
  id: string;
  tour_id: string;
  title: string;
  description: string | null;
  latitude: number;
  longitude: number;
  stop_order: number;
};

// Validaciones auxiliares para asegurar que latitud/longitud sean números
function isValidNumber(value: string) {
  return value.trim() !== "" && !Number.isNaN(Number(value));
}

function isValidInteger(value: string) {
  return value.trim() !== "" && Number.isInteger(Number(value));
}

export default function StopFormScreen({ route, navigation }: Props) {
  // Recibimos parámetros: ID del tour, ID de la parada (si editamos) y orden sugerido
  const { tourId, stopId, stopOrderDefault } = route.params;
  const isEdit = Boolean(stopId);

  const [loading, setLoading] = useState(false);
  const [loadingStop, setLoadingStop] = useState(isEdit);
  const [error, setError] = useState<string | null>(null);

  // Estados del formulario
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [stopOrder, setStopOrder] = useState(String(stopOrderDefault ?? 1));

  // Validación en tiempo real para habilitar el botón
  const canSave = useMemo(() => {
    if (!title.trim()) return false;
    if (!isValidNumber(latitude)) return false;
    if (!isValidNumber(longitude)) return false;
    if (!isValidInteger(stopOrder)) return false;
    return true;
  }, [title, latitude, longitude, stopOrder]);

  useEffect(() => {
    navigation.setOptions({ title: isEdit ? "Editar Parada" : "Nueva Parada" });
  }, [navigation, isEdit]);

  // Cargar datos de la parada si es edición
  useEffect(() => {
    if (!isEdit) return;

    let mounted = true;
    (async () => {
      setLoadingStop(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from("stops")
        .select("id, tour_id, title, description, latitude, longitude, stop_order")
        .eq("id", stopId)
        .maybeSingle<StopRow>();

      if (!mounted) return;

      if (fetchError) {
        setError(fetchError.message);
        setLoadingStop(false);
        return;
      }

      if (!data) {
        setError("No se ha encontrado la parada.");
        setLoadingStop(false);
        return;
      }

      // Rellenar formulario
      setTitle(data.title ?? "");
      setDescription(data.description ?? "");
      setLatitude(String(data.latitude));
      setLongitude(String(data.longitude));
      setStopOrder(String(data.stop_order));
      setLoadingStop(false);
    })();

    return () => {
      mounted = false;
    };
  }, [isEdit, stopId]);

  // Guardar cambios (Insertar o Actualizar)
  const handleSave = async () => {
    setError(null);

    if (!title.trim()) {
      setError("El título es obligatorio.");
      return;
    }
    if (!isValidNumber(latitude) || !isValidNumber(longitude)) {
      setError("Latitud y longitud deben ser números válidos.");
      return;
    }
    if (!isValidInteger(stopOrder)) {
      setError("El orden debe ser un entero válido.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        tour_id: tourId,
        title: title.trim(),
        description: description.trim() ? description.trim() : null,
        latitude: Number(latitude),
        longitude: Number(longitude),
        stop_order: Number(stopOrder),
      };

      if (isEdit) {
        const { error: updateError } = await supabase.from("stops").update(payload).eq("id", stopId);
        if (updateError) throw updateError;
        Alert.alert("Guardado", "Parada actualizada correctamente.");
      } else {
        const { error: insertError } = await supabase.from("stops").insert([payload]);
        if (insertError) throw insertError;
        Alert.alert("Creada", "Parada creada correctamente.");
      }

      navigation.goBack();
    } catch (e: any) {
      setError(e?.message ?? "Error guardando la parada.");
    } finally {
      setLoading(false);
    }
  };

  if (loadingStop) {
    return (
      <View style={styles.center}>
        <Text>Cargando parada…</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.label}>Título *</Text>
      <TextInput value={title} onChangeText={setTitle} style={styles.input} placeholder="Ej. Catedral de Sevilla" />

      <Text style={styles.label}>Descripción</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        style={[styles.input, styles.multiline]}
        placeholder="Historia / detalles…"
        multiline
      />

      <Text style={styles.label}>Latitud *</Text>
      <TextInput
        value={latitude}
        onChangeText={setLatitude}
        style={styles.input}
        placeholder="37.3891"
        keyboardType="numeric"
      />

      <Text style={styles.label}>Longitud *</Text>
      <TextInput
        value={longitude}
        onChangeText={setLongitude}
        style={styles.input}
        placeholder="-5.9845"
        keyboardType="numeric"
      />

      <Text style={styles.label}>Orden *</Text>
      <TextInput value={stopOrder} onChangeText={setStopOrder} style={styles.input} keyboardType="numeric" />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button title={isEdit ? "GUARDAR CAMBIOS" : "CREAR PARADA"} onPress={handleSave} loading={loading} disabled={!canSave} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: "#fff" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 16 },
  label: { fontWeight: "800", color: "#2c3e50", marginTop: 12, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    backgroundColor: "#f9fafb",
    borderRadius: 10,
    padding: 12,
  },
  multiline: { minHeight: 100, textAlignVertical: "top" },
  error: { marginTop: 12, color: "#b91c1c", fontWeight: "700" },
});
