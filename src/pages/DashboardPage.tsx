import { useEffect, useState } from "react";
import { auth } from "../services/firebase";
import { getUserProfile } from "../services/user";
import { logoutUser } from "../services/auth";
import { useNavigate } from "react-router-dom";

type UserProfile = {
  nom: string;
  prenom: string;
  numeroEtudiant: string;
  typeEtudiant: "resident" | "non_resident";
  email: string;
  credits: number;
  role: string;
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [message, setMessage] = useState("Chargement du profil...");

  useEffect(() => {
    async function loadProfile() {
      try {
        const currentUser = auth.currentUser;

        if (!currentUser) {
          navigate("/");
          return;
        }

        const data = await getUserProfile(currentUser.uid);
        setProfile(data as UserProfile);
        setMessage("");
      } catch (error: any) {
        setMessage(error.message || "Erreur lors du chargement du profil");
      }
    }

    loadProfile();
  }, [navigate]);

  const handleLogout = async () => {
    await logoutUser();
    navigate("/");
  };

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-700">{message}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow-lg rounded-2xl p-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-3xl font-bold text-blue-600">
                Tableau de bord
              </h1>
              <p className="mt-2 text-gray-600">
                Bienvenue {profile.prenom} {profile.nom}
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="bg-red-600 text-white px-4 py-2 rounded-lg"
            >
              Déconnexion
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
            <div className="border rounded-xl p-4">
              <h2 className="font-semibold text-lg mb-2">Informations</h2>
              <p><span className="font-medium">Nom :</span> {profile.nom}</p>
              <p><span className="font-medium">Prénom :</span> {profile.prenom}</p>
              <p><span className="font-medium">Email :</span> {profile.email}</p>
              <p>
                <span className="font-medium">Numéro étudiant :</span>{" "}
                {profile.numeroEtudiant}
              </p>
            </div>

            <div className="border rounded-xl p-4">
              <h2 className="font-semibold text-lg mb-2">Compte Resto BM</h2>
              <p>
                <span className="font-medium">Type :</span>{" "}
                {profile.typeEtudiant === "resident"
                  ? "Résident"
                  : "Non résident"}
              </p>
              <p><span className="font-medium">Crédits :</span> {profile.credits}</p>
              <p><span className="font-medium">Rôle :</span> {profile.role}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}