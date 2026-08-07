import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import Loader from "../components/Loader";

const VerifyCertificate = () => {
  const { certificateId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/certificates/verify/${certificateId}`)
      .then((res) => setResult(res.data))
      .catch((err) => setResult(err.response?.data || { valid: false, message: "Verification failed" }))
      .finally(() => setLoading(false));
  }, [certificateId]);

  if (loading) return <Loader label="Verifying certificate..." />;

  return (
    <div className="max-w-lg mx-auto mt-6">
      {result?.valid ? (
        <div className="bg-white border-2 border-green-300 rounded-xl p-8 text-center">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
            &#10003;
          </div>
          <h1 className="text-xl font-bold text-green-700 mb-1">Certificate Verified</h1>
          <p className="text-sm text-gray-500 mb-6">This is a genuine EduHome certificate.</p>

          <div className="text-left bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-2">
            <div>
              <span className="text-xs text-gray-400 block">Student Name</span>
              <span className="font-semibold text-[#2b1f6b]">{result.studentName}</span>
            </div>
            <div>
              <span className="text-xs text-gray-400 block">Subject</span>
              <span className="font-semibold text-[#2b1f6b]">{result.subjectName}</span>
            </div>
            <div>
              <span className="text-xs text-gray-400 block">Course</span>
              <span className="font-semibold text-[#2b1f6b]">{result.className}</span>
            </div>
            <div>
              <span className="text-xs text-gray-400 block">Issued On</span>
              <span className="font-semibold text-[#2b1f6b]">
                {new Date(result.issuedAt).toLocaleDateString()}
              </span>
            </div>
            <div>
              <span className="text-xs text-gray-400 block">Certificate ID</span>
              <span className="font-mono text-xs text-gray-600">{result.certificateId}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border-2 border-red-300 rounded-xl p-8 text-center">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
            &#10007;
          </div>
          <h1 className="text-xl font-bold text-red-700 mb-1">Certificate Not Found</h1>
          <p className="text-sm text-gray-500">
            {result?.message || "This certificate ID could not be verified."}
          </p>
        </div>
      )}

      <div className="text-center mt-6">
        <Link to="/" className="text-purple-700 font-semibold text-sm">
          &larr; Go to EduHome
        </Link>
      </div>
    </div>
  );
};

export default VerifyCertificate;
