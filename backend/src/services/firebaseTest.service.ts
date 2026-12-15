
import {
  firestore,
  realtimeDatabase
} from "../config/firebase.js";

export async function testFirestoreConnection() {
  await firestore
    .collection("connection_tests")
    .limit(1)
    .get();

  return {
    connected: true,
    message: "Firestore read request successful."
  };
}

export async function testRealtimeDatabaseConnection() {
  const snapshot = await realtimeDatabase
    .ref("connection_tests/backend")
    .get();

  return {
    connected: true,
    message: "Realtime Database read request successful.",
    testDataExists: snapshot.exists()
  };
}
