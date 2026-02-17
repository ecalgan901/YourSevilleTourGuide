import React from "react";
import { ActivityIndicator, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LoginScreen from "./src/Screens/LoginScreen";
import Register from "./src/Screens/RegisterScreen";
import HomeScreen from "./src/Screens/HomeScreen";
import ToursScreen from "./src/Screens/TourScreen";
import TourMapScreen from "./src/Screens/TourMapScreen";
import TourFormScreen from "./src/Screens/TourFormScreen";
import StopsScreen from "./src/Screens/StopsScreen";
import StopFormScreen from "./src/Screens/StopFormScreen";
import { AuthProvider, useAuth } from "./src/contexts/AuthContext";

// Definimos los tipos de parámetros que recibe cada pantalla
export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Home: undefined;
  Tours: undefined;
  TourForm: { tourId?: string } | undefined;
  Stops: { tourId: string; tourTitle: string };
  StopForm: { tourId: string; stopId?: string; stopOrderDefault?: number };
  TourMap: { tourId: string; tourTitle: string };
  ChatAssistant: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function AppNavigator() {
  // Obtenemos la sesión del contexto de autenticación
  const { session, initializing } = useAuth();

  // Mientras se comprueba la sesión, mostramos un spinner de carga
  if (initializing) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack.Navigator>
      {/* Si hay sesión (usuario logueado), mostramos las pantallas de la app */}
      {session ? (
        <>
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: "Inicio" }} />
          <Stack.Screen name="Tours" component={ToursScreen} options={{ title: "Tours" }} />
          <Stack.Screen name="TourForm" component={TourFormScreen} options={{ title: "Tour" }} />
          <Stack.Screen name="Stops" component={StopsScreen} options={{ title: "Paradas" }} />
          <Stack.Screen name="StopForm" component={StopFormScreen} options={{ title: "Parada" }} />
          <Stack.Screen name="TourMap" component={TourMapScreen} options={{ title: "Mapa" }} />
        </>
      ) : (
        /* Si NO hay sesión, mostramos Login y Registro */
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ title: "Iniciar Sesión" }} />
          <Stack.Screen name="Register" component={Register} options={{ title: "Crear Cuenta" }} />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  // Envolvemos toda la app en el AuthProvider para tener acceso al usuario en cualquier parte
  return (
    <AuthProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}
