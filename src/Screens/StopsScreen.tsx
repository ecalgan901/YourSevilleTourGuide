import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp, useFocusEffect } from "@react-navigation/native";
import { RootStackParamList } from "../../App";
import { Button } from "../components/Button";
import { supabase } from "../services/supabase";
import { generateTourPdf } from "../components/pdfReport";

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Stops">;
  route: RouteProp<RootStackParamList, "Stops">;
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

// Función para ordenar las paradas numéricamente
function sortStops(a: StopRow, b: StopRow) {
  return a.stop_order - b.stop_order;
}

export default function StopsScreen({ navigation, route }: Props) {
  const { tourId, tourTitle } = route.params;

  const [stops, setStops] = useState<StopRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Calculamos automáticamente el siguiente número de orden
  const nextOrder = useMemo(() => {
    const max = stops.reduce((acc, s) => Math.max(acc, s.stop_order), 0);
    return max + 1;
  }, [stops]);

  // Descargar paradas de este tour específico
  const fetchStops = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from("stops")
      .select("id, tour_id, title, description, latitude, longitude, stop_order")
      .eq("tour_id", tourId)
      .order("stop_order", { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
      setLoading(false);
      return;
    }

    setStops((data ?? []) as StopRow[]);
    setLoading(false);
  }, [tourId]);

  useEffect(() => {
    navigation.setOptions({ title: `Paradas: ${tourTitle}` });
  }, [navigation, tourTitle]);

  useFocusEffect(
    useCallback(() => {
      fetchStops();
    }, [fetchStops]),
  );

  useEffect(() => {
    // Realtime: Escuchamos cambios en la tabla 'stops' para este tour
    const channel = supabase
      .channel(`stops:${tourId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "stops", filter: `tour_id=eq.${tourId}` },
        (payload: any) => {
          setStops((current) => {
            if (payload.eventType === "INSERT") {
              const next = [...current, payload.new as StopRow].sort(sortStops);
              return next;
            }
            if (payload.eventType === "UPDATE") {
              const next = current
                .map((s) => (s.id === payload.new.id ? (payload.new as StopRow) : s))
                .sort(sortStops);
              return next;
            }
            if (payload.eventType === "DELETE") {
              return current.filter((s) => s.id !== payload.old.id);
            }
            return current;
          });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [tourId]);

  // Confirmación antes de borrar una parada
  const confirmDelete = (stopId: string) => {
    Alert.alert("Confirmar", "¿Eliminar esta parada?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          const previous = stops;
          setStops((s) => s.filter((x) => x.id !== stopId));

          const { error: delError } = await supabase.from("stops").delete().eq("id", stopId);
          if (delError) {
            setStops(previous);
            Alert.alert("Error", delError.message);
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Button
          title="NUEVA PARADA"
          onPress={() =>
            navigation.navigate("StopForm", {
              tourId,
              stopOrderDefault: nextOrder,
            })
          }
        />
        <Button title="REFRESCAR" onPress={fetchStops} color="#6b7280" loading={loading} />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={stops}
        keyExtractor={(item) => item.id}
        contentContainerStyle={stops.length === 0 ? styles.emptyList : undefined}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Aún no hay paradas. Crea la primera.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>
              {item.stop_order}. {item.title}
            </Text>
            <Text style={styles.meta}>
              {Number(item.latitude).toFixed(5)}, {Number(item.longitude).toFixed(5)}
            </Text>

            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.actionBtn, styles.editBtn]}
                onPress={() =>
                  navigation.navigate("StopForm", {
                    tourId,
                    stopId: item.id,
                    stopOrderDefault: item.stop_order,
                  })
                }
              >
                <Text style={styles.actionText}>Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, styles.deleteBtn]}
                onPress={() => confirmDelete(item.id)}
              >
                <Text style={styles.actionText}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
      {/* Botón para generar el reporte PDF del tour */}
      <Button
        title="GENERAR PDF"
        onPress={async () => {
          try {
            await generateTourPdf({
              name: route.params.tourTitle,
              stops: stops.map((s) => ({
                id: s.id,
                title: s.title,
                description: s.description,
              })),
              appLogoUri: Image.resolveAssetSource(
                require("../../assets/icon.png"),
              ).uri,
            });
          } catch {
            Alert.alert("Error", "No se pudo generar el PDF.");
          }
        }}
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
  title: { fontWeight: "800", color: "#111827", marginBottom: 4 },
  meta: { color: "#6b7280", marginBottom: 10 },
  actions: { flexDirection: "row", gap: 10 },
  actionBtn: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  editBtn: { backgroundColor: "#2563eb" },
  deleteBtn: { backgroundColor: "#dc2626" },
  actionText: { color: "white", fontWeight: "800" },
  error: { color: "#b91c1c", fontWeight: "700", marginHorizontal: 12, marginBottom: 8 },
  emptyList: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  emptyText: { color: "#6b7280", fontWeight: "600", textAlign: "center" },
});
