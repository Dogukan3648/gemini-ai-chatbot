import { useState, useRef, useEffect } from 'react';
import useGemini from './hooks/useGemini.js';

import { Chatbot } from './components/Chatbot';
import './App.css';
import User from './components/User';

function App() {
  const [userInput, setUserInput] = useState('');

  const { history, isLoading, sendMessage } = useGemini();

  const chatEndRef = useRef(null);

  async function handleChat(event) {
    event.preventDefault();

    if (!userInput.trim() || isLoading) return;

    const prompt = userInput.trim();

    setUserInput('');

    await sendMessage(prompt);
  }

  function handleChange(event) {
    const { value } = event.target;
    setUserInput(value);
  }

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    });
  }, [history]);

  return (
    <div className="flex items-center justify-center h-screen bg-slate-200">
      <div className=" bottom-[calc(4rem+1.5rem)] right-0 m-auto bg-white p-6 rounded-lg border border-[#e5e7eb] w-[440px] h-[634px]">
        {/* Heaading */}
        <div className="flex flex-col space-y-1.5 pb-6">
          <h2 className="font-semibold text-lg tracking-tight">Chatbot</h2>
          <p className="text-sm text-[#6b7280] leading-3">Powered by Wit1225</p>
        </div>

        {/* Chat container */}
        <div
          className="pr-4 h-[474px]"
          style={{ minWidth: '100%', display: 'table' }}
        >
          <div className="max-h-[454px] overflow-y-auto overflow-x-hidden">
            {/* User Chat Message */}
            {history.map((message, index) => {
              if (message.role === 'user') {
                return <User key={index} text={message.text} />;
              }

              return <Chatbot key={index} text={message.text} />;
            })}
            <div ref={chatEndRef} />
          </div>
        </div>
        {/*input box */}
        <div className="flex items-center pt-0">
          <form
            onSubmit={handleChat}
            className="flex items-center justify-center w-full space-x-2"
          >
            <input
              className="flex h-10 w-full rounded-md border border-[#e5e7eb] px-3 py-2 text-sm placeholder-[#6b7280] focus:outline-none focus:ring-2 focus:ring-[#9ca3af] disabled:cursor-not-allowed disabled:opacity-50 text-[#030712] focus-visible:ring-offset-2"
              placeholder="Message Gemini"
              value={userInput}
              onChange={handleChange}
            />
            <button
              className="inline-flex items-center justify-center rounded-md text-sm font-medium text-[#f9fafb] disabled:pointer-events-none disabled:opacity-50 bg-black hover:bg-[#111827E6] h-10 px-4 py-2"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? 'Thinking...' : 'Send'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default App;
