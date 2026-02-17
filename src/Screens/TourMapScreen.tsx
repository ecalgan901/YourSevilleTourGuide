import React, { useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  Text,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
} from "react-native";
import MapView, { Marker, Polyline, Callout } from "react-native-maps";
import { supabase } from "../services/supabase";
import { RouteProp } from "@react-navigation/native";
import { RootStackParamList } from "../../App";
import * as Speech from "expo-speech";
import { Button } from "../components/Button";
import ChatAssistant from "../components/ChatAssistant";

type Stop = {
  id: string;
  title: string;
  description?: string;
  latitude: number;
  longitude: number;
  stop_order?: number;
};

type TourMapProps = {
  route: RouteProp<RootStackParamList, "TourMap">;
};


export default function TourMapScreen({ route }: TourMapProps) {
  const { tourId, tourTitle } = route.params;
  // Estado para guardar las paradas que se mostrarán en el mapa
  const [stops, setStops] = useState<Stop[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados para el chat flotante
  const [isChatVisible, setIsChatVisible] = useState(false);
  const [chatMessages, setChatMessages] = useState<string[]>([]);

  // Estados para el control de voz (Text-to-Speech)
  const [selectedStop, setSelectedStop] = useState<Stop | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Si la parada seleccionada desaparece (se borra), detenemos el audio
  useEffect(() => {
    if (!selectedStop) return;
    const stillExists = stops.some((s) => s.id === selectedStop.id);
    if (stillExists) return;

    Speech.stop();
    setIsSpeaking(false);
    setSelectedStop(null);
  }, [stops, selectedStop]);

  // Cargar paradas al iniciar y detener voz al salir
  useEffect(() => {
    fetchStops();
    return () => {
      Speech.stop();
    };
  }, [tourId]);

  useEffect(() => {
    // Realtime: Actualizar mapa si se añaden/borran paradas en tiempo real
    const channel = supabase
      .channel(`stops-map:${tourId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "stops", filter: `tour_id=eq.${tourId}` },
        (payload: any) => {
          setStops((current) => {
            const sortByOrder = (a: any, b: any) =>
              Number(a.stop_order ?? 0) - Number(b.stop_order ?? 0);

            if (payload.eventType === "INSERT")
              return [...current, payload.new as Stop].sort(sortByOrder);
            if (payload.eventType === "UPDATE")
              return current
                .map((s) => (s.id === payload.new.id ? (payload.new as Stop) : s))
                .sort(sortByOrder);
            if (payload.eventType === "DELETE")
              return current.filter((s) => s.id !== payload.old.id);
            return current;
          });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [tourId]);

  // Función para obtener las paradas desde la base de datos
  async function fetchStops() {
    const { data, error } = await supabase
      .from("stops")
      .select("id, title, description, latitude, longitude, stop_order")
      .eq("tour_id", tourId)
      .order("stop_order", { ascending: true });

    if (error) Alert.alert("Error", error.message);
    else setStops(data || []);
    setLoading(false);
  }

  // Funciones de Control de Voz (Leer descripción)
  const speakDescription = () => {
    if (!selectedStop?.description) {
      Alert.alert("Info", "Este monumento no tiene descripción disponible.");
      return;
    }

    setIsSpeaking(true);
    Speech.speak(selectedStop.description, {
      language: "es-ES",
      onDone: () => setIsSpeaking(false),
      onStopped: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const stopSpeaking = () => {
    Speech.stop();
    setIsSpeaking(false);
  };

  const pauseSpeaking = () => {
    Speech.pause();
    setIsSpeaking(false);
  };

  const resumeSpeaking = () => {
    Speech.resume();
    setIsSpeaking(true);
  };

  if (loading) return <ActivityIndicator size="large" style={{ flex: 1 }} />;

  return (
    <View style={styles.container}>
      <Text style={styles.mapTitle}>{tourTitle}</Text>
      {/* Componente de Mapa */}
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: stops[0]?.latitude ? Number(stops[0].latitude) : 37.3891,
          longitude: stops[0]?.longitude ? Number(stops[0].longitude) : -5.9845,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
      >
        {/* Línea que conecta las paradas */}
        <Polyline
          coordinates={stops.map((s) => ({
            latitude: Number(s.latitude),
            longitude: Number(s.longitude),
          }))}
          strokeColor="#3498db"
          strokeWidth={3}
        />

        {/* Marcadores para cada parada */}
        {stops.map((stop) => (
          <Marker
            key={stop.id}
            coordinate={{
              latitude: Number(stop.latitude),
              longitude: Number(stop.longitude),
            }}
            pinColor={selectedStop?.id === stop.id ? "yellow" : "red"} // Color diferente si está seleccionada
            onPress={() => {
              setSelectedStop(stop);
              Speech.stop(); // Detener audio previo si cambia de parada
              setIsSpeaking(false);
            }}
          >
            <Callout>
              <View style={{ padding: 5 }}>
                <Text style={{ fontWeight: "bold" }}>{stop.title}</Text>
                <Text style={{ fontSize: 10 }}>
                  Toca para ver controles de audio
                </Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      {/* BOTÓN FLOTANTE PARA EL CHAT */}
      <TouchableOpacity
        style={styles.chatFab}
        onPress={() => setIsChatVisible(true)}
      >
        <Text style={{ fontSize: 24 }}>💬</Text>
      </TouchableOpacity>

      {/* VENTANA MODAL DEL CHAT */}
      <Modal
        animationType="slide"
        transparent={false}
        visible={isChatVisible}
        onRequestClose={() => setIsChatVisible(false)}
      >
        <View
          style={{
            flex: 1,
          }}
        >
          <Button
            title="Cerrar Chat"
            onPress={() => setIsChatVisible(false)}
            color="#F44336"
          />
          <ChatAssistant />
        </View>
      </Modal>

      {/* PANEL DE CONTROL DE VOZ (muestra seleccionar parada) */}
      {selectedStop && (
        <View style={styles.audioPanel}>
          <Text style={styles.audioTitle}>Narrador: {selectedStop.title}</Text>
          <View style={styles.controls}>
            {!isSpeaking ? (
              <TouchableOpacity
                style={styles.playBtn}
                onPress={speakDescription}
              >
                <Text style={{ color: "white" }}>Reproducir Historia</Text>
              </TouchableOpacity>
            ) : (
              <View style={{ flexDirection: "row", gap: 10 }}>
                <TouchableOpacity
                  style={styles.pauseBtn}
                  onPress={pauseSpeaking}
                >
                  <Text style={{ color: "white" }}>Pausa</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.stopBtn} onPress={stopSpeaking}>
                  <Text style={{ color: "white" }}>Detener</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white" },
  map: { flex: 1, width: "100%", height: "100%" },
  mapTitle: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    zIndex: 1,
    backgroundColor: "rgba(255,255,255,0.95)",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    fontWeight: "900",
    color: "#111827",
  },
  audioPanel: {
    position: "absolute",
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: "white",
    padding: 20,
    borderRadius: 15,
    elevation: 10,
    alignItems: "center",
  },
  audioTitle: { fontWeight: "bold", marginBottom: 10, fontSize: 16 },
  controls: { flexDirection: "row", justifyContent: "center" },
  playBtn: { backgroundColor: "#4CAF50", padding: 12, borderRadius: 8 },
  pauseBtn: { backgroundColor: "#FF9800", padding: 12, borderRadius: 8 },
  stopBtn: { backgroundColor: "#F44336", padding: 12, borderRadius: 8 },
  chatFab: {
    position: "absolute",
    bottom: 20,
    right: 20,
    backgroundColor: "#2196F3",
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 10,
  },
});
