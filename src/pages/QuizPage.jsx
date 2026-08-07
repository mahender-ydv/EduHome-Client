import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import Loader from "../components/Loader";

const QuizPage = () => {
  const { chapterId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({}); // { questionId: selectedIndex }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    api
      .get(`/quizzes/chapter/${chapterId}`)
      .then((res) => setQuiz(res.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load the quiz."))
      .finally(() => setLoading(false));
  }, [chapterId]);

  const handleSelect = (questionId, index) => {
    setAnswers((prev) => ({ ...prev, [questionId]: index }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        answers: Object.entries(answers).map(([questionId, selectedIndex]) => ({
          questionId,
          selectedIndex,
        })),
      };
      const res = await api.post(`/quizzes/${quiz._id}/submit`, payload);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit the quiz.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader label="Loading quiz..." />;

  if (error && !quiz) {
    return (
      <div className="max-w-lg mx-auto text-center bg-orange-50 border border-orange-200 rounded-xl p-8">
        <h2 className="text-lg font-bold text-orange-700 mb-2">Quiz unavailable</h2>
        <p className="text-gray-600">{error}</p>
      </div>
    );
  }

  if (!quiz) return null;

  if (result) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white border border-gray-200 rounded-xl p-6 text-center mb-6">
          <h1 className="text-xl font-bold text-[#2b1f6b] mb-2">Your Result</h1>
          <p className="text-4xl font-extrabold text-orange-600 mb-1">
            {result.score} / {result.total}
          </p>
          <p className="text-gray-500 text-sm">
            {Math.round((result.score / result.total) * 100)}% correct
          </p>
        </div>

        <div className="space-y-3">
          {result.breakdown.map((b, i) => (
            <div
              key={b.questionId}
              className={`border rounded-lg p-4 ${
                b.isCorrect ? "border-green-300 bg-green-50" : "border-red-300 bg-red-50"
              }`}
            >
              <p className="font-medium text-gray-800 mb-1">
                {i + 1}. {b.questionText}
              </p>
              <p className="text-sm text-gray-600">
                Your answer:{" "}
                {b.selectedIndex !== null
                  ? quiz.questions.find((q) => q._id === b.questionId)?.options[b.selectedIndex]
                  : "Not answered"}
              </p>
              {!b.isCorrect && (
                <p className="text-sm text-green-700">
                  Correct answer:{" "}
                  {quiz.questions.find((q) => q._id === b.questionId)?.options[b.correctOptionIndex]}
                </p>
              )}
            </div>
          ))}
        </div>

        <Link to={-1} className="inline-block mt-6 text-purple-700 font-semibold">
          &larr; Back to chapter
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-xl font-bold text-[#2b1f6b] mb-1">{quiz.title}</h1>
      <p className="text-sm text-gray-500 mb-5">{quiz.questions.length} questions</p>

      {error && <p className="text-red-600 bg-red-50 border border-red-200 rounded p-2 mb-4 text-sm">{error}</p>}

      <div className="space-y-5">
        {quiz.questions.map((q, i) => (
          <div key={q._id} className="bg-white border border-gray-200 rounded-xl p-5">
            <p className="font-medium text-gray-800 mb-3">
              {i + 1}. {q.questionText}
            </p>
            <div className="space-y-2">
              {q.options.map((opt, idx) => (
                <label
                  key={idx}
                  className={`flex items-center gap-2 border rounded-lg px-3 py-2 cursor-pointer text-sm ${
                    answers[q._id] === idx ? "border-purple-500 bg-purple-50" : "border-gray-200"
                  }`}
                >
                  <input
                    type="radio"
                    name={q._id}
                    checked={answers[q._id] === idx}
                    onChange={() => handleSelect(q._id, idx)}
                  />
                  {opt}
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={handleSubmit}
        disabled={submitting || Object.keys(answers).length === 0}
        className="mt-6 bg-[#7b3fa0] hover:bg-[#652f85] disabled:opacity-60 text-white font-semibold px-6 py-2.5 rounded-lg"
      >
        {submitting ? "Submitting..." : "Submit Quiz"}
      </button>
    </div>
  );
};

export default QuizPage;
