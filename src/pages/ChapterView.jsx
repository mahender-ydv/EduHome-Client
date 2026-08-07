import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import Loader from "../components/Loader";
import DoubtChat from "../components/DoubtChat";
import VideoPlayer from "../components/VideoPlayer";

const ChapterView = () => {
  const { id } = useParams();
  const [chapter, setChapter] = useState(null);
  const [initialPosition, setInitialPosition] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [marking, setMarking] = useState(false);
  const [watched, setWatched] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get(`/chapters/${id}`),
      api.get(`/progress/chapter/${id}`).catch(() => ({ data: { watched: false, lastPositionSeconds: 0 } })),
    ])
      .then(([chapterRes, progressRes]) => {
        setChapter(chapterRes.data);
        setInitialPosition(progressRes.data?.lastPositionSeconds || 0);
        setWatched(!!progressRes.data?.watched);
      })
      .catch((err) => setError(err.response?.data?.message || "Could not load this chapter."))
      .finally(() => setLoading(false));
  }, [id]);

  const handleMarkWatched = async () => {
    setMarking(true);
    try {
      await api.post("/progress", { chapterId: id, watched: true });
      setWatched(true);
    } catch (err) {
      console.error(err);
    } finally {
      setMarking(false);
    }
  };

  if (loading) return <Loader label="Loading chapter..." />;

  if (error) {
    return (
      <div className="max-w-lg mx-auto text-center bg-orange-50 border border-orange-200 rounded-xl p-8">
        <h2 className="text-lg font-bold text-orange-700 mb-2">Access Restricted</h2>
        <p className="text-gray-600 mb-4">{error}</p>
        <Link to="/" className="text-purple-700 font-semibold">
          &larr; Browse courses to enroll
        </Link>
      </div>
    );
  }

  if (!chapter) return null;

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-xl font-bold text-[#2b1f6b] mb-4">{chapter.title}</h1>

      <div className="bg-black rounded-xl overflow-hidden aspect-video mb-1">
        <VideoPlayer
          chapterId={id}
          videoUrl={chapter.videoUrl}
          initialPosition={initialPosition}
          onWatched={() => setWatched(true)}
        />
      </div>
      <p className="text-xs text-gray-400 mb-4">
        Your position is saved automatically as you watch &ndash; come back anytime and pick up
        where you left off.
      </p>

      <div className="flex flex-wrap gap-3 mb-6">
        <button
          onClick={handleMarkWatched}
          disabled={marking || watched}
          className="bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white text-sm font-semibold px-4 py-2 rounded-lg"
        >
          {watched ? "✓ Completed" : marking ? "Saving..." : "Mark Chapter as Completed"}
        </button>

        {chapter.notesUrl && (
          <a
            href={chapter.notesUrl}
            target="_blank"
            rel="noreferrer"
            className="bg-white border border-gray-300 hover:border-purple-400 text-sm font-semibold px-4 py-2 rounded-lg text-gray-700"
          >
            Download Notes (PDF)
          </a>
        )}

        <Link
          to={`/chapters/${id}/quiz`}
          className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-4 py-2 rounded-lg"
        >
          Take Chapter Quiz
        </Link>
      </div>

      <DoubtChat chapterId={id} />
    </div>
  );
};

export default ChapterView;
