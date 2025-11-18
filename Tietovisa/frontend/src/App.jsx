import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [topics, setTopics] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [gameState, setGameState] = useState("Start");
  const [selectedtopic, setselectedtopic] = useState("")
  const [currentquestions, setCurrentquestions] = useState(0)
  const [score, setScore] = useState(0)

  const [quizTime, setQuizTime] = useState(0);
  const [highscore, sethighscores] = useState([])
  const [username, setUsername] = useState("")




  useEffect(() => {
    if (gameState !== "quiz") return;

    const interval = setInterval(() => {
      setQuizTime((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [gameState]);

  


  useEffect(() => {
    axios
      .get("/results")
      .then((res) => sethighscores(res.data))
  }, [gameState])


  useEffect(() => {
    axios
      .get("/topic")
      .then((res) => setTopics(res.data))
      .catch((err) => console.error("Error fetching topics:", err));
  }, []);


  const startQuiz = () => {
    axios
      .get(`/questions/${selectedtopic}`)
      .then((response) => {
        const randomized = shuffleArray(response.data);
        setQuestions(randomized);
        setGameState("quiz");
        setScore(0)
        setQuizTime(0)
      })
      .catch((err) => console.error("Error fetching questions:", err));
  };

  const backtomanu = () => {
    setGameState("Start");
    setselectedtopic("");
    setQuestions([]);
    setCurrentquestions(0);
    setScore(0);
  };

  const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let kabom = shuffled.length - 1; kabom > 0; kabom--) {
      const jippii = Math.floor(Math.random() * (kabom + 1));
      [shuffled[kabom], shuffled[jippii]] = [shuffled[jippii], shuffled[kabom]];
    }
    return shuffled;
  };

  const checkCorrect = (event) => {
  const current = questions[currentquestions];
  const isCorrect = current.correct_option === event.target.value;

  const newScore = isCorrect ? score + 1 : score;

  if (isCorrect) {
    console.log("correct");
  } else {
    console.log("wrong");
  }

  const nextIndex = currentquestions + 1;

  if (nextIndex < questions.length) {
    setScore(newScore);
    setCurrentquestions(nextIndex);
  } else {
    axios.post("/resultspost", {
      username: username || "Anonymous",
      correct_count: newScore,
      topic: selectedtopic,
      time_seconds: quizTime
    })
    .then(() => console.log("Highscore saved"))
    .catch((err) => console.error("Error saving score:", err));

    setScore(newScore);
    setGameState("End");
  }
};

  if (gameState === "Start") {
    return (
      <div>
        <h1>Quiz Game</h1>
        <div className="start">
          <select value={selectedtopic} onChange={(e) => setselectedtopic(e.target.value)}>
            <option value="">Select Topic</option>
            {topics.map((topic, index) => (
              <option key={index}>{topic}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Your name"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <button onClick={startQuiz} disabled={!selectedtopic}>
            Aloita peli
          </button>
        </div>
        <div className="highscore">
        <ul>
          {highscore.map((item) => (
            <li key={item.id}>
              {item.username} - {item.correct_count} oikein - {item.time_seconds}s ({item.topic})
            </li>
          ))}
        </ul>
        </div>


      </div>
    );
  }

  if (gameState === "quiz") {
    const current = questions[currentquestions];

    return (
      <div className="quiz">
        <h1>Game started</h1>
        <p>Timer {quizTime}</p>
        <p>{current.question}</p>
        <button onClick={checkCorrect} value="a">{current.option_a}</button>
        <button onClick={checkCorrect} value="b">{current.option_b}</button>
        <button onClick={checkCorrect} value="c">{current.option_c}</button>
        <button onClick={checkCorrect} value="d">{current.option_d}</button>
      </div>
    );
  }

  if (gameState === "End") {
    return (
      <div className="end">
        <h1>Quiz ended</h1>
        <p>Your score {score}</p>
        <p>Time: {quizTime}s</p>
        <button onClick={backtomanu}>back to menu</button>
      </div>
    )
  }


  return null;
}

export default App;
