import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Loader from "../components/Loader";
import { COURSE_TYPES, courseTypeLabel } from "../utils/courseTypes";

const Home = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeType, setActiveType] = useState("");

  useEffect(() => {
    setLoading(true);
    const query = activeType ? `?courseType=${activeType}` : "";
    api
      .get(`/classes${query}`)
      .then((res) => setClasses(res.data))
      .catch(() => setError("Could not load courses. Is the backend running?"))
      .finally(() => setLoading(false));
  }, [activeType]);

  return (
    <div>
      <section className="bg-gradient-to-r from-[#4c2a8f] to-[#7b3fa0] text-white rounded-2xl px-8 py-12 mb-10 text-center">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">Learn from Home. Anytime.</h1>
        <p className="text-purple-100 max-w-xl mx-auto mb-5">
          School classes, competitive exam prep, certifications, and skill courses &mdash; from
          schools and coaching institutes across the country, all in one marketplace.
        </p>
        <Link
          to="/schools"
          className="inline-block bg-white text-[#4c2a8f] font-semibold px-5 py-2 rounded-full text-sm hover:bg-purple-50"
        >
          Browse Schools &amp; Coaching Institutes
        </Link>
      </section>

      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <h2 className="text-xl font-bold text-[#2b1f6b]">All Courses</h2>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setActiveType("")}
            className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${
              activeType === ""
                ? "bg-[#4c2a8f] text-white border-[#4c2a8f]"
                : "bg-white text-gray-600 border-gray-300"
            }`}
          >
            All
          </button>
          {COURSE_TYPES.map((t) => (
            <button
              key={t.value}
              onClick={() => setActiveType(t.value)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${
                activeType === t.value
                  ? "bg-[#4c2a8f] text-white border-[#4c2a8f]"
                  : "bg-white text-gray-600 border-gray-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading && <Loader label="Loading courses..." />}
      {error && <p className="text-red-600 bg-red-50 border border-red-200 rounded p-3">{error}</p>}

      {!loading && !error && classes.length === 0 && (
        <p className="text-gray-500">
          No courses published{activeType ? " in this category" : ""} yet.{" "}
          <Link to="/list-your-school" className="text-purple-700 font-medium">
            List your school
          </Link>{" "}
          to be the first.
        </p>
      )}

      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
        {classes.map((c) => (
          <Link
            key={c._id}
            to={`/classes/${c._id}`}
            className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-lg hover:border-purple-300 transition block"
          >
            <div className="flex items-center gap-2 mb-2">
              {c.organizationId?.name && (
                <span className="inline-block text-xs bg-purple-50 text-purple-700 font-semibold px-2 py-0.5 rounded-full">
                  {c.organizationId.name}
                </span>
              )}
              <span className="inline-block text-xs bg-orange-50 text-orange-700 font-semibold px-2 py-0.5 rounded-full">
                {courseTypeLabel(c.courseType)}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-[#2b1f6b] mb-1">{c.name}</h3>
            <p className="text-sm text-gray-500 mb-3 line-clamp-2">
              {c.description || "No description provided."}
            </p>
            <div className="flex items-center justify-between">
              {c.price === 0 ? (
                <span className="text-green-600 font-bold">Free</span>
              ) : (
                <span className="text-orange-600 font-bold">Rs. {c.price}</span>
              )}
              <span className="text-xs text-purple-700 font-medium">View details &rarr;</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Home;
