import { registerRootComponent } from 'expo';
import './firebase'; // <--- Add this line!
import App from './App';

// By importing your firebase.js here, you ensure 
// Firebase initializes as soon as the app boots up.

registerRootComponent(App);