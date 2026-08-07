import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Loader from "../components/Loader";

const Organizations = () => {
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/organizations")
      .then((res) => setOrganizations(res.data))
      .catch(() => setError("Could not load schools."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading schools..." />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#2b1f6b] mb-2">Browse Schools &amp; Coaching Institutes</h1>
      <p className="text-gray-500 mb-6">
        Every course on EduHome &ndash; school classes, exam prep, certifications &ndash; is created
        and sold by an independent school or coaching institute. Explore who's teaching what.
      </p>

      {error && <p className="text-red-600">{error}</p>}

      {!loading && organizations.length === 0 && (
        <p className="text-gray-500">No schools have been approved yet.</p>
      )}

      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
        {organizations.map((org) => (
          <Link
            key={org._id}
            to={`/schools/${org.slug}`}
            className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-lg hover:border-purple-300 transition block"
          >
            <div className="w-12 h-12 rounded-full bg-[#eee6fb] text-[#4c2a8f] font-bold flex items-center justify-center text-lg mb-3">
              {org.name.charAt(0).toUpperCase()}
            </div>
            <h3 className="text-lg font-semibold text-[#2b1f6b] mb-1">{org.name}</h3>
            <p className="text-sm text-gray-500 mb-3 line-clamp-2">
              {org.description || "No description provided."}
            </p>
            <span className="text-xs text-purple-700 font-medium">
              {org.classCount} {org.classCount === 1 ? "course" : "courses"} available &rarr;
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Organizations;
