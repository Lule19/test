"use client";

import { useState, useEffect } from "react";

type Question = {
  id: number;
  category: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: string;
  explanation: string;
};

type User = {
  id: number;
  name: string;
  role: "user" | "admin";
};

type TestHistory = {
  id: number;
  score: number;
  total_questions: number;
  percentage: number;
  created_at: string;
};

export default function Home() {
  // Pitanja
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  
  // Tabovi (Simulacija / Istorija / Admin)
  const [activeTab, setActiveTab] = useState<"sim" | "history" | "admin">("sim");
  
  // Istorija
  const [historyDocs, setHistoryDocs] = useState<TestHistory[]>([]);

  // Simulacija
  const [isTestActive, setIsTestActive] = useState(false);
  const [testQuestions, setTestQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState(0);
  const [testFinished, setTestFinished] = useState(false);

  // Inicijalno učitavanje baze i provera ulogovanog Usera
  useEffect(() => {
    fetch("/api/questions").then(res => res.json()).then(data => {
      if(Array.isArray(data)) setAllQuestions(data);
      setLoading(false);
    });

    fetch("/api/auth/me").then(res => res.json()).then(data => {
       if (data.user) setUser(data.user);
    });
  }, []);

  // Kad se izabere tab "history", učitaj istoriju iz baze
  useEffect(() => {
     if (activeTab === "history" && user) {
        fetch("/api/history").then(res => res.json()).then(data => {
             if(Array.isArray(data)) setHistoryDocs(data);
        });
     }
  }, [activeTab, user]);

  // Auth funkcije
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = "/api/auth";
    const body = JSON.stringify({ action: isLoginMode ? "login" : "register", ...authForm });

    const res = await fetch(url, { method: "POST", body });
    const data = await res.json();
    
    if (!res.ok) return alert(data.error);
    
    if (isLoginMode) {
      setUser(data.user);
      setIsAuthModalOpen(false);
      alert("Uspešno si ulogovan!");
    } else {
      alert("Registrovan! Sada se uloguj sa tom šifrom.");
      setIsLoginMode(true);
    }
  };

  const logout = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    setUser(null);
    setActiveTab("sim");
    setIsTestActive(false);
    setTestFinished(false);
    setTestQuestions([]);
    setHistoryDocs([]);
  };

  // Test Logika
  const startSimulation = () => {
    if (!user) return setIsAuthModalOpen(true); // OBAVEZNO LOGOVANJE
    if (allQuestions.length < 5) return alert("Baza ima premalo pitanja!");
    
    const shuffled = [...allQuestions].sort(() => 0.5 - Math.random());
    setTestQuestions(shuffled.slice(0, 20));
    setScore(0); setCurrentIndex(0); setSelectedOption(null);
    setShowAnswer(false); setTestFinished(false); setIsTestActive(true);
  };

  const handleSelectOption = (option: string) => {
    if (!showAnswer) setSelectedOption(option);
  };

  const potrvrdiOdgovor = () => {
    if (!selectedOption) return;
    setShowAnswer(true);
    if (selectedOption === testQuestions[currentIndex].correct_option) setScore(prev => prev + 1);
  };

  // ZAVRSETAK I CUVANJE U BAZU
  const sledecePitanje = async () => {
    if (currentIndex + 1 < testQuestions.length) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setShowAnswer(false);
    } else {
      // Test Gotov - Sačuvaj rezultat u bazu istorije
      setTestFinished(true);
      const perc = Math.round((score / testQuestions.length) * 100);
      try {
        await fetch("/api/history", {
          method: "POST",
          body: JSON.stringify({ score, total_questions: testQuestions.length, percentage: perc })
        });
      } catch (err) {
        console.error("Greska cuvanja", err);
      }
    }
  };

  // Admin Brisanje
  const deleteQ = async (id: number) => {
    if (!confirm("Obriši?")) return;
    const res = await fetch(`/api/questions/${id}`, { method: "DELETE" });
    if(res.ok) {
       setAllQuestions(allQuestions.filter(q => q.id !== id));
    } else {
       alert("Samo admin može da briše!");
    }
  }


  if (loading) return <div className="p-10 text-center font-bold text-xl">Učitavanje...</div>;

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      
      {/* NAVBAR */}
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center sticky top-0 z-10 w-full">
        <div className="font-extrabold text-blue-900 text-xl tracking-tight">Simulator</div>
        <div className="flex gap-4 items-center">
           {!user ? (
             <button onClick={() => setIsAuthModalOpen(true)} className="px-5 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 shadow-sm">Uloguj se</button>
           ) : (
             <div className="flex items-center gap-4">
               <span className="text-black font-medium">Zdravo, <span className="text-black font-black">{user.name}</span></span>
               <button onClick={() => {setActiveTab("sim"); setIsTestActive(false); setTestFinished(false);}} className={`font-bold ${activeTab === 'sim' ? 'text-blue-600' : 'text-black'}`}>Simulacija</button>
               <button onClick={() => setActiveTab("history")} className={`font-bold ${activeTab === 'history' ? 'text-blue-600' : 'text-black'}`}>Istorija</button>
               {user.role === 'admin' && (
                 <button onClick={() => setActiveTab("admin")} className={`font-bold text-red-600 border border-red-200 px-3 rounded`}>Admin Celo</button>
               )}
               <button onClick={logout} className="ml-4 text-sm text-black font-bold hover:underline">Odjavi se</button>
             </div>
           )}
        </div>
      </nav>

      {/* AUTH MODAL */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-sm w-full relative">
            <button onClick={() => setIsAuthModalOpen(false)} className="absolute top-4 right-4 text-gray-400 font-bold hover:text-black">X</button>
            <h2 className="text-2xl font-black mb-6 text-center text-black">{isLoginMode ? "Prijavi se za test" : "Napravi nalog!"}</h2>
            <form onSubmit={handleAuth} className="flex flex-col gap-4">
              {!isLoginMode && (
                <input required placeholder="Tvoje ime" className="border border-gray-300 p-3 rounded-lg text-black outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all font-medium placeholder-gray-400" value={authForm.name} onChange={e => setAuthForm({...authForm, name: e.target.value})}/>
              )}
              <input required type="email" placeholder="Email" className="border border-gray-300 p-3 rounded-lg text-black outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all font-medium placeholder-gray-400" value={authForm.email} onChange={e => setAuthForm({...authForm, email: e.target.value})}/>
              <input required type="password" placeholder="Šifra" className="border border-gray-300 p-3 rounded-lg text-black outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all font-medium placeholder-gray-400" value={authForm.password} onChange={e => setAuthForm({...authForm, password: e.target.value})}/>
              <button type="submit" className="bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700">{isLoginMode ? "Uloguj se" : "Registruj se"}</button>
            </form>
            <p className="text-center text-sm text-gray-500 mt-6 mt-4 cursor-pointer" onClick={() => setIsLoginMode(!isLoginMode)}>
              {isLoginMode ? "Nemaš nalog? Registruj se" : "Imaš nalog? Uloguj se"}
            </p>
          </div>
        </div>
      )}

      {/* TABOVI PRIKAZA */}
      <main className="max-w-4xl mx-auto py-10 px-4">
        
        {/* === TAB 1: ISTORIJA === */}
        {activeTab === "history" && (
           <div className="bg-white p-8 rounded-2xl shadow-xl">
             <h2 className="text-2xl font-black text-black mb-6 border-b pb-2">Tvoji prethodni testovi</h2>
             {historyDocs.length === 0 ? <p className="text-black font-medium text-lg">Nisi još rešavao nijedan test.</p> : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {historyDocs.map(doc => (
                    <div key={doc.id} className={`p-4 rounded-xl border-l-8 shadow-sm ${doc.percentage > 70 ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'}`}>
                       <h3 className="font-black text-black text-xl mb-1">{doc.percentage}% Tačno</h3>
                       <p className="text-sm text-black font-bold">Poena: {doc.score} od {doc.total_questions}</p>
                       <p className="text-xs text-black font-bold mt-2">{new Date(doc.created_at).toLocaleDateString("sr-RS")}</p>
                    </div>
                  ))}
                </div>
             )}
           </div>
        )}

        {/* === TAB 2: ADMIN PANEL === */}
        {activeTab === "admin" && user?.role === "admin" && (
          <div className="bg-white p-8 rounded-2xl shadow-xl">
            <h2 className="text-2xl font-black mb-6 text-red-600">Admin Zona (Baza: {allQuestions.length})</h2>
            <div className="max-h-[500px] overflow-y-auto pr-2 flex flex-col gap-2">
               {allQuestions.map(q => (
                 <div key={q.id} className="flex justify-between items-center border p-3 rounded hover:bg-gray-50">
                    <span className="text-sm text-black font-medium"><span className="font-bold text-black border border-gray-300 bg-gray-200 px-2 py-1 mr-2 rounded">{q.category}</span> {q.question}</span>
                    <button onClick={() => deleteQ(q.id)} className="bg-red-500 text-white px-3 py-1 rounded font-bold text-xs">Briši</button>
                 </div>
               ))}
            </div>
          </div>
        )}

        {/* === TAB 3: SIMULACIJA (POCETNA) === */}
        {activeTab === "sim" && !isTestActive && (
          <div className="text-center bg-white p-12 rounded-3xl shadow-xl border border-gray-100">
            <h1 className="text-5xl font-black text-blue-900 mb-6 tracking-tight">Postani Frontend Dev.</h1>
            <p className="text-xl text-black font-medium mb-10 max-w-lg mx-auto">
              Simuliraju se stvarni tehnički intervjui sa objašnjenima. Baza trenutno sadrži <span className="font-bold text-blue-600">{allQuestions.length}</span> aktuelnih pitanja.
            </p>
            <button 
              onClick={startSimulation}
              className="bg-green-500 text-white text-2xl font-bold py-5 px-12 rounded-2xl shadow-[0_10px_0_0_rgba(22,163,74,1)] hover:mt-2 hover:shadow-[0_8px_0_0_rgba(22,163,74,1)] transition-all active:mt-4 active:shadow-none"
            >
              Uđi u Simulaciju
            </button>
          </div>
        )}

        {/* === TAB 3: SIMULACIJA (TOK TESTA) === */}
        {activeTab === "sim" && isTestActive && !testFinished && (
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
             {/* Progress Bar */}
            <div className="bg-gray-50 px-8 py-4 border-b">
              <div className="flex justify-between text-sm font-bold text-black mb-2">
                <span>Pitanje {currentIndex + 1} od {testQuestions.length}</span>
                <span className="text-black bg-blue-100 px-3 py-1 rounded-full">{testQuestions[currentIndex].category}</span>
              </div>
              <div className="h-3 w-full bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${((currentIndex + 1) / testQuestions.length) * 100}%` }}></div>
              </div>
            </div>

            <div className="p-8 md:p-12">
              <h2 className="text-3xl font-extrabold text-gray-800 leading-snug mb-10 text-center">
                {testQuestions[currentIndex].question}
              </h2>

              <div className="flex flex-col gap-4 max-w-2xl mx-auto">
                {['A', 'B', 'C', 'D'].map((letter) => {
                  const optionText = testQuestions[currentIndex][`option_${letter.toLowerCase()}` as keyof Question] as string;
                  let style = "border-gray-300 hover:border-black bg-white text-black font-semibold shadow-sm";
                  
                  if (selectedOption === letter) style = "border-blue-600 bg-blue-50 text-black border-2";
                  
                  if (showAnswer) {
                    if (letter === testQuestions[currentIndex].correct_option) style = "border-green-600 bg-green-100 text-black border-2 font-bold ring-2 ring-green-600 ring-offset-2";
                    else if (selectedOption === letter) style = "border-red-600 bg-red-50 text-black line-through opacity-80";
                    else style = "border-gray-300 bg-gray-100 text-black opacity-80";
                  }

                  return (
                    <button 
                      key={letter} onClick={() => handleSelectOption(letter)} disabled={showAnswer}
                      className={`text-left p-5 rounded-2xl border transition-all duration-200 flex items-center gap-5 ${style}`}
                    >
                      <span className={`flex-shrink-0 w-10 h-10 rounded-full border-2 flex items-center justify-center font-bold text-lg
                        ${showAnswer && letter === testQuestions[currentIndex].correct_option ? 'bg-green-500 text-white border-green-500' : 'bg-white border-gray-300'}`}>
                        {letter}
                      </span>
                      <span className="text-lg md:text-xl font-medium">{optionText}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Objasnjenje ispod  */}
            {showAnswer && (
              <div className="bg-yellow-50 border-t-4 border-yellow-500 p-8">
                <h3 className="font-black text-black text-lg mb-2 flex items-center gap-2">💡 Teorija (Zasto?):</h3>
                <p className="text-black font-medium text-lg leading-relaxed">{testQuestions[currentIndex].explanation}</p>
              </div>
            )}

            {/* Botton Kontrole */}
            <div className="bg-gray-50 px-8 py-6 border-t flex justify-end">
              {!showAnswer ? (
                <button onClick={potrvrdiOdgovor} disabled={!selectedOption} className={`px-10 py-4 text-xl rounded-xl font-bold text-white shadow-md transition-all ${selectedOption ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-300'}`}>
                  Zaključaj odgovor ✓
                </button>
              ) : (
                <button onClick={sledecePitanje} className="px-10 py-4 text-xl bg-gray-900 hover:bg-black text-white rounded-xl font-bold shadow-xl animate-pulse">
                  {currentIndex + 1 === testQuestions.length ? 'Završi test 🏁' : 'Idemo dalje 🚀'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* ZAVRSETAK */}
        {activeTab === "sim" && testFinished && (
           <div className="text-center bg-white p-12 rounded-3xl shadow-xl mt-10">
             <h2 className="text-4xl font-extrabold mb-4">Pregled Rezultata</h2>
             <div className="text-8xl font-black mb-6 text-blue-600">{Math.round((score / testQuestions.length) * 100)}%</div>
             <p className="text-2xl text-gray-600 mb-8">Bodovi: {score} izvučenih od {testQuestions.length} pitanja.</p>
             <button onClick={() => { setActiveTab("history"); setTestFinished(false); setIsTestActive(false); }} className="bg-gray-200 text-gray-800 px-8 py-3 rounded-xl font-bold hover:bg-gray-300">
               Idi u moju istoriju testova
             </button>
           </div>
        )}
      </main>
    </div>
  );
}
