import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth"


// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDDpwiC2FR0_o0G1qo9XDEa1eD9bXgBoVE",
  authDomain: "perilixappai.firebaseapp.com",
  projectId: "perilixappai",
  storageBucket: "perilixappai.firebasestorage.app",
  messagingSenderId: "222520646643",
  appId: "1:222520646643:web:75522142d1400aefd45086"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export { app, auth }