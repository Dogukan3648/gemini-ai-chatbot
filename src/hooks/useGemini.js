import { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({
  apiKey: import.meta.env.VITE_GEMINI_API_KEY,
});

export default function useGemini() {
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [memory, setMemory] = useState(() => {
    const savedMemory = localStorage.getItem('chatMemory');

    return savedMemory ? JSON.parse(savedMemory) : {};
  });

  useEffect(() => {
    localStorage.setItem('chatMemory', JSON.stringify(memory));
  }, [memory]);

  async function sendMessage(prompt) {
    const nameMatch = prompt.match(
      /(?:benim\s+)?adım\s+([A-Za-zÇĞİÖŞÜçğıöşü]+)/i
    );

    if (nameMatch) {
      setMemory((prevState) => ({
        ...prevState,
        name: nameMatch[1],
      }));
    }

    const contents = [
      ...history.map((message) => ({
        role: message.role,
        parts: [{ text: message.text }],
      })),
      {
        role: 'user',
        parts: [{ text: prompt }],
      },
    ];

    setHistory((prevState) => [
      ...prevState,
      {
        role: 'user',
        text: prompt,
      },
    ]);

    setIsLoading(true);

    const memoryContext = memory.name ? `Kullanici adı ${memory.name}` : '';

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents,
        config: {
          systemInstruction: memoryContext,
        },
      });

      setHistory((prevState) => [
        ...prevState,
        {
          role: 'model',
          text: response.text,
        },
      ]);
    } catch (error) {
      console.error(error);

      setHistory((prevState) => [
        ...prevState,
        {
          role: 'model',
          text: 'Bir hata oluştu. Lütfen tekrar deneyin...',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return {
    history,
    isLoading,
    sendMessage,
  };
}
