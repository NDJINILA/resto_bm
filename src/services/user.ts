import { doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";

export async function getUserProfile(uid: string) {
  const docRef = doc(db, "users", uid);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    throw new Error("Profil utilisateur introuvable");
  }

  return docSnap.data();
}