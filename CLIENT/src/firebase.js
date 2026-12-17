// Firebase is used only for Storage: profile photos are uploaded there
// (see components/Forms/UpdatePhoto.js), and the API keeps their links.
import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";

// Firebase web config. It identifies the project and isn't a secret: the
// Storage security rules decide what can be read and written.
const firebaseConfig = {
  apiKey: "AIzaSyAxDoWdDCniQwJypa6ZkObq6la99r_6JEw",
  authDomain: "chat-9370c.firebaseapp.com",
  projectId: "chat-9370c",
  storageBucket: "chat-9370c.appspot.com",
  messagingSenderId: "318981463849",
  appId: "1:318981463849:web:f922de99e51def876ca138"
};

const app = initializeApp(firebaseConfig);
export const storage = getStorage(app);
