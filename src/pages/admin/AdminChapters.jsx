import { useEffect, useState } from "react";
import api from "../../api/axios";
import Loader from "../../components/Loader";

const emptyChapterForm = { title: "", order: 0, videoUrl: "", notesUrl: "", isFreePreview: false };
const emptyQuestion = { questionText: "", options: ["", ""], correctOptionIndex: 0 };

const AdminChapters = () => {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState(emptyChapterForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingNotes, setUploadingNotes] = useState(false);

  const [quizChapterId, setQuizChapterId] = useState(null);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [quizTitle, setQuizTitle] = useState("Chapter Quiz");
  const [quizMessage, setQuizMessage] = useState("");

  useEffect(() => {
    api.get("/classes/mine").then((res) => {
      setClasses(res.data);
      if (res.data.length > 0) setSelectedClass(res.data[0]._id);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!selectedClass) return;
    api.get(`/subjects/class/${selectedClass}`).then((res) => {
      setSubjects(res.data);
      setSelectedSubject(res.data.length > 0 ? res.data[0]._id : "");
    });
  }, [selectedClass]);

  const loadChapters = (subjectId) => {
    if (!subjectId) {
      setChapters([]);
      return;
    }
    api.get(`/chapters/subject/${subjectId}`).then((res) => setChapters(res.data));
  };

  useEffect(() => {
    loadChapters(selectedSubject);
  }, [selectedSubject]);

  const resetForm = () => {
    setForm(emptyChapterForm);
    setEditingId(null);
  };

  const handleFileUpload = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;
    const setUploading = field === "videoUrl" ? setUploadingVideo : setUploadingNotes;
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.post("/chapters/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setForm((f) => ({ ...f, [field]: res.data.url }));
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed. Check your Cloudinary config in server/.env.");
    } finally {
      setUploading(false);
      e.target.value = ""; // allow re-selecting the same file
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editingId) {
        await api.put(`/chapters/${editingId}`, form);
      } else {
        await api.post("/chapters", { ...form, subjectId: selectedSubject });
      }
      resetForm();
      loadChapters(selectedSubject);
    } catch (err) {
      setError(err.response?.data?.message || "Save failed.");
    }
  };

  const handleEdit = async (chapterId) => {
    // Need full chapter (videoUrl/notesUrl aren't in the list response), fetch it directly.
    const res = await api.get(`/chapters/${chapterId}`);
    const c = res.data;
    setForm({
      title: c.title,
      order: c.order,
      videoUrl: c.videoUrl,
      notesUrl: c.notesUrl,
      isFreePreview: c.isFreePreview,
    });
    setEditingId(c._id);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this chapter?")) return;
    await api.delete(`/chapters/${id}`);
    loadChapters(selectedSubject);
  };

  const openQuizManager = async (chapterId) => {
    setQuizMessage("");
    setQuizChapterId(chapterId);
    try {
      const res = await api.get(`/quizzes/chapter/${chapterId}/admin`);
      setQuizTitle(res.data.title);
      setQuizQuestions(
        res.data.questions.map((q) => ({
          questionText: q.questionText,
          options: q.options,
          correctOptionIndex: q.correctOptionIndex,
        }))
      );
    } catch {
      setQuizTitle("Chapter Quiz");
      setQuizQuestions([{ ...emptyQuestion }]);
    }
  };

  const addQuestion = () => setQuizQuestions([...quizQuestions, { ...emptyQuestion, options: ["", ""] }]);

  const updateQuestion = (i, field, value) => {
    const next = [...quizQuestions];
    next[i] = { ...next[i], [field]: value };
    setQuizQuestions(next);
  };

  const updateOption = (qi, oi, value) => {
    const next = [...quizQuestions];
    const opts = [...next[qi].options];
    opts[oi] = value;
    next[qi] = { ...next[qi], options: opts };
    setQuizQuestions(next);
  };

  const addOption = (qi) => {
    const next = [...quizQuestions];
    next[qi] = { ...next[qi], options: [...next[qi].options, ""] };
    setQuizQuestions(next);
  };

  const removeQuestion = (i) => setQuizQuestions(quizQuestions.filter((_, idx) => idx !== i));

  const saveQuiz = async () => {
    setQuizMessage("");
    try {
      await api.post("/quizzes", { chapterId: quizChapterId, title: quizTitle, questions: quizQuestions });
      setQuizMessage("Quiz saved successfully.");
    } catch (err) {
      setQuizMessage(err.response?.data?.message || "Could not save quiz.");
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#2b1f6b] mb-6">Manage Chapters &amp; Quizzes</h1>

      {classes.length === 0 ? (
        <p className="text-gray-500">Create a Course first.</p>
      ) : (
        <div className="flex flex-wrap gap-4 mb-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
            <select
              className="border border-gray-300 rounded-lg px-3 py-2"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
            >
              {classes.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
            <select
              className="border border-gray-300 rounded-lg px-3 py-2"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
            >
              {subjects.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {selectedSubject && (
        <>
          <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-5 mb-6 grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Chapter Title</label>
              <input
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Order</label>
              <input
                type="number"
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Video &ndash; upload a file, or paste a link (YouTube embed also works)
              </label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-1"
                placeholder="https://www.youtube.com/embed/VIDEO_ID"
                value={form.videoUrl}
                onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
              />
              <input
                type="file"
                accept="video/mp4,video/webm,video/ogg,video/quicktime"
                onChange={(e) => handleFileUpload(e, "videoUrl")}
                className="text-xs"
                disabled={uploadingVideo}
              />
              {uploadingVideo && <p className="text-xs text-purple-600 mt-1">Uploading video...</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes (PDF) &ndash; upload a file, or paste a link
              </label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-1"
                value={form.notesUrl}
                onChange={(e) => setForm({ ...form, notesUrl: e.target.value })}
              />
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => handleFileUpload(e, "notesUrl")}
                className="text-xs"
                disabled={uploadingNotes}
              />
              {uploadingNotes && <p className="text-xs text-purple-600 mt-1">Uploading notes...</p>}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="freePreview"
                checked={form.isFreePreview}
                onChange={(e) => setForm({ ...form, isFreePreview: e.target.checked })}
              />
              <label htmlFor="freePreview" className="text-sm text-gray-700">
                Free preview (visible without enrollment)
              </label>
            </div>

            {error && <p className="text-red-600 text-sm sm:col-span-2">{error}</p>}

            <div className="sm:col-span-2 flex gap-3">
              <button
                disabled={uploadingVideo || uploadingNotes}
                className="bg-[#7b3fa0] hover:bg-[#652f85] text-white font-semibold px-5 py-2 rounded-lg disabled:opacity-60"
              >
                {editingId ? "Update Chapter" : "Add Chapter"}
              </button>
              {editingId && (
                <button type="button" onClick={resetForm} className="text-gray-500 text-sm">
                  Cancel edit
                </button>
              )}
            </div>
          </form>

          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-6">
            <table className="w-full text-sm">
              <thead className="bg-[#4c2a8f] text-white text-left">
                <tr>
                  <th className="p-3">Title</th>
                  <th className="p-3">Order</th>
                  <th className="p-3">Preview</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {chapters.map((c) => (
                  <tr key={c._id} className="border-t">
                    <td className="p-3 font-medium">{c.title}</td>
                    <td className="p-3">{c.order}</td>
                    <td className="p-3">{c.isFreePreview ? "Free" : "Locked"}</td>
                    <td className="p-3 space-x-3">
                      <button onClick={() => handleEdit(c._id)} className="text-purple-700 font-medium">
                        Edit
                      </button>
                      <button onClick={() => openQuizManager(c._id)} className="text-orange-600 font-medium">
                        Quiz
                      </button>
                      <button onClick={() => handleDelete(c._id)} className="text-red-600 font-medium">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {chapters.length === 0 && (
                  <tr>
                    <td className="p-3 text-gray-400" colSpan={4}>
                      No chapters for this subject yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {quizChapterId && (
        <div className="bg-white border-2 border-orange-300 rounded-xl p-5">
          <h2 className="text-lg font-bold text-[#2b1f6b] mb-3">Quiz Editor</h2>

          <label className="block text-sm font-medium text-gray-700 mb-1">Quiz Title</label>
          <input
            className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4"
            value={quizTitle}
            onChange={(e) => setQuizTitle(e.target.value)}
          />

          <div className="space-y-4">
            {quizQuestions.map((q, qi) => (
              <div key={qi} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start gap-2 mb-2">
                  <input
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2"
                    placeholder={`Question ${qi + 1}`}
                    value={q.questionText}
                    onChange={(e) => updateQuestion(qi, "questionText", e.target.value)}
                  />
                  <button onClick={() => removeQuestion(qi)} className="text-red-600 text-sm">
                    Remove
                  </button>
                </div>
                <div className="space-y-2">
                  {q.options.map((opt, oi) => (
                    <div key={oi} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`correct-${qi}`}
                        checked={q.correctOptionIndex === oi}
                        onChange={() => updateQuestion(qi, "correctOptionIndex", oi)}
                        title="Mark as correct answer"
                      />
                      <input
                        className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
                        placeholder={`Option ${oi + 1}`}
                        value={opt}
                        onChange={(e) => updateOption(qi, oi, e.target.value)}
                      />
                    </div>
                  ))}
                  <button onClick={() => addOption(qi)} className="text-purple-700 text-xs font-medium">
                    + Add option
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-3 mt-4">
            <button onClick={addQuestion} className="text-purple-700 text-sm font-medium">
              + Add Question
            </button>
          </div>

          {quizMessage && <p className="text-sm text-green-700 mt-3">{quizMessage}</p>}

          <div className="flex gap-3 mt-4">
            <button onClick={saveQuiz} className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-5 py-2 rounded-lg">
              Save Quiz
            </button>
            <button onClick={() => setQuizChapterId(null)} className="text-gray-500 text-sm">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminChapters;
