import { useState } from "react";
import { registerUser } from "../services/auth";
import { Link, useNavigate } from "react-router-dom";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    numeroEtudiant: "",
    typeEtudiant: "resident" as "resident" | "non_resident",
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await registerUser(form);
      setMessage("Compte créé avec succès");
      navigate("/");
    } catch (error: any) {
      setMessage(error.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <form
        onSubmit={handleRegister}
        className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-lg"
      >
        <h1 className="text-2xl font-bold text-center mb-6">Inscription</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            name="nom"
            placeholder="Nom"
            className="w-full border rounded-lg p-3"
            value={form.nom}
            onChange={handleChange}
          />

          <input
            type="text"
            name="prenom"
            placeholder="Prénom"
            className="w-full border rounded-lg p-3"
            value={form.prenom}
            onChange={handleChange}
          />
        </div>

        <input
          type="text"
          name="numeroEtudiant"
          placeholder="Numéro étudiant"
          className="w-full border rounded-lg p-3 mt-4"
          value={form.numeroEtudiant}
          onChange={handleChange}
        />

        <select
          name="typeEtudiant"
          className="w-full border rounded-lg p-3 mt-4"
          value={form.typeEtudiant}
          onChange={handleChange}
        >
          <option value="resident">Résident</option>
          <option value="non_resident">Non résident</option>
        </select>

        <input
          type="email"
          name="email"
          placeholder="Email"
          className="w-full border rounded-lg p-3 mt-4"
          value={form.email}
          onChange={handleChange}
        />

        <input
          type="password"
          name="password"
          placeholder="Mot de passe"
          className="w-full border rounded-lg p-3 mt-4"
          value={form.password}
          onChange={handleChange}
        />

        <button
          type="submit"
          className="w-full bg-green-600 text-white rounded-lg p-3 mt-6"
        >
          Créer un compte
        </button>

        {message && (
          <p className="mt-4 text-sm text-center text-red-600">{message}</p>
        )}

        <p className="mt-4 text-center text-sm">
          Déjà un compte ?{" "}
          <Link to="/" className="text-blue-600 font-semibold">
            Se connecter
          </Link>
        </p>
      </form>
    </div>
  );
}