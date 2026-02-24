import { initializeApp } from "firebase/app";
import { 
  initializeAuth, 
  getReactNativePersistence 
} from "firebase/auth";
import { getFirestore } from "firebase/firestore"; // Added for your Dashboard logic
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

// Your config remains here (keep it hidden!)
const firebaseConfig = {
  apiKey: "AIzaSyBer2UwuIc2V4DHdy13M68nZiToijast3g",
  authDomain: "tryoccasio.firebaseapp.com",
  projectId: "tryoccasio",
  storageBucket: "tryoccasio.appspot.com",
  messagingSenderId: "469848530965",
  appId: "1:469848530965:android:6559b226efc4bb3fcaee1",
};

// 1. Initialize the App
const app = initializeApp(firebaseConfig);

// 2. Initialize Auth with Persistence
// This stops the "AsyncStorage" warning and keeps users logged in
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

// 3. Initialize Firestore
// Your DashboardScreen needs this 'db' to show the venue list
export const db = getFirestore(app);

