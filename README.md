# 🏛️ YourSevilleTourGuide

<div align="center">

**Aplicación móvil de guía turística para Sevilla**

Desarrollada con React Native, Expo y TypeScript

[![React Native](https://img.shields.io/badge/React%20Native-0.81.5-61DAFB?logo=react)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-~54.0.33-000020?logo=expo)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-~5.9.2-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-2.87.3-3ECF8E?logo=supabase)](https://supabase.com/)

</div>

---

## 📋 Tabla de Contenidos

- [Descripción](#-descripción)
- [Características](#-características)
- [Tecnologías](#-tecnologías)
- [Requisitos Previos](#-requisitos-previos)
- [Instalación](#-instalación)
- [Configuración](#-configuración)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Uso de la Aplicación](#-uso-de-la-aplicación)
- [Scripts Disponibles](#-scripts-disponibles)
- [Arquitectura](#-arquitectura)
- [Contribución](#-contribución)

---

## 📖 Descripción

**YourSevilleTourGuide** es una aplicación móvil multiplataforma diseñada para crear y gestionar tours turísticos personalizados por la ciudad de Sevilla. La aplicación permite a los usuarios diseñar sus propias rutas, añadir paradas con información detallada, visualizar los tours en mapas interactivos y disfrutar de una experiencia guiada con narración por voz.

La aplicación está construida con tecnologías modernas y ofrece sincronización en tiempo real mediante Supabase, permitiendo una experiencia fluida y actualizada.

---

## ✨ Características

### 🔐 Autenticación y Gestión de Usuarios
- Sistema de registro e inicio de sesión seguro
- Gestión de sesiones persistentes
- Context API para estado global de autenticación

### 🗺️ Gestión de Tours
- **Creación y edición de tours**: Personaliza tus tours con título, ciudad e idioma
- **Lista de tours**: Visualiza todos tus tours creados con información detallada
- **Eliminación de tours**: Gestiona tus tours con opción de eliminación
- **Sincronización en tiempo real**: Los cambios se reflejan instantáneamente gracias a Supabase Realtime

### 📍 Gestión de Paradas
- **Añadir paradas**: Crea paradas con título, descripción y coordenadas GPS
- **Ordenamiento**: Organiza las paradas en el orden deseado de visita
- **Edición y eliminación**: Modifica o elimina paradas existentes
- **Visualización en lista**: Navega fácilmente por todas las paradas de un tour

### 🗺️ Visualización en Mapa
- **Mapa interactivo**: Visualiza todas las paradas en un mapa usando React Native Maps
- **Marcadores personalizados**: Cada parada aparece como un marcador en el mapa
- **Ruta conectada**: Las paradas se conectan con una línea para mostrar el recorrido
- **Callouts informativos**: Toca los marcadores para ver información de cada parada

### 🔊 Narración por Voz
- **Text-to-Speech**: Reproduce automáticamente las descripciones de las paradas
- **Controles de audio**: Reproducir, pausar y detener la narración
- **Selección interactiva**: Selecciona una parada en el mapa para escuchar su descripción
- **Idioma español**: Optimizado para narración en español

### 💬 Asistente de Chat
- **Chat flotante**: Accede a un asistente de chat desde el mapa
- **Interfaz modal**: Chat integrado para consultas y ayuda

### 📄 Generación de Reportes PDF
- **Exportación de tours**: Genera reportes PDF de tus tours
- **Información completa**: Incluye todas las paradas con sus descripciones
- **Compartir fácilmente**: Comparte los PDFs generados desde la aplicación

---

## 🛠️ Tecnologías

### Frontend
- **React Native** `0.81.5` - Framework para desarrollo móvil multiplataforma
- **Expo** `~54.0.33` - Plataforma y herramientas para React Native
- **TypeScript** `~5.9.2` - Tipado estático para JavaScript
- **React Navigation** `^7.x` - Navegación entre pantallas
  - `@react-navigation/native` `^7.1.28`
  - `@react-navigation/native-stack` `^7.12.0`
  - `@react-navigation/stack` `^7.6.13`

### Backend y Base de Datos
- **Supabase** `^2.87.3` - Backend como servicio (BaaS)
  - Autenticación de usuarios
  - Base de datos PostgreSQL
  - Sincronización en tiempo real (Realtime)

### Librerías Principales
- **React Native Maps** `1.20.1` - Componentes de mapas para React Native
- **Expo Speech** `~14.0.8` - Text-to-Speech para narración por voz
- **Expo Print** `~15.0.8` - Generación de documentos PDF
- **Expo Sharing** `~14.0.8` - Compartir archivos desde la aplicación
- **AsyncStorage** `^2.2.0` - Almacenamiento local persistente

### Desarrollo
- **React** `19.1.0` - Biblioteca JavaScript para interfaces de usuario
- **React DOM** `19.1.0` - Renderizado para web
- **React Native Gesture Handler** `~2.28.0` - Gestos nativos
- **React Native Safe Area Context** `~5.6.0` - Manejo de áreas seguras
- **React Native Screens** `~4.16.0` - Optimización de pantallas nativas

---

## 📦 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** (versión 18 o superior)
- **npm** o **yarn** como gestor de paquetes
- **Expo CLI** instalado globalmente:
  ```bash
  npm install -g expo-cli
  ```
- **Cuenta de Supabase** con un proyecto creado
- **Expo Go** instalado en tu dispositivo móvil (para desarrollo) o un emulador

### Para desarrollo nativo (opcional):
- **Android Studio** (para Android)
- **Xcode** (para iOS, solo en macOS)

---

## 🚀 Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/YourSevilleTourGuide.git
cd YourSevilleTourGuide
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto (si es necesario) o configura directamente en el código las credenciales de Supabase.

---

## ⚙️ Configuración

### Configuración de Supabase

1. Crea un proyecto en [Supabase](https://supabase.com/)
2. Obtén tu URL y clave anónima desde la configuración del proyecto
3. Configura las tablas necesarias en la base de datos:

#### Tabla `tours`
```sql
CREATE TABLE tours (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  city TEXT NOT NULL,
  language TEXT NOT NULL,
  cover_image TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Tabla `stops`
```sql
CREATE TABLE stops (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tour_id UUID REFERENCES tours(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  latitude DECIMAL NOT NULL,
  longitude DECIMAL NOT NULL,
  stop_order INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

4. Configura las políticas de seguridad (RLS) según tus necesidades
5. Actualiza el archivo `src/services/supabase.ts` con tus credenciales:

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'TU_URL_DE_SUPABASE';
const supabaseAnonKey = 'TU_CLAVE_ANONIMA';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

---

## 📁 Estructura del Proyecto

```
YourSevilleTourGuide/
├── App.tsx                 # Componente principal y navegación
├── index.ts                # Punto de entrada de la aplicación
├── app.json                # Configuración de Expo
├── package.json            # Dependencias y scripts
├── tsconfig.json           # Configuración de TypeScript
│
├── assets/                 # Recursos estáticos
│   ├── icon.png
│   ├── splash-icon.png
│   └── ...
│
└── src/
    ├── Screens/            # Pantallas de la aplicación
    │   ├── LoginScreen.tsx
    │   ├── RegisterScreen.tsx
    │   ├── HomeScreen.tsx
    │   ├── TourScreen.tsx
    │   ├── TourFormScreen.tsx
    │   ├── StopsScreen.tsx
    │   ├── StopFormScreen.tsx
    │   └── TourMapScreen.tsx
    │
    ├── components/         # Componentes reutilizables
    │   ├── Button.tsx
    │   ├── ChatAssistant.tsx
    │   └── pdfReport.ts
    │
    ├── contexts/           # Contextos de React
    │   └── AuthContext.tsx
    │
    └── services/           # Servicios y APIs
        ├── supabase.ts
        └── Rasa.ts
```

---

## 📱 Uso de la Aplicación

### Flujo Principal

1. **Registro/Inicio de Sesión**
   - Crea una cuenta nueva o inicia sesión con tus credenciales existentes

2. **Crear un Tour**
   - Desde la pantalla de Tours, presiona "NUEVO TOUR"
   - Completa el formulario con título, ciudad e idioma
   - Guarda el tour

3. **Añadir Paradas**
   - Selecciona un tour de la lista
   - Presiona "PARADAS" para ver las paradas del tour
   - Añade nuevas paradas con "NUEVA PARADA"
   - Completa el formulario con título, descripción y coordenadas GPS

4. **Visualizar en el Mapa**
   - Desde la lista de tours, presiona "MAPA"
   - Visualiza todas las paradas marcadas en el mapa
   - Toca un marcador para seleccionar una parada
   - Usa los controles de audio para escuchar la descripción

5. **Generar Reporte PDF**
   - Desde la pantalla de Paradas, presiona "GENERAR PDF"
   - El reporte se generará y podrás compartirlo

---

## 🎯 Scripts Disponibles

En el directorio del proyecto, puedes ejecutar:

### `npm start`
Inicia el servidor de desarrollo de Expo. Abre el menú de Expo donde puedes:
- Escanear el código QR con Expo Go (Android)
- Presionar `i` para abrir iOS Simulator
- Presionar `a` para abrir Android emulator
- Presionar `w` para abrir en el navegador web

### `npm run android`
Inicia la aplicación directamente en un emulador o dispositivo Android conectado.

### `npm run ios`
Inicia la aplicación directamente en el simulador de iOS (solo macOS).

### `npm run web`
Inicia la aplicación en el navegador web.

---

## 🏗️ Arquitectura

### Navegación
La aplicación utiliza **React Navigation** con un `Stack Navigator` que gestiona las siguientes pantallas:

- **Autenticación**: Login, Registro
- **Principal**: Home, Tours, TourForm
- **Detalles**: Stops, StopForm, TourMap

### Estado Global
- **AuthContext**: Gestiona el estado de autenticación del usuario mediante Context API
- **Supabase Realtime**: Sincronización en tiempo real de tours y paradas

### Persistencia
- **Supabase**: Base de datos principal para tours y paradas
- **AsyncStorage**: Almacenamiento local para preferencias del usuario

### Componentes Principales
- **Button**: Componente reutilizable de botón con estados de carga
- **ChatAssistant**: Componente de chat integrado
- **pdfReport**: Utilidad para generación de reportes PDF

---

## 🤝 Contribución

Las contribuciones son bienvenidas. Para contribuir:

1. Haz un fork del proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

### Guías de Estilo
- Usa TypeScript para todo el código nuevo
- Sigue las convenciones de nombres de React Native
- Añade comentarios en código complejo
- Mantén los componentes pequeños y reutilizables

---

## 📄 Licencia

Este proyecto es privado y de uso personal.

---

## 👤 Autor

Elías Calvo

---

## 🙏 Agradecimientos

- [Expo](https://expo.dev/) por las herramientas de desarrollo
- [Supabase](https://supabase.com/) por el backend como servicio
- [React Native Community](https://reactnative.dev/) por el framework

---

<div align="center">

**¡Disfruta explorando Sevilla! 🏛️🌞**

</div>
