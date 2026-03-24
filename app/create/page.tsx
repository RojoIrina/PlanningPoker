"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function CreateSession() {
  const [projectName, setProjectName] = useState("");
  const [sprintNumber, setSprintNumber] = useState(1);
  const [mode, setMode] = useState("fibonacci");
  const [stories, setStories] = useState("");
  const router = useRouter();

  const handleCreate = async () => {
    // 1. Créer la session
    const { data: session, error: sError } = await supabase
      .from("sessions")
      .insert([{ project_name: projectName, sprint_number: sprintNumber, voting_mode: mode }])
      .select()
      .single();

    if (sError) return alert("Erreur session");

    // 2. Créer les US (on sépare par ligne)
    const storiesArray = stories.split("\n").filter(s => s.trim() !== "").map((title, index) => ({
      session_id: session.id,
      title: title.trim(),
      order_index: index
    }));

    const { error: storiesError } = await supabase.from("user_stories").insert(storiesArray);
    
    if (storiesError) return alert("Erreur US");

    // 3. Rediriger vers la salle de vote
    router.push(`/room/${session.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Nouveau Planning Poker</h1>
      
      <div className="space-y-4 bg-white p-6 rounded-lg shadow-md border">
        <input 
          className="w-full p-2 border rounded" 
          placeholder="Nom du projet (ex: Relia Skills)" 
          onChange={(e) => setProjectName(e.target.value)}
        />
        
        <div className="flex gap-4">
          <input 
            type="number" className="w-1/2 p-2 border rounded" 
            placeholder="N° Sprint" 
            onChange={(e) => setSprintNumber(parseInt(e.target.value))}
          />
          <select className="w-1/2 p-2 border rounded" onChange={(e) => setMode(e.target.value)}>
            <option value="fibonacci">Mode Fibonacci (1, 2, 3, 5...)</option>
            <option value="hours">Mode Heures (0.5h, 1h, 2h...)</option>
          </select>
        </div>

        <textarea 
          className="w-full p-2 border rounded h-40" 
          placeholder="Collez vos User Stories ici (une par ligne)"
          onChange={(e) => setStories(e.target.value)}
        />

        <button 
          onClick={handleCreate}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition"
        >
          Lancer la session de vote 🚀
        </button>
      </div>
    </div>
  );
}