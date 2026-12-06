
console.log("FIREBASE FILE START");
console.log("Firebase SDK:", typeof firebase);
const firebaseConfig = {
  apiKey: "AIzaSyAE50MJgYYRtpOST2QkIo1-LtX0cshIPHU",
  authDomain: "episode-reels.firebaseapp.com",
  projectId: "episode-reels",
  storageBucket: "episode-reels.firebasestorage.app",
  messagingSenderId: "37089414941",
  appId: "1:37089414941:web:ceacfbdc63e54934db5bf4",
  measurementId: "G-YGSZBKJLME"
};

try {
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }

  window.db = firebase.firestore();
  window.firebaseReady = true;

  console.log("Firebase initialized!");
  console.log("Firebase DB available:", !!window.db);

  window.db.collection("episodes").limit(1).get()
    .then(() => {
      console.log("Firestore read successful!");
    })
    .catch((error) => {
      console.error("Firestore error:", error.code, error.message);
    });

} catch (error) {
  window.firebaseReady = false;
  console.error("Firebase setup error:", error.message);
}
console.log("FIREBASE FILE END");
console.log("DB:", window.db);
console.log("Firebase Ready:", window.firebaseReady);