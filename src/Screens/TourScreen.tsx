import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Alert,
} from "react-native";
import { supabase } from "../services/supabase";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../App";
import { useAuth } from "../contexts/AuthContext";
import { Button } from "../components/Button";
import { useFocusEffect } from "@react-navigation/native";

type Tour = {
  id: string;
  title: string;
  city: string;
  language: string;
  cover_image?: string;
  created_by: string;
};

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Tours">;
};

export default function ToursScreen({ navigation }: Props) {
  const { user } = useAuth();
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Función para descargar los tours creados por el usuario actual
  const fetchTours = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from("tours")
      .select("id, title, city, language, cover_image, created_by")
      .eq("created_by", user.id)
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setLoading(false);
      return;
    }

    setTours((data ?? []) as Tour[]);
    setLoading(false);
  }, [user]);

  // useFocusEffect ejecuta la función cada vez que la pantalla gana el foco (se muestra)
  useFocusEffect(
    useCallback(() => {
      fetchTours();
    }, [fetchTours]),
  );

  // Suscripción a cambios en tiempo real (Realtime) de Supabase
  useEffect(() => {
    if (!user) return;

    // Escuchamos cambios en la tabla 'tours' para el usuario actual
    const channel = supabase
      .channel(`tours:${user.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tours", filter: `created_by=eq.${user.id}` },
        (payload: any) => {
          setTours((current) => {
            if (payload.eventType === "INSERT") return [payload.new as Tour, ...current];
            if (payload.eventType === "UPDATE")
              return current.map((t) => (t.id === payload.new.id ? (payload.new as Tour) : t));
            if (payload.eventType === "DELETE")
              return current.filter((t) => t.id !== payload.old.id);
            return current;
          });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  // Función para eliminar un tour con confirmación
  async function handleDeleteTour(id: string) {
    Alert.alert("Confirmar", "¿Borrar este tour?", [
      { text: "Cancelar" },
      {
        text: "Borrar",
        onPress: async () => {
          const previous = tours;
          setTours((ts) => ts.filter((t) => t.id !== id));
          const { error } = await supabase.from("tours").delete().eq("id", id);
          if (error) {
            setTours(previous);
            Alert.alert("Error", error.message);
          }
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Button title="NUEVO TOUR" onPress={() => navigation.navigate("TourForm")} />
        <Button title="REFRESCAR" onPress={fetchTours} color="#6b7280" loading={loading} />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* Lista de tarjetas de tours */}
      <FlatList
        data={tours}
        keyExtractor={(item) => item.id}
        contentContainerStyle={tours.length === 0 ? styles.emptyList : undefined}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Aún no tienes tours. Crea el primero.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.meta}>
              {item.city} · {item.language}
            </Text>

            <View style={styles.buttonGroup}>
              <Button
                title="MAPA"
                onPress={() =>
                  navigation.navigate("TourMap", { tourId: item.id, tourTitle: item.title })
                }
                color="#0ea5e9"
                style={{ flex: 1 }}
              />
              <Button
                title="PARADAS"
                onPress={() =>
                  navigation.navigate("Stops", { tourId: item.id, tourTitle: item.title })
                }
                color="#6366f1"
                style={{ flex: 1 }}
              />
            </View>

            <View style={styles.buttonGroup}>
              <Button
                title="EDITAR"
                onPress={() => navigation.navigate("TourForm", { tourId: item.id })}
                color="#2563eb"
                style={{ flex: 1 }}
              />
              <Button
                title="ELIMINAR"
                color="#dc2626"
                onPress={() => handleDeleteTour(item.id)}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { padding: 12, gap: 8 },
  card: {
    marginHorizontal: 12,
    marginBottom: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    backgroundColor: "#f9fafb",
  },
  title: { fontSize: 16, fontWeight: "800", marginBottom: 4, color: "#111827" },
  meta: { color: "#6b7280", marginBottom: 10 },
  buttonGroup: { flexDirection: "row", gap: 10, marginTop: 8 },
  error: { color: "#b91c1c", fontWeight: "700", marginHorizontal: 12, marginBottom: 8 },
  emptyList: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  emptyText: { color: "#6b7280", fontWeight: "600", textAlign: "center" },
});
