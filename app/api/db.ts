export type Question = {
  id: number;
  category: string;
  question: string;
  answer: string;
};

// Simulacija baze podataka (čuva se u memoriji na serveru dok god radi terminal)
export let questionsDb: Question[] = [
  { id: 1, category: "HTML & CSS", question: "Koja je razlika između 'display: none' i 'visibility: hidden'?", answer: "'display: none' u potpunosti uklanja element, dok 'visibility: hidden' samo sakriva element, ali on i dalje zauzima prostor na ekranu." },
  { id: 2, category: "JavaScript", question: "Šta je 'Event Delegation' u JavaScriptu?", answer: "Dodavanje jednog event listenera na parent element koji hvata događaje sa child elemenata koji 'bubbluju' nagore." },
  { id: 3, category: "React", question: "Koja je razlika između state i props u Reactu?", answer: "Props se prosleđuju spolja i read-only su, dok je state unutrašnje stanje komponente." },
  { id: 4, category: "React", question: "Objasni useEffect i dependency array.", answer: "useEffect služi za side-efekte. Prazan niz [] znači da se izvršava samo pri mount-u, a sa promenljivama [var] se izvršava kada se one promene." },
  { id: 5, category: "REST", question: "Koje su osnovne HTTP metode?", answer: "GET (čitanje), POST (kreiranje), PUT/PATCH (ažuriranje) i DELETE (brisanje)." },
  { id: 6, category: "REST", question: "Šta su HTTP Status kodovi?", answer: "Oznake ishoda zahteva: 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 404 Not Found, 500 Server Error." },
  { id: 7, category: "Git", question: "Razlika između git merge i git rebase?", answer: "Merge čuva grane i pravi merge commit. Rebase pomera tvoje commitove na vrh druge grane za linearnu istoriju." },
  { id: 8, category: "HTML", question: "Šta znači semantički HTML?", answer: "Korišćenje tagova (poput <header>, <article>, <nav>) koji opisuju značenje svog sadržaja, umesto generičkih <div> i <span> tagova. Bitno za SEO i pristupačnost (accessibility)." },
  { id: 9, category: "CSS", question: "Šta je CSS Box Model?", answer: "Svaki element je pravougaonik koji se sastoji od: sadržaja (content), unutrašnjeg razmaka (padding), ivice (border) i spoljašnjeg razmaka (margin)." },
  { id: 10, category: "JavaScript", question: "Koja je razlika između == i ===?", answer: "== proverava samo vrednost (vrši konverziju tipova), dok === proverava i vrednost i tip podatka (strict equality)." },
  { id: 11, category: "JavaScript", question: "Šta su Promises?", answer: "Promise je objekat koji predstavlja eventualni završetak (ili neuspeh) asinhrone operacije i njenu rezultujuću vrednost." },
  { id: 12, category: "React", question: "Šta je Virtual DOM?", answer: "Lakša kopija pravog DOM-a. React koristi Virtual DOM da bi uporedio promene i efikasno ažurirao samo one delove pravog DOM-a koji su se zapravo promenili." },
  { id: 13, category: "React", question: "Zašto se koristi atribut 'key' kod renderovanja listi?", answer: "Key pomaže React-u da prepozna koji elementi u listi su dodati, izmenjeni ili obrisani, optimizujući tako re-renderovanje." },
  { id: 14, category: "REST", question: "Šta je JSON?", answer: "JavaScript Object Notation. Lagan format za razmenu podataka, lako čitljiv i za ljude i za mašine. Najčešći format koji REST API vraća." },
  { id: 15, category: "Git", question: "Šta radi 'git pull'?", answer: "On je kombinacija komandi 'git fetch' (preuzima promene) i 'git merge' (spaja ih u tvoju lokalnu granu)." }
];