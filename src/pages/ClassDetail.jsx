import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";
import { courseTypeLabel } from "../utils/courseTypes";

const ClassDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [cls, setCls] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [alreadyEnrolled, setAlreadyEnrolled] = useState(false);
  const [message, setMessage] = useState("");

  const [couponCode, setCouponCode] = useState("");
  const [couponResult, setCouponResult] = useState(null); // { discountAmount, finalAmount }
  const [couponError, setCouponError] = useState("");
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const loadClass = () => {
    setLoading(true);
    api
      .get(`/classes/${id}`)
      .then((res) => setCls(res.data))
      .catch(() => setError("Could not load this course."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadClass();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (user && user.role === "student") {
      api
        .get("/enrollments/me")
        .then((res) => {
          const found = res.data.some((e) => e.classId?._id === id);
          setAlreadyEnrolled(found);
        })
        .catch(() => {});
    }
  }, [user, id]);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim() || !cls) return;
    setCheckingCoupon(true);
    setCouponError("");
    setCouponResult(null);
    try {
      const res = await api.post("/coupons/validate", {
        code: couponCode.trim(),
        classId: id,
        baseAmount: cls.price,
      });
      setCouponResult(res.data);
    } catch (err) {
      setCouponError(err.response?.data?.message || "Invalid coupon");
    } finally {
      setCheckingCoupon(false);
    }
  };

  const handleFreeEnroll = async () => {
    setProcessing(true);
    setMessage("");
    try {
      await api.post("/enrollments", { classId: id });
      setAlreadyEnrolled(true);
      setMessage("Enrolled successfully! You now have full access to this course.");
    } catch (err) {
      setMessage(err.response?.data?.message || "Enrollment failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  const handlePaidEnroll = async () => {
    setProcessing(true);
    setMessage("");
    try {
      const { data: order } = await api.post("/payments/create-order", {
        classId: id,
        couponCode: couponResult ? couponCode.trim() : undefined,
      });

      if (typeof window.Razorpay === "undefined") {
        setMessage("Payment widget failed to load. Check your internet connection and try again.");
        setProcessing(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: Math.round(order.amount * 100),
        currency: order.currency,
        name: "EduHome",
        description: order.className,
        order_id: order.razorpayOrderId,
        prefill: { name: user.name, email: user.email },
        theme: { color: "#7b3fa0" },
        handler: async (response) => {
          try {
            await api.post("/payments/verify", response);
            setAlreadyEnrolled(true);
            setMessage("Payment successful! You now have full access to this course.");
          } catch (err) {
            setMessage(err.response?.data?.message || "Payment verification failed.");
          } finally {
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: () => setProcessing(false),
        },
      });

      rzp.on("payment.failed", () => {
        setMessage("Payment failed or was cancelled.");
        setProcessing(false);
      });

      rzp.open();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not start checkout. Please try again.");
      setProcessing(false);
    }
  };

  const handleEnrollClick = () => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (user.role !== "student") return;
    if (cls.price === 0) {
      handleFreeEnroll();
    } else {
      handlePaidEnroll();
    }
  };

  if (loading) return <Loader label="Loading class details..." />;
  if (error) return <p className="text-red-600">{error}</p>;
  if (!cls) return null;

  const finalPrice = couponResult ? couponResult.finalAmount : cls.price;

  return (
    <div>
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
        <span className="inline-block text-xs bg-orange-50 text-orange-700 font-semibold px-2 py-0.5 rounded-full mb-2">
          {courseTypeLabel(cls.courseType)}
        </span>
        <h1 className="text-2xl font-bold text-[#2b1f6b]">{cls.name}</h1>
        {cls.organizationId?.name && (
          <Link
            to={`/schools/${cls.organizationId.slug}`}
            className="inline-block text-sm text-purple-700 font-medium mb-1 hover:underline"
          >
            Sold by {cls.organizationId.name}
          </Link>
        )}
        <p className="text-gray-500 mt-1 mb-4">{cls.description}</p>

        <div className="flex items-center gap-3">
          {cls.price === 0 ? (
            <span className="text-green-600 text-xl font-bold">Free</span>
          ) : (
            <>
              <span
                className={`text-xl font-bold ${couponResult ? "line-through text-gray-400" : "text-orange-600"}`}
              >
                Rs. {cls.price}
              </span>
              {couponResult && (
                <span className="text-xl font-bold text-green-600">Rs. {finalPrice}</span>
              )}
            </>
          )}
          <span className="text-xs text-gray-400">Full course access</span>
        </div>

        {cls.price > 0 && !alreadyEnrolled && (
          <div className="mt-4 flex items-center gap-2 max-w-sm">
            <input
              type="text"
              placeholder="Have a coupon code?"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm uppercase"
              value={couponCode}
              onChange={(e) => {
                setCouponCode(e.target.value);
                setCouponResult(null);
                setCouponError("");
              }}
            />
            <button
              onClick={handleApplyCoupon}
              disabled={checkingCoupon || !couponCode.trim()}
              className="bg-gray-100 hover:bg-gray-200 text-sm font-semibold px-4 py-2 rounded-lg disabled:opacity-60"
            >
              {checkingCoupon ? "Checking..." : "Apply"}
            </button>
          </div>
        )}
        {couponError && <p className="text-xs text-red-600 mt-1">{couponError}</p>}
        {couponResult && (
          <p className="text-xs text-green-600 mt-1">
            Coupon applied! You save Rs. {couponResult.discountAmount}.
          </p>
        )}

        {message && (
          <p className="mt-4 text-sm bg-green-50 border border-green-200 text-green-700 rounded p-2">
            {message}
          </p>
        )}

        <div className="mt-5">
          {alreadyEnrolled ? (
            <Link
              to="/dashboard"
              className="inline-block bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2.5 rounded-lg"
            >
              Go to My Dashboard
            </Link>
          ) : (
            <button
              onClick={handleEnrollClick}
              disabled={processing || (user && user.role === "admin")}
              className="bg-[#7b3fa0] hover:bg-[#652f85] text-white font-semibold px-5 py-2.5 rounded-lg disabled:opacity-60"
            >
              {processing
                ? "Processing..."
                : cls.price === 0
                ? "Enroll for Free"
                : `Enroll Now - Pay Rs. ${finalPrice}`}
            </button>
          )}
        </div>
        {cls.price > 0 && (
          <p className="text-xs text-gray-400 mt-2">
            Secure checkout powered by Razorpay. Test mode: use card 4111 1111 1111 1111, any future
            expiry, any CVV.
          </p>
        )}
      </div>

      <h2 className="text-lg font-bold text-[#2b1f6b] mb-3">Subjects &amp; Chapters</h2>
      <div className="space-y-4">
        {cls.subjects?.length === 0 && (
          <p className="text-gray-500">No subjects added yet for this course.</p>
        )}
        {cls.subjects?.map((subject) => (
          <div key={subject._id} className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="font-semibold text-[#2b1f6b] mb-2">
              {subject.name}{" "}
              {subject.teacherName && (
                <span className="text-xs text-gray-400 font-normal">by {subject.teacherName}</span>
              )}
            </h3>
            <ul className="space-y-1">
              {subject.chapters?.map((ch) => (
                <li key={ch._id} className="flex items-center justify-between text-sm py-1 border-b last:border-0">
                  <span className="text-gray-700">{ch.title}</span>
                  {ch.isFreePreview ? (
                    <span className="text-green-600 text-xs font-semibold">Free Preview</span>
                  ) : (
                    <span className="text-gray-400 text-xs">Locked</span>
                  )}
                </li>
              ))}
              {subject.chapters?.length === 0 && (
                <li className="text-sm text-gray-400">No chapters added yet.</li>
              )}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ClassDetail;
