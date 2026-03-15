import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";

type RegisterData = {
  email: string;
  password: string;
  nom: string;
  prenom: string;
  numeroEtudiant: string;
  typeEtudiant: "resident" | "non_resident";
};

export async function registerUser(data: RegisterData) {
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    data.email,
    data.password
  );

  const user = userCredential.user;

  await setDoc(doc(db, "users", user.uid), {
    uid: user.uid,
    email: data.email,
    nom: data.nom,
    prenom: data.prenom,
    numeroEtudiant: data.numeroEtudiant,
    typeEtudiant: data.typeEtudiant,
    credits: 0,
    role: "student",
    createdAt: new Date().toISOString(),
  });

  return user;
}

export async function loginUser(email: string, password: string) {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
}

export async function logoutUser() {
  await signOut(auth);
}