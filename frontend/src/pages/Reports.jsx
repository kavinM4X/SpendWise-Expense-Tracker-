import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BottomNav from '../components/BottomNav';
import Toast from '../components/Toast';
import { CATEGORY_MAP } from './Home';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';

// Consistent category → color mapping
const CATEGORY_COLORS = {
  Food: '#f97316',
  Fuel: '#276152',
  Travel: '#34d399',
  Shopping: '#B1B7AB',
  Bills: '#f43f5e',
  Others: '#6E7A72',
};

const Reports = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const reportRef = useRef(null);

  const getCurrentMonthString = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  };

  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthString());

  // Data states
  const [summaryData, setSummaryData] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [dailyData, setDailyData] = useState([]);

  // Loading states
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loadingTrend, setLoadingTrend] = useState(true);
  const [loadingDaily, setLoadingDaily] = useState(true);

  // Error states
  const [errorSummary, setErrorSummary] = useState('');
  const [errorTrend, setErrorTrend] = useState('');
  const [errorDaily, setErrorDaily] = useState('');

  // Toast
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  // PDF export state
  const [exporting, setExporting] = useState(false);

  const formatCurrency = (amt) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amt);

  // Fetch summary data
  const fetchSummary = useCallback(async () => {
    setLoadingSummary(true);
    setErrorSummary('');
    try {
      const res = await fetch(`/api/expenses/summary?month=${selectedMonth}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setSummaryData(data);
      } else {
        throw new Error(data.message || 'Failed to fetch summary');
      }
    } catch (err) {
      setErrorSummary(err.message);
    } finally {
      setLoadingSummary(false);
    }
  }, [selectedMonth, token]);

  // Fetch trend data
  const fetchTrend = useCallback(async () => {
    setLoadingTrend(true);
    setErrorTrend('');
    try {
      const res = await fetch('/api/expenses/trend?months=6', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setTrendData(data);
      } else {
        throw new Error(data.message || 'Failed to fetch trend');
      }
    } catch (err) {
      setErrorTrend(err.message);
    } finally {
      setLoadingTrend(false);
    }
  }, [token]);

  // Fetch daily data
  const fetchDaily = useCallback(async () => {
    setLoadingDaily(true);
    setErrorDaily('');
    try {
      const res = await fetch(`/api/expenses/daily?month=${selectedMonth}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setDailyData(data);
      } else {
        throw new Error(data.message || 'Failed to fetch daily data');
      }
    } catch (err) {
      setErrorDaily(err.message);
    } finally {
      setLoadingDaily(false);
    }
  }, [selectedMonth, token]);

  useEffect(() => {
    if (token) {
      fetchSummary();
      fetchDaily();
    }
  }, [token, fetchSummary, fetchDaily]);

  useEffect(() => {
    if (token) {
      fetchTrend();
    }
  }, [token, fetchTrend]);

  // PDF Export
  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    setExporting(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');

      const canvas = await html2canvas(reportRef.current, {
        backgroundColor: '#0A1F1C',
        scale: 2,
        useCORS: true,
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const imgWidth = 190;
      const pageHeight = 277;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      const pdf = new jsPDF('p', 'mm', 'a4');
      let heightLeft = imgHeight;
      let position = 10;

      pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight + 10;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const [year, month] = selectedMonth.split('-');
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      pdf.save(`SpendWise_Report_${monthNames[parseInt(month) - 1]}_${year}.pdf`);
      setToastMessage('PDF report exported successfully! 📄');
      setToastType('success');
    } catch (err) {
      console.error('PDF export error:', err);
      setToastMessage('Failed to generate PDF report');
      setToastType('error');
    } finally {
      setExporting(false);
    }
  };

  // Custom Donut tooltip
  const DonutTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#0D3A35] border border-[rgba(177,183,171,0.25)] rounded-xl px-3 py-2 shadow-lg">
          <p className="text-[11px] font-syne font-bold text-[#FBF6F0]">
            {data.emoji} {data.category}
          </p>
          <p className="text-[10px] text-[#B1B7AB]">
            {formatCurrency(data.amount)} — {data.percent}%
          </p>
        </div>
      );
    }
    return null;
  };

  // Custom Bar tooltip
  const BarTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0D3A35] border border-[rgba(177,183,171,0.25)] rounded-xl px-3 py-2 shadow-lg">
          <p className="text-[11px] font-syne font-bold text-[#FBF6F0]">{label}</p>
          <p className="text-[10px] text-[#34d399]">{formatCurrency(payload[0].value)}</p>
        </div>
      );
    }
    return null;
  };

  // Custom Area tooltip
  const DailyTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#0D3A35] border border-[rgba(177,183,171,0.25)] rounded-xl px-3 py-2 shadow-lg">
          <p className="text-[11px] font-syne font-bold text-[#FBF6F0]">Day {data.day}</p>
          <p className="text-[10px] text-[#34d399]">{formatCurrency(data.total)}</p>
          <p className="text-[9px] text-[#6E7A72]">{data.count} txn{data.count !== 1 ? 's' : ''}</p>
        </div>
      );
    }
    return null;
  };

  // Skeleton loader component
  const SkeletonCard = ({ height = 'h-48' }) => (
    <div className={`bg-spendwiseCard rounded-[18px] border border-borderColor/60 p-5 ${height} animate-pulse`}>
      <div className="h-3 bg-spendwiseCard2/50 rounded w-1/3 mb-4"></div>
      <div className="h-20 bg-spendwiseCard2/30 rounded-xl"></div>
    </div>
  );

  // Error card with retry
  const ErrorCard = ({ message, onRetry }) => (
    <div className="bg-spendwiseCard rounded-[18px] border border-redAccent/20 p-5 text-center">
      <i className="fa-solid fa-triangle-exclamation text-redAccent text-xl mb-2"></i>
      <p className="text-xs text-[#B1B7AB] mb-3">{message}</p>
      <button
        onClick={onRetry}
        className="px-4 py-1.5 text-[11px] rounded-lg border border-[#276152]/40 bg-[#276152]/10 text-[#B1B7AB] hover:bg-[#276152]/25 font-syne font-bold uppercase tracking-wider"
      >
        <i className="fa-solid fa-rotate-right mr-1.5"></i>
        Retry
      </button>
    </div>
  );

  // Derive chart data from summary
  const byCategory = summaryData?.byCategory || [];
  const total = summaryData?.total || 0;
  const transactionCount = summaryData?.transactionCount || 0;

  const donutData = byCategory.map((c) => ({
    ...c,
    emoji: CATEGORY_MAP[c.category]?.emoji || '📦',
    fill: CATEGORY_COLORS[c.category] || '#6E7A72',
  }));

  // Format month label
  const getMonthLabel = () => {
    const [y, m] = selectedMonth.split('-');
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return `${monthNames[parseInt(m) - 1]} ${y}`;
  };

  // Custom center label for donut chart
  const renderCenterLabel = () => (
    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
      <span className="text-[9px] text-[#6E7A72] uppercase font-bold tracking-widest font-syne">Total</span>
      <span className="text-lg font-syne font-extrabold text-[#FBF6F0]">{formatCurrency(total)}</span>
      <span className="text-[9px] text-[#B1B7AB] font-semibold">{transactionCount} txns</span>
    </div>
  );

  const isDataEmpty = total === 0 && !loadingSummary;

  return (
    <div className="mobile-container-wrapper">
      <div className="mobile-card-frame">
        {toastMessage && (
          <Toast
            message={toastMessage}
            type={toastType}
            onClose={() => setToastMessage('')}
          />
        )}

        {/* Content */}
        <div className="flex-grow px-5 py-6 overflow-y-auto pb-10">
          {/* Header */}
          <div className="flex items-center gap-3 mb-5">
            <button
              onClick={() => navigate('/')}
              className="w-9 h-9 rounded-xl spendwise-glass flex items-center justify-center text-[#B1B7AB] hover:text-[#FBF6F0] transition-colors"
            >
              <i className="fa-solid fa-chevron-left text-sm"></i>
            </button>
            <h2 className="text-xl font-syne font-extrabold text-textPrimary flex-1">
              Reports & Analytics
            </h2>
            <button
              onClick={handleExportPDF}
              disabled={exporting || isDataEmpty}
              className="px-3 py-1.5 rounded-lg border border-[#276152]/40 bg-[#276152]/10 text-[#B1B7AB] hover:bg-[#276152]/25 text-[10px] font-syne font-bold uppercase tracking-wider flex items-center gap-1.5 disabled:opacity-40 transition-all"
            >
              {exporting ? (
                <i className="fa-solid fa-circle-notch animate-spin text-xs"></i>
              ) : (
                <i className="fa-solid fa-file-pdf text-xs"></i>
              )}
              PDF
            </button>
          </div>

          {/* Month Selector */}
          <div className="bg-spendwiseCard p-3.5 rounded-[18px] border border-borderColor/60 flex justify-between items-center mb-6">
            <div>
              <span className="text-[10px] font-semibold text-[#6E7A72] uppercase tracking-widest font-syne block">
                Report Period
              </span>
              <span className="text-sm font-syne font-bold text-[#FBF6F0]">
                {getMonthLabel()}
              </span>
            </div>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-spendwiseBg border border-borderColor rounded-xl px-3 py-2 text-xs text-[#FBF6F0] focus:outline-none focus:ring-1 focus:ring-[#B1B7AB] font-syne font-bold"
            />
          </div>

          {/* Report content container - captured for PDF */}
          <div ref={reportRef} className="space-y-5">

            {/* === SECTION 1: Summary Stats Row === */}
            {loadingSummary ? (
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-spendwiseCard rounded-[18px] border border-borderColor/60 p-4 animate-pulse">
                  <div className="h-2.5 bg-spendwiseCard2/50 rounded w-2/3 mb-3"></div>
                  <div className="h-5 bg-spendwiseCard2/30 rounded w-1/2"></div>
                </div>
                <div className="bg-spendwiseCard rounded-[18px] border border-borderColor/60 p-4 animate-pulse">
                  <div className="h-2.5 bg-spendwiseCard2/50 rounded w-2/3 mb-3"></div>
                  <div className="h-5 bg-spendwiseCard2/30 rounded w-1/2"></div>
                </div>
              </div>
            ) : errorSummary ? (
              <ErrorCard message={errorSummary} onRetry={fetchSummary} />
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-spendwiseCard p-4 rounded-[18px] border border-borderColor/60">
                  <div className="text-[10px] text-[#6E7A72] uppercase font-bold tracking-wider font-syne mb-1">
                    Total Spent
                  </div>
                  <div className="text-lg font-syne font-extrabold text-[#FBF6F0]">
                    {formatCurrency(total)}
                  </div>
                </div>
                <div className="bg-spendwiseCard p-4 rounded-[18px] border border-borderColor/60">
                  <div className="text-[10px] text-[#6E7A72] uppercase font-bold tracking-wider font-syne mb-1">
                    Transactions
                  </div>
                  <div className="text-lg font-syne font-extrabold text-[#FBF6F0]">
                    {transactionCount}
                    <span className="text-xs text-[#6E7A72] ml-1">items</span>
                  </div>
                </div>
              </div>
            )}

            {/* === SECTION 2: Donut Chart — Category Breakdown === */}
            {loadingSummary ? (
              <SkeletonCard height="h-72" />
            ) : errorSummary ? null : isDataEmpty ? (
              <div className="bg-spendwiseCard border border-borderColor/60 rounded-[18px] py-14 px-4 text-center">
                <div className="text-4xl mb-3">📊</div>
                <h4 className="text-sm font-syne font-bold text-[#B1B7AB] mb-1">No Data For This Month</h4>
                <p className="text-xs text-[#6E7A72]">
                  Record expenses to see category breakdown charts here.
                </p>
              </div>
            ) : (
              <div className="bg-spendwiseCard p-5 rounded-[18px] border border-borderColor/60 shadow-glow">
                <h3 className="text-xs font-syne font-bold text-[#FBF6F0] uppercase tracking-wider mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-chart-pie text-[#B1B7AB] text-xs"></i>
                  Category Breakdown
                </h3>

                {/* Donut Chart */}
                <div className="relative flex justify-center mb-5">
                  <div className="relative w-52 h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={donutData}
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={80}
                          paddingAngle={3}
                          dataKey="amount"
                          stroke="none"
                          animationBegin={0}
                          animationDuration={800}
                        >
                          {donutData.map((entry) => (
                            <Cell key={entry.category} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip content={<DonutTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                    {renderCenterLabel()}
                  </div>
                </div>

                {/* Legend list */}
                <div className="space-y-2">
                  {donutData.map((cat) => (
                    <div
                      key={cat.category}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-spendwiseBg/50 border border-borderColor/30 hover:border-[#276152]/40 transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: cat.fill }}
                        ></div>
                        <span className="text-base">{cat.emoji}</span>
                        <span className="text-xs font-semibold text-[#FBF6F0]">{cat.category}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-syne font-bold text-[#FBF6F0] block">
                          {formatCurrency(cat.amount)}
                        </span>
                        <span className="text-[10px] text-[#B1B7AB] font-semibold">
                          {cat.percent}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* === SECTION 3: Category Horizontal Progress Bars === */}
            {!loadingSummary && !errorSummary && !isDataEmpty && (
              <div className="bg-spendwiseCard p-5 rounded-[18px] border border-borderColor/60">
                <h3 className="text-xs font-syne font-bold text-[#FBF6F0] uppercase tracking-wider mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-bars-progress text-[#B1B7AB] text-xs"></i>
                  Spending Distribution
                </h3>

                <div className="space-y-3.5">
                  {donutData.map((cat) => (
                    <div key={cat.category}>
                      <div className="flex justify-between items-center mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{cat.emoji}</span>
                          <span className="text-[11px] font-semibold text-[#FBF6F0]">{cat.category}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-syne font-bold text-[#B1B7AB]">
                            {cat.percent}%
                          </span>
                          <span className="text-[10px] text-[#6E7A72]">
                            {formatCurrency(cat.amount)}
                          </span>
                        </div>
                      </div>
                      <div className="w-full h-2 bg-spendwiseBg rounded-full overflow-hidden border border-borderColor/30">
                        <div
                          className="h-full rounded-full transition-all duration-700 ease-out"
                          style={{
                            width: `${cat.percent}%`,
                            backgroundColor: cat.fill,
                            boxShadow: `0 0 6px ${cat.fill}55`,
                          }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* === SECTION 4: Monthly Trend Bar Chart (Last 6 Months) === */}
            {loadingTrend ? (
              <SkeletonCard height="h-56" />
            ) : errorTrend ? (
              <ErrorCard message={errorTrend} onRetry={fetchTrend} />
            ) : (
              <div className="bg-spendwiseCard p-5 rounded-[18px] border border-borderColor/60">
                <h3 className="text-xs font-syne font-bold text-[#FBF6F0] uppercase tracking-wider mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-chart-column text-[#B1B7AB] text-xs"></i>
                  6-Month Spending Trend
                </h3>

                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={trendData} barCategoryGap="20%">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(177,183,171,0.1)" vertical={false} />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: '#B1B7AB', fontSize: 10, fontFamily: 'Syne' }}
                      axisLine={{ stroke: 'rgba(177,183,171,0.15)' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#6E7A72', fontSize: 9, fontFamily: 'DM Sans' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
                      width={40}
                    />
                    <Tooltip content={<BarTooltip />} cursor={{ fill: 'rgba(177,183,171,0.06)' }} />
                    <Bar
                      dataKey="total"
                      radius={[6, 6, 0, 0]}
                      animationDuration={800}
                    >
                      {trendData.map((entry, index) => (
                        <Cell
                          key={index}
                          fill={entry.isCurrent ? '#34d399' : '#276152'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>

                <p className="text-[9px] text-[#6E7A72] text-center mt-2">
                  💡 Current month highlighted in green
                </p>
              </div>
            )}

            {/* === SECTION 5: Daily Spending Area Chart === */}
            {loadingDaily ? (
              <SkeletonCard height="h-52" />
            ) : errorDaily ? (
              <ErrorCard message={errorDaily} onRetry={fetchDaily} />
            ) : !isDataEmpty ? (
              <div className="bg-spendwiseCard p-5 rounded-[18px] border border-borderColor/60">
                <h3 className="text-xs font-syne font-bold text-[#FBF6F0] uppercase tracking-wider mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-chart-area text-[#B1B7AB] text-xs"></i>
                  Daily Spending — {getMonthLabel()}
                </h3>

                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={dailyData}>
                    <defs>
                      <linearGradient id="dailyGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#276152" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#276152" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(177,183,171,0.08)" vertical={false} />
                    <XAxis
                      dataKey="day"
                      tick={{ fill: '#6E7A72', fontSize: 8, fontFamily: 'DM Sans' }}
                      axisLine={{ stroke: 'rgba(177,183,171,0.15)' }}
                      tickLine={false}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      tick={{ fill: '#6E7A72', fontSize: 8, fontFamily: 'DM Sans' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
                      width={35}
                    />
                    <Tooltip content={<DailyTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="total"
                      stroke="#34d399"
                      strokeWidth={2}
                      fill="url(#dailyGradient)"
                      animationDuration={800}
                      dot={false}
                      activeDot={{ r: 4, stroke: '#34d399', strokeWidth: 2, fill: '#0D3A35' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : null}

          </div>
          {/* End reportRef */}

        </div>

        {/* Bottom Nav */}
        <BottomNav />
      </div>
    </div>
  );
};

export default Reports;
