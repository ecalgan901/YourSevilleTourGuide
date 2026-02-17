import React, { useState } from "react";
import { View, Text, TextInput, Button, FlatList } from "react-native";
import { sendMessageToRasa } from "../services/Rasa";

type Message = {
  id: string;
  text: string;
};

export default function ChatAssistant() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");

  // Función para enviar mensaje
  const sendMessage = async () => {
    if (!input.trim()) return;

    // 1. Añadir mensaje del usuario a la lista local
    const userMessage: Message = { id: Date.now().toString(), text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");

    // 2. Enviar a la API de Rasa (IA)
    const botTexts = await sendMessageToRasa(input);

    // 3. Añadir respuestas del bot a la lista
    const botMessages: Message[] = botTexts.map((text) => ({
      id: Date.now().toString(),
      text,
    }));

    setMessages((prev) => [...prev, ...botMessages]);
  };

  return (
    <View style={{ flex: 1, padding: 20 }}>
      {/* Lista de mensajes */}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Text style={{ marginVertical: 4 }}>{item.text}</Text>
        )}
      />

      <TextInput
        value={input}
        onChangeText={setInput}
        placeholder="Escribe..."
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          padding: 10,
          marginVertical: 10,
          borderRadius: 5,
        }}
      />

      <Button title="Enviar" onPress={sendMessage} />
    </View>
  );
}
