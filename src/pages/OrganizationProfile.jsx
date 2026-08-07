import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import Loader from "../components/Loader";
import { courseTypeLabel } from "../utils/courseTypes";

const OrganizationProfile = () => {
  const { slug } = useParams();
  const [org, setOrg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/organizations/${slug}`)
      .then((res) => setOrg(res.data))
      .catch((err) => setError(err.response?.data?.message || "School not found."))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Loader label="Loading school..." />;
  if (error) return <p className="text-red-600 text-center mt-10">{error}</p>;
  if (!org) return null;

  return (
    <div>
      <div className="bg-gradient-to-r from-[#4c2a8f] to-[#7b3fa0] text-white rounded-2xl px-8 py-10 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-2xl font-bold">
            {org.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{org.name}</h1>
            {org.status !== "approved" && (
              <span className="text-xs bg-orange-500 px-2 py-0.5 rounded-full font-semibold uppercase">
                Preview &ndash; {org.status}
              </span>
            )}
          </div>
        </div>
        <p className="text-purple-100 mt-3 max-w-2xl">{org.description}</p>
      </div>

      <h2 className="text-lg font-bold text-[#2b1f6b] mb-4">Courses offered</h2>

      {org.classes?.length === 0 && (
        <p className="text-gray-500">This school hasn't published any courses yet.</p>
      )}

      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
        {org.classes?.map((c) => (
          <Link
            key={c._id}
            to={`/classes/${c._id}`}
            className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-lg hover:border-purple-300 transition block"
          >
            <span className="inline-block text-xs bg-orange-50 text-orange-700 font-semibold px-2 py-0.5 rounded-full mb-2">
              {courseTypeLabel(c.courseType)}
            </span>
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

export default OrganizationProfile;
