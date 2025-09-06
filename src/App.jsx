import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Circle, Clock, Play, Pause, RotateCcw, Plus, Trash2, BookOpenText } from "lucide-react";

// Styles
const styles = {
  container: { 
    minHeight: "100vh", 
    width: "100vw", 
    padding: "20px", 
    background: "#f0f0f0", 
    fontFamily: "sans-serif", 
    color: "#333", 
    boxSizing: "border-box",
  },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" },
  section: { marginBottom: "30px", width: "100%", maxWidth: "1200px", margin: "0 auto 30px auto" },
  input: { padding: "8px", borderRadius: "6px", border: "1px solid #ccc", flex: 1 },
  button: { padding: "8px 12px", borderRadius: "6px", border: "none", cursor: "pointer", background: "#3498db", color: "#fff", display: "flex", alignItems: "center", gap: "5px" },
  task: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px", borderRadius: "10px", background: "#fff", marginBottom: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" },
  flashGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "15px", justifyItems: "center" },
};

// LocalStorage hook
function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch { return initialValue; }
  });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(value)); }, [key, value]);
  return [value, setValue];
}

// TaskItem
function TaskItem({ task, onToggle, onDelete }) {
  return (
    <motion.div layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} style={styles.task}>
      <button onClick={() => onToggle(task.id)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "10px" }}>
        {task.done ? <CheckCircle2 /> : <Circle />}
        <span style={{ textDecoration: task.done ? "line-through" : "none", opacity: task.done ? 0.6 : 1 }}>{task.text}</span>
      </button>
      <button onClick={() => onDelete(task.id)} style={{ background: "none", border: "none", color: "red", cursor: "pointer" }}>
        <Trash2 />
      </button>
    </motion.div>
  );
}

// Flashcard with toggle button and color
function Flashcard({ card }) {
  const [showBack, setShowBack] = useState(false);

  const cardStyle = {
    width: "150px",
    height: "120px",
    borderRadius: "12px",
    background: showBack ? "#4caf50" : "#f44336",
    color: "#fff",
    boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    padding: "10px",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: "18px",
    position: "relative",
    transition: "background 0.3s"
  };

  const buttonStyle = {
    marginTop: "10px",
    padding: "5px 8px",
    borderRadius: "6px",
    border: "none",
    cursor: "pointer",
    background: "#fff",
    color: showBack ? "#4caf50" : "#f44336",
    fontWeight: "bold"
  };

  return (
    <div style={cardStyle}>
      <div>{showBack ? card.back : card.front}</div>
      <button style={buttonStyle} onClick={() => setShowBack(!showBack)}>
        {showBack ? "Hide Answer" : "Show Answer"}
      </button>
    </div>
  );
}

// Pomodoro hook
function usePomodoro(defaultMinutes = 25) {
  const [secondsLeft, setSecondsLeft] = useLocalStorage("pomodoro_seconds", defaultMinutes * 60);
  const [isRunning, setIsRunning] = useLocalStorage("pomodoro_running", false);
  const intervalRef = useRef(null);

  const minutes = Math.floor(secondsLeft / 60).toString().padStart(2, "0");
  const seconds = (secondsLeft % 60).toString().padStart(2, "0");

  useEffect(() => {
    if (!isRunning) return;
    intervalRef.current = setInterval(() => setSecondsLeft(s => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  const start = () => setIsRunning(true);
  const pause = () => setIsRunning(false);
  const reset = (mins = defaultMinutes) => { setIsRunning(false); setSecondsLeft(mins * 60); };

  return { time: `${minutes}:${seconds}`, isRunning, start, pause, reset };
}

// App
export default function App() {
  // Tasks
  const [tasks, setTasks] = useLocalStorage("tasks", []);
  const [text, setText] = useState("");
  const addTask = () => { if (!text.trim()) return; setTasks(t => [{ id: crypto.randomUUID(), text: text.trim(), done: false }, ...t]); setText(""); };
  const toggleTask = id => setTasks(t => t.map(x => x.id === id ? { ...x, done: !x.done } : x));
  const deleteTask = id => setTasks(t => t.filter(x => x.id !== id));
  const completed = useMemo(() => tasks.filter(t => t.done).length, [tasks]);

  // Pomodoro
  const pomodoro = usePomodoro(25);

  // Flashcards
const DEFAULT_CARDS = [
  { front: "Abenteuer", back: "مغامرة (maghamra)" },
  { front: "Akzeptieren", back: "يقبل (yiqbal)" },
  { front: "Angebot", back: "عرض (3ard)" },
  { front: "Anpassung", back: "تعديل (ta3dil)" },
  { front: "Anstrengung", back: "مجهود (majhoud)" },
  { front: "Arbeiten", back: "يعمل (ya3mal)" },
  { front: "Aufgabe", back: "مهمة (mohema)" },
  { front: "Ausdruck", back: "تعبير (ta3bir)" },
  { front: "Beachten", back: "يلاحظ (yula7iz)" },
  { front: "Beispiel", back: "مثال (mathal)" },
  { front: "Beziehung", back: "علاقة (3alaqa)" },
  { front: "Bedeutung", back: "معنى (ma3na)" },
  { front: "Beenden", back: "ينهي (yunhi)" },
  { front: "Beispielhaft", back: "مثالي (mithali)" },
  { front: "Bewerbung", back: "طلب عمل (talab 3amal)" },
  { front: "Bildung", back: "تعليم (ta3lim)" },
  { front: "Büro", back: "مكتب (maktab)" },
  { front: "Chance", back: "فرصة (forsa)" },
  { front: "Charakter", back: "شخصية (shakhsia)" },
  { front: "Chef", back: "رئيس (ra'is)" },
  { front: "Dach", back: "سقف (saqf)" },
  { front: "Dauer", back: "مدة (moda)" },
  { front: "Deutlich", back: "واضح (wadih)" },
  { front: "Diskussion", back: "نقاش (niqash)" },
  { front: "Eindruck", back: "انطباع (intiba3)" },
  { front: "Energie", back: "طاقة (taqa)" },
  { front: "Entscheidung", back: "قرار (qarar)" },
  { front: "Erfahrung", back: "خبرة (khibra)" },
  { front: "Erfolg", back: "نجاح (najah)" },
  { front: "Erklären", back: "يشرح (yashrah)" },
  { front: "Erlauben", back: "يسمح (yasma7)" },
  { front: "Erreichen", back: "يصل (yasil)" },
  { front: "Erwarten", back: "يتوقع (yatawaqqa3)" },
  { front: "Fähigkeit", back: "قدرة (qudra)" },
  { front: "Fach", back: "موضوع (mawdu3)" },
  { front: "Faktor", back: "عامل (3amil)" },
  { front: "Familie", back: "عائلة (3a'ila)" },
  { front: "Fehler", back: "خطأ (khta')" },
  { front: "Finden", back: "يجد (yajid)" },
  { front: "Fortschritt", back: "تقدم (taqaddum)" },
  { front: "Freundlich", back: "ودود (wudud)" },
  { front: "Frühstück", back: "فطور (futoor)" },
  { front: "Gegenteil", back: "عكس (3aks)" },
  { front: "Geld", back: "مال (mal)" },
  { front: "Geschenk", back: "هدية (hadiya)" },
  { front: "Gesellschaft", back: "مجتمع (mujtama3)" },
  { front: "Glauben", back: "يعتقد (ya3taqid)" },
  { front: "Gleichzeitig", back: "في نفس الوقت (fi nafs alwaqt)" },
  { front: "Größe", back: "حجم (hajm)" },
  { front: "Haben", back: "يملك (yملك)" },
  { front: "Hilfe", back: "مساعدة (musaa3da)" },
  { front: "Hoffnung", back: "أمل (amal)" },
  { front: "Hören", back: "يسمع (yasma3)" },
  { front: "Idee", back: "فكرة (fikra)" },
  { front: "Information", back: "معلومة (ma3luma)" },
  { front: "Interesse", back: "اهتمام (ihtimam)" },
  { front: "Jahr", back: "سنة (sana)" },
  { front: "Job", back: "عمل (3amal)" },
  { front: "Kaufen", back: "يشتري (yashtari)" },
  { front: "Kein", back: "لا يوجد (la yujad)" },
  { front: "Kind", back: "طفل (ṭifl)" },
  { front: "Klein", back: "صغير (ṣaghir)" },
  { front: "Kollege", back: "زميل (zamil)" },
  { front: "Kommen", back: "يأتي (ya'ti)" },
  { front: "Kommunikation", back: "اتصال (ittisal)" },
  { front: "Kontrolle", back: "سيطرة (saytara)" },
  { front: "Kosten", back: "تكلفة (taklifa)" },
  { front: "Kraft", back: "قوة (quwa)" },
  { front: "Krankheit", back: "مرض (marad)" },
  { front: "Kreativ", back: "مبدع (mubdi3)" },
  { front: "Kritik", back: "نقد (naqad)" },
  { front: "Kultur", back: "ثقافة (thaqafa)" },
  { front: "Lernen", back: "يتعلم (yata3allam)" },
  { front: "Lösung", back: "حل (hal)" },
  { front: "Liebe", back: "حب (ḥub)" },
  { front: "Licht", back: "ضوء (daw')" },
  { front: "Logisch", back: "منطقي (mantiqi)" },
  { front: "Luft", back: "هواء (hawa')" },
  { front: "Lust", back: "رغبة (rghba)" },
  { front: "Machen", back: "يفعل (yaf3al)" },
  { front: "Mangel", back: "نقص (nuqs)" },
  { front: "Mensch", back: "إنسان (insan)" },
  { front: "Möglich", back: "ممكن (mumkin)" },
  { front: "Motivation", back: "تحفيز (taḥfiz)" },
  { front: "Nachricht", back: "رسالة (risala)" },
  { front: "Nehmen", back: "يأخذ (ya'khudh)" },
  { front: "Nützlich", back: "مفيد (mufid)" },
  { front: "Öffnen", back: "يفتح (yaftaḥ)" },
  { front: "Organisieren", back: "ينظم (yunazzim)" },
  { front: "Problem", back: "مشكلة (mushkila)" },
  { front: "Programm", back: "برنامج (barnamaj)" },
  { front: "Projekt", back: "مشروع (mashru3)" },
  { front: "Qualität", back: "جودة (joda)" },
  { front: "Quelle", back: "مصدر (masdar)" },
  { front: "Radio", back: "راديو (radio)" },
  { front: "Raten", back: "يخمن (yukhmin)" },
  { front: "Recht", back: "حق (haqq)" },
  { front: "Reden", back: "يتحدث (yataḥadath)" },
  { front: "Reise", back: "رحلة (rihla)" },
  { front: "Religion", back: "دين (din)" },
  { front: "Antworten", back: "يجيب (yujib)" },
];

  const [cards, setCards] = useLocalStorage("flashcards", DEFAULT_CARDS);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const addCard = () => { if (!front.trim() || !back.trim()) return; setCards(c => [{ id: crypto.randomUUID(), front: front.trim(), back: back.trim() }, ...c]); setFront(""); setBack(""); };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1>Task & Study Tracker</h1>
        <BookOpenText />
      </header>

      {/* Tasks */}
      <section style={styles.section}>
        <h2>Tasks ({completed}/{tasks.length})</h2>
        <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
          <input style={styles.input} value={text} onChange={e => setText(e.target.value)} placeholder="Add task..." onKeyDown={e => e.key === "Enter" && addTask()} />
          <button style={styles.button} onClick={addTask}><Plus /> Add</button>
        </div>
        <AnimatePresence>
          <div>
            {tasks.map(t => <TaskItem key={t.id} task={t} onToggle={toggleTask} onDelete={deleteTask} />)}
          </div>
        </AnimatePresence>
      </section>

      {/* Pomodoro */}
      <section style={styles.section}>
        <h2><Clock /> Focus Timer</h2>
        <div style={{ fontSize: "48px", fontFamily: "monospace", margin: "10px 0" }}>{pomodoro.time}</div>
        <div style={{ display: "flex", gap: "10px" }}>
          {!pomodoro.isRunning
            ? <button style={{ ...styles.button, background: "green" }} onClick={pomodoro.start}><Play /> Start</button>
            : <button style={{ ...styles.button, background: "orange" }} onClick={pomodoro.pause}><Pause /> Pause</button>}
          <button style={{ ...styles.button, background: "#888" }} onClick={() => pomodoro.reset(25)}><RotateCcw /> Reset</button>
        </div>
      </section>

      {/* Flashcards */}
      <section style={styles.section}>
        <h2><BookOpenText /> Flashcards</h2>
        <div style={{ display: "flex", gap: "10px", margin: "10px 0" }}>
          <input style={styles.input} placeholder="Front (DE)" value={front} onChange={e => setFront(e.target.value)} />
          <input style={styles.input} placeholder="Back (AR)" value={back} onChange={e => setBack(e.target.value)} />
          <button style={styles.button} onClick={addCard}><Plus /> Add</button>
        </div>
        <div style={styles.flashGrid}>
          {cards.map(c => <Flashcard key={c.id} card={c} />)}
        </div>
      </section>
    </div>
  );
}
