import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../../api/axios";
import Loader from "../../components/Loader";

const statusColors = {
  pending: "bg-orange-100 text-orange-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  suspended: "bg-gray-200 text-gray-700",
};

const SuperAdminOrganizations = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = searchParams.get("status") || "";

  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actioningId, setActioningId] = useState(null);
  const [reasonPromptId, setReasonPromptId] = useState(null); // which org is being rejected/suspended
  const [reasonText, setReasonText] = useState("");

  const load = () => {
    setLoading(true);
    const query = statusFilter ? `?status=${statusFilter}` : "";
    api
      .get(`/organizations/admin/all${query}`)
      .then((res) => setOrganizations(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(load, [statusFilter]);

  const handleApprove = async (id) => {
    setActioningId(id);
    try {
      await api.put(`/organizations/${id}/approve`);
      load();
    } finally {
      setActioningId(null);
    }
  };

  const handleReinstate = async (id) => {
    setActioningId(id);
    try {
      await api.put(`/organizations/${id}/reinstate`);
      load();
    } finally {
      setActioningId(null);
    }
  };

  const submitReasonAction = async (action) => {
    setActioningId(reasonPromptId);
    try {
      await api.put(`/organizations/${reasonPromptId}/${action}`, { reason: reasonText });
      setReasonPromptId(null);
      setReasonText("");
      load();
    } finally {
      setActioningId(null);
    }
  };

  if (loading) return <Loader label="Loading organizations..." />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#2b1f6b] mb-4">Organizations</h1>

      <div className="flex gap-2 mb-5">
        {["", "pending", "approved", "rejected", "suspended"].map((s) => (
          <button
            key={s || "all"}
            onClick={() => setSearchParams(s ? { status: s } : {})}
            className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${
              statusFilter === s
                ? "bg-[#4c2a8f] text-white border-[#4c2a8f]"
                : "bg-white text-gray-600 border-gray-300"
            }`}
          >
            {s ? s.charAt(0).toUpperCase() + s.slice(1) : "All"}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {organizations.map((org) => (
          <div key={org._id} className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-[#2b1f6b]">{org.name}</h3>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusColors[org.status]}`}>
                    {org.status}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mb-1">{org.description}</p>
                <p className="text-xs text-gray-400">
                  Owner: {org.ownerId?.name} ({org.ownerId?.email})
                </p>
                {org.rejectionReason && (
                  <p className="text-xs text-red-600 mt-1">Reason: {org.rejectionReason}</p>
                )}
              </div>

              <div className="flex flex-col gap-2 items-end">
                {org.status === "pending" && (
                  <>
                    <button
                      onClick={() => handleApprove(org._id)}
                      disabled={actioningId === org._id}
                      className="bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white text-xs font-semibold px-3 py-1.5 rounded-lg"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => setReasonPromptId(org._id)}
                      className="text-red-600 text-xs font-semibold"
                    >
                      Reject
                    </button>
                  </>
                )}
                {org.status === "approved" && (
                  <button
                    onClick={() => setReasonPromptId(org._id)}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold px-3 py-1.5 rounded-lg"
                  >
                    Suspend
                  </button>
                )}
                {(org.status === "suspended" || org.status === "rejected") && (
                  <button
                    onClick={() => handleReinstate(org._id)}
                    disabled={actioningId === org._id}
                    className="bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white text-xs font-semibold px-3 py-1.5 rounded-lg"
                  >
                    Reinstate
                  </button>
                )}
              </div>
            </div>

            {reasonPromptId === org._id && (
              <div className="mt-3 border-t pt-3">
                <textarea
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  rows={2}
                  placeholder="Reason (shown to the organization)"
                  value={reasonText}
                  onChange={(e) => setReasonText(e.target.value)}
                />
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => submitReasonAction(org.status === "pending" ? "reject" : "suspend")}
                    disabled={actioningId === org._id}
                    className="bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-semibold px-3 py-1.5 rounded-lg"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => {
                      setReasonPromptId(null);
                      setReasonText("");
                    }}
                    className="text-xs text-gray-500"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        {organizations.length === 0 && (
          <p className="text-gray-400 text-center py-10">No organizations match this filter.</p>
        )}
      </div>
    </div>
  );
};

export default SuperAdminOrganizations;
