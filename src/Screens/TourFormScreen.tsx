import React, { useEffect, useMemo, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../App";
import { Button } from "../components/Button";
import { useAuth } from "../contexts/AuthContext";
import { supabase } from "../services/supabase";

type Props = {
  route: RouteProp<RootStackParamList, "TourForm">;
  navigation: NativeStackNavigationProp<RootStackParamList, "TourForm">;
};

type TourRow = {
  id: string;
  title: string;
  city: string;
  language: string;
  description: string | null;
  duration: number | null;
  price: number | null;
  cover_image: string | null;
  is_published: boolean | null;
  created_by: string;
};

// Función auxiliar para validar si un texto es un número válido o está vacío
function isValidNumberOrEmpty(value: string) {
  if (!value.trim()) return true;
  return !Number.isNaN(Number(value));
}

export default function TourFormScreen({ route, navigation }: Props) {
  const { user } = useAuth();
  // Verificamos si estamos editando un tour existente (si recibimos un tourId)
  const tourId = route.params?.tourId;
  const isEdit = Boolean(tourId);

  // Estados para controlar la carga y si estamos cargando los datos del tour
  const [loading, setLoading] = useState(false);
  const [loadingTour, setLoadingTour] = useState(isEdit);

  // Estados para cada campo del formulario
  const [title, setTitle] = useState("");
  const [city, setCity] = useState("Sevilla");
  const [language, setLanguage] = useState("Español");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [price, setPrice] = useState("");
  const [coverImage, setCoverImage] = useState("");

  const [error, setError] = useState<string | null>(null);

  // useMemo calcula si el botón de guardar debe estar habilitado
  const canSave = useMemo(() => {
    if (!title.trim() || !city.trim() || !language.trim()) return false;
    if (!isValidNumberOrEmpty(duration)) return false;
    if (!isValidNumberOrEmpty(price)) return false;
    return true;
  }, [title, city, language, duration, price]);

  // Cambia el título de la barra de navegación según si editamos o creamos
  useEffect(() => {
    navigation.setOptions({ title: isEdit ? "Editar Tour" : "Nuevo Tour" });
  }, [navigation, isEdit]);

  // Efecto para cargar los datos del tour si estamos en modo edición
  useEffect(() => {
    if (!isEdit) return;

    let mounted = true;
    (async () => {
      setLoadingTour(true);
      setError(null);

      // Consulta a Supabase para obtener el tour por su ID
      const { data, error: fetchError } = await supabase
        .from("tours")
        .select(
          "id, title, city, language, description, duration, price, cover_image, is_published, created_by",
        )
        .eq("id", tourId)
        .maybeSingle<TourRow>();

      if (!mounted) return;

      if (fetchError) {
        setError(fetchError.message);
        setLoadingTour(false);
        return;
      }

      if (!data) {
        setError("No se ha encontrado el tour.");
        setLoadingTour(false);
        return;
      }

      // Rellenamos los campos del formulario con los datos recibidos
      setTitle(data.title ?? "");
      setCity(data.city ?? "Sevilla");
      setLanguage(data.language ?? "Español");
      setDescription(data.description ?? "");
      setDuration(data.duration == null ? "" : String(data.duration));
      setPrice(data.price == null ? "" : String(data.price));
      setCoverImage(data.cover_image ?? "");
      setLoadingTour(false);
    })();

    return () => {
      mounted = false;
    };
  }, [isEdit, tourId]);

  // Función que se ejecuta al pulsar "Guardar"
  const handleSave = async () => {
    setError(null);

    if (!user) {
      setError("Tu sesión no es válida. Vuelve a iniciar sesión.");
      return;
    }

    // Validaciones manuales antes de enviar
    if (!title.trim() || !city.trim() || !language.trim()) {
      setError("Completa los campos obligatorios (título, ciudad e idioma).");
      return;
    }

    if (!isValidNumberOrEmpty(duration)) {
      setError("La duración debe ser un número válido (o dejarse en blanco).");
      return;
    }

    if (!isValidNumberOrEmpty(price)) {
      setError("El precio debe ser un número válido (o dejarse en blanco).");
      return;
    }

    setLoading(true);
    try {
      // Preparamos el objeto con los datos a enviar
      const payload = {
        title: title.trim(),
        city: city.trim(),
        language: language.trim(),
        description: description.trim() ? description.trim() : null,
        duration: duration.trim() ? Number(duration) : null,
        price: price.trim() ? Number(price) : null,
        cover_image: coverImage.trim() ? coverImage.trim() : null,
      };

      // Si es edición hacemos UPDATE, si es nuevo hacemos INSERT
      if (isEdit) {
        const { error: updateError } = await supabase
          .from("tours")
          .update(payload)
          .eq("id", tourId);

        if (updateError) throw updateError;

        Alert.alert("Guardado", "Tour actualizado correctamente.");
      } else {
        const { error: insertError } = await supabase.from("tours").insert([
          {
            ...payload,
            created_by: user.id,
            is_published: false,
          },
        ]);

        if (insertError) throw insertError;

        Alert.alert("Creado", "Tour creado correctamente.");
      }

      // Volvemos a la pantalla anterior
      navigation.goBack();
    } catch (e: any) {
      setError(e?.message ?? "Error guardando el tour.");
    } finally {
      setLoading(false);
    }
  };

  // Si estamos cargando los datos iniciales del tour, mostramos un mensaje
  if (loadingTour) {
    return (
      <View style={styles.center}>
        <Text>Cargando tour…</Text>
      </View>
    );
  }

  // Renderizado del formulario
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.label}>Título *</Text>
      <TextInput value={title} onChangeText={setTitle} style={styles.input} placeholder="Ej. Sevilla Monumental" />

      <Text style={styles.label}>Ciudad *</Text>
      <TextInput value={city} onChangeText={setCity} style={styles.input} placeholder="Sevilla" />

      <Text style={styles.label}>Idioma *</Text>
      <TextInput value={language} onChangeText={setLanguage} style={styles.input} placeholder="Español" />

      <Text style={styles.label}>Descripción</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        style={[styles.input, styles.multiline]}
        placeholder="Descripción del tour…"
        multiline
      />

      <Text style={styles.label}>Duración (min)</Text>
      <TextInput
        value={duration}
        onChangeText={setDuration}
        style={styles.input}
        placeholder="Ej. 120"
        keyboardType="numeric"
      />

      <Text style={styles.label}>Precio (€)</Text>
      <TextInput
        value={price}
        onChangeText={setPrice}
        style={styles.input}
        placeholder="Ej. 9.99"
        keyboardType="numeric"
      />

      <Text style={styles.label}>URL imagen de portada</Text>
      <TextInput
        value={coverImage}
        onChangeText={setCoverImage}
        style={styles.input}
        placeholder="https://…"
        autoCapitalize="none"
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button title={isEdit ? "GUARDAR CAMBIOS" : "CREAR TOUR"} onPress={handleSave} loading={loading} disabled={!canSave} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#fff",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  label: {
    fontWeight: "700",
    color: "#2c3e50",
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    backgroundColor: "#f9fafb",
    borderRadius: 10,
    padding: 12,
  },
  multiline: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  error: {
    marginTop: 12,
    color: "#b91c1c",
    fontWeight: "600",
  },
});
