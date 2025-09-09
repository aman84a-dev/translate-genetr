import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Home, Languages, Shuffle } from 'lucide-react';
import './App.css'

// Main App component that sets up the routing
const App = () => {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-100 p-4 font-sans flex flex-col">
        <Header />
        <main className="container mx-auto mt-8 p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-xl flex-grow">
          <Routes>
            <Route path="/" element={<HomeComponent />} />
            <Route path="/translator" element={<TextTranslator />} />
            <Route path="/string-generator" element={<RandomStringGenerator />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
};

// --- Navigation and Layout Components ---
const Header = () => (
  <nav className="container mx-auto p-4 flex justify-center bg-gray-800 rounded-2xl shadow-lg">
    <div className="flex space-x-6 sm:space-x-12 md:space-x-16 lg:space-x-20">
      <NavLink to="/" icon={<Home />} text="Home" />
      <NavLink to="/translator" icon={<Languages />} text="Translator" />
      <NavLink to="/string-generator" icon={<Shuffle />} text="String Generator" />
    </div>
  </nav>
);

const NavLink = ({ to, icon, text }) => (
  <Link
    to={to}
    className="flex items-center text-gray-300 hover:text-white transition-colors duration-300 p-2 rounded-xl hover:bg-gray-700"
  >
    {icon}
    <span className="ml-2 font-medium hidden sm:inline-block">{text}</span>
  </Link>
);

// --- Individual Feature Components ---
// 1. Text Translator Application
const TextTranslator = () => {
  // State for input, output, language, and loading status
  const [inputText, setInputText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [targetLang, setTargetLang] = useState('en'); // Default to English
  const [isLoading, setIsLoading] = useState(false);

  // A mapping of language codes to display names, including the new ones
  const languageOptions = {
    en: 'English',
    fr: 'French',
    es: 'Spanish',
    de: 'German',
    hi: 'Hindi',
    ja: 'Japanese',
    zh: 'Chinese',
    ru: 'Russian',
    ar: 'Arabic',
    bho: 'Bhojpuri',
    te: 'Telugu',
    ta: 'Tamil',
    kn: 'Kannada'
  };

  const handleTranslate = async () => {
    if (!inputText) {
      setTranslatedText('');
      return;
    }
    setIsLoading(true);
    setTranslatedText('Translating...');

    try {
      // Construct the prompt for the Gemini API, asking for a short translation
      const prompt = `Provide a short, direct translation of the following English text to ${languageOptions[targetLang]}: "${inputText}"`;
      let chatHistory = [];
      chatHistory.push({ role: "user", parts: [{ text: prompt }] });
      const payload = { contents: chatHistory };
      const apiKey = "";
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const result = await response.json();
      if (result.candidates && result.candidates.length > 0 &&
          result.candidates[0].content && result.candidates[0].content.parts &&
          result.candidates[0].content.parts.length > 0) {
        const text = result.candidates[0].content.parts[0].text;
        setTranslatedText(text);
      } else {
        setTranslatedText('Translation failed. Please try again.');
      }
    } catch (error) {
      console.error('Translation API error:', error);
      setTranslatedText('An error occurred during translation. Please check your network connection.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-3xl font-bold text-center mb-6">Text Translator</h2>
      <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
        {/* Input area */}
        <textarea
          className="flex-1 p-4 h-40 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none"
          placeholder="Enter text to translate..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
        />
        {/* Output area */}
        <div className="flex-1 p-4 h-40 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
          ) : (
            <p className="text-gray-800 dark:text-gray-100">{translatedText}</p>
          )}
        </div>
      </div>
      <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
        <select
          className="p-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          value={targetLang}
          onChange={(e) => setTargetLang(e.target.value)}
        >
          {Object.entries(languageOptions).map(([code, name]) => (
            <option key={code} value={code}>{name}</option>
          ))}
        </select>
        <button
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-md transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
          onClick={handleTranslate}
          disabled={isLoading || !inputText}
        >
          Translate
        </button>
      </div>
    </div>
  );
};

// 2. Random String Generator Application
const RandomStringGenerator = () => {
  // State to hold the generated string and its length
  const [randomString, setRandomString] = useState('');
  const [stringLength, setStringLength] = useState(10);
  const [trigger, setTrigger] = useState(0); // Used to manually trigger useEffect

  // useCallback to memoize the string generation function.
  // This prevents the function from being re-created on every render
  // unless its dependencies change.
  const generateRandomString = useCallback((length) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }, []); // Empty dependency array means this function is created once

  // useEffect hook to generate a new string on component mount
  // or when the string length or trigger state changes.
  useEffect(() => {
    console.log('Generating new string...');
    setRandomString(generateRandomString(stringLength));
  }, [stringLength, trigger, generateRandomString]); // Dependencies for useEffect

  return (
    <div className="max-w-xl mx-auto space-y-6 text-center">
      <h2 className="text-3xl font-bold mb-6">Random String Generator</h2>
      <div className="flex items-center justify-center p-4 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg">
        <p className="font-mono text-xl break-all">{randomString}</p>
      </div>
      <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
        <div className="flex items-center">
          <label htmlFor="length" className="mr-2">String Length:</label>
          <input
            id="length"
            type="number"
            value={stringLength}
            onChange={(e) => setStringLength(Math.max(1, parseInt(e.target.value, 10) || 1))}
            min="1"
            className="w-20 p-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button
          className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg shadow-md transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
          onClick={() => setTrigger(prev => prev + 1)}
        >
          Generate New String
        </button>
      </div>
    </div>
  );
};

// --- Default and Error Pages ---
const HomeComponent = () => (
  <div className="text-center p-8">
    <h1 className="text-4xl font-extrabold mb-4">Welcome to the App!</h1>
    <p className="text-lg text-gray-600 dark:text-gray-300 mx-auto max-w-2xl leading-relaxed">
      Welcome! This app has two simple tools to help you with your daily tasks. Need to translate something? Our translator gives you a quick, direct translation. Want to create a random string? The string generator can do that for you with just one click. Just use the menu at the top to check them out.
    </p>
  </div>
);

const NotFound = () => (
  <div className="text-center p-8">
    <h1 className="text-4xl font-extrabold text-red-500 mb-4">404 - Page Not Found</h1>
    <p className="text-lg text-gray-600 dark:text-gray-300">
      The page you are looking for does not exist.
    </p>
  </div>
);

// --- Footer Component ---
const Footer = () => (
  <footer className="mt-8 p-4 text-center text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-800 rounded-2xl shadow-xl">
    <p>
      &copy; {new Date().getFullYear()} My Multi-Feature App. All rights reserved.
    </p>
  </footer>
);

// This is the default export for the Canvas environment
export default App;
