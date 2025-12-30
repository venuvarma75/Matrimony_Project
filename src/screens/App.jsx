import { View, Text } from 'react-native';
import React from 'react';
import './App.css';
import Navbar from './components/Navbar';
import { Outlet } from 'react-router-dom';
import Footer from './components/Footer';
import useAuthExpiry from './hooks/useAuthExpiry';

function App() {

  // Auto logout function
  useAuthExpiry();
  return (
    <View style="App">
      <Navbar />

      <main> 
        <Outlet />
      </main>

      <Footer /> 
    </View>
  )
}

export default App;
