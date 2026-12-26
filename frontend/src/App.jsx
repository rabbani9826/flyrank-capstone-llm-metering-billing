
import { useState } from "react";
import {
  Activity,
  BarChart3,
  CreditCard,
  Gauge,
  RefreshCw,
  ShieldCheck,
  Zap,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Server,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";

import Chatbot from "./components/Chatbot";
import "./App.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://flyrank-capstone-billing-api.onrender.com";

function App() {
  const [apiKey, setApiKey] = useState("");
  const [analytics, setAnalytics] = useState(null);
  const [billing, setBilling] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const [activeSection, setActiveSection] = useState("overview");

  function navigateTo(section) {
    setActiveSection(section);

    const targets = {
      overview: "overview-section",
      analytics: "analytics-section",
      billing: "billing-section",
    };

    document.getElementById(targets[section])?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  async function loadDashboard() {
    if (!apiKey.trim()) {
      setError("Please enter your tenant API key.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const headers = {
        "x-api-key": apiKey.trim(),
      };

      const [analyticsResponse, billingResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/analytics/overview`, { headers }),
        fetch(`${API_BASE_URL}/api/billing/summary`, { headers }),
      ]);

      const analyticsData = await analyticsResponse.json();
      const billingData = await billingResponse.json();

      if (!analyticsResponse.ok || !analyticsData.success) {
        throw new Error(
          analyticsData.message || "Unable to load analytics."
        );
      }

      if (!billingResponse.ok || !billingData.success) {
        throw new Error(
          billingData.message || "Unable to load billing."
        );
      }

      setAnalytics(analyticsData);
      setBilling(billingData.billing);
      setLastUpdated(new Date().toLocaleString());
    } catch (err) {
      setError(
        err.message ||
          "Could not connect to the backend. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const usage = analytics?.usage;
  const subscription = analytics?.subscription;
  const charges = billing?.charges;

  const apiUsagePercent = usage
    ? Math.min(
        100,
        (usage.totalApiCalls / (subscription?.apiLimit || 1)) * 100
      )
    : 0;

  const tokenUsagePercent = usage
    ? Math.min(
        100,
        (usage.totalTokensUsed / (subscription?.tokenLimit || 1)) * 100
      )
    : 0;

  const dailyData =
    analytics?.dailyUsage?.map((item) => ({
      date: new Date(item.date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      }),
      calls: Number(item.apiCalls),
      tokens: Number(item.tokensUsed),
    })) || [];

  const endpointData =
    analytics?.endpointBreakdown?.map((item) => ({
      endpoint: item.endpoint,
      calls: Number(item.totalCalls),
    })) || [];

  return (
    <div className="app-shell">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Gauge size={23} />
          </div>

          <div>
            <h2>MeterFlow</h2>
            <span>Usage &amp; Billing</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <button
          type="button"
          className={`nav-item ${
            activeSection === "overview" ? "active" : ""
          }`}
          onClick={() => navigateTo("overview")}
          style={navButtonStyle}
        >
          <BarChart3 size={18} />
          Overview
        </button>

        <button
          type="button"
          className={`nav-item ${
            activeSection === "analytics" ? "active" : ""
          }`}
          onClick={() => navigateTo("analytics")}
          style={navButtonStyle}
        >
          <Activity size={18} />
          Usage Analytics
        </button>

        <button
          type="button"
          className={`nav-item ${
            activeSection === "billing" ? "active" : ""
          }`}
          onClick={() => navigateTo("billing")}
          style={navButtonStyle}
        >
          <CreditCard size={18} />
          Billing
        </button>

        <div className="sidebar-bottom">
          <div className="secure-note">
            <ShieldCheck size={19} />

            <div>
              <strong>API Protected</strong>
              <span>Tenant authentication</span>
            </div>
          </div>

          <p>FlyRank Backend Capstone</p>
        </div>
      </aside>

      {/* Main dashboard */}
      <main className="main-content" id="overview-section">

        {/* Header */}
        <header className="topbar">
          <div>
            <div className="breadcrumb">Workspace / Overview</div>
            <h1>Usage Dashboard</h1>
            <p>Monitor your API consumption and billing.</p>
          </div>

          <button
            className="refresh-button"
            onClick={loadDashboard}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "spin" : ""}
            />
            Refresh data
          </button>
        </header>

        {/* API key connection */}
        <section className="connection-panel">
          <div className="connection-heading">
            <div className="connection-icon">
              <KeyRound size={19} />
            </div>

            <div>
              <h3>Connect your tenant</h3>
              <p>Enter your API key to load live dashboard data.</p>
            </div>
          </div>

          <div className="key-form">
            <input
              type="password"
              placeholder="Enter your tenant API key"
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") loadDashboard();
              }}
              autoComplete="off"
            />

            <button
              onClick={loadDashboard}
              disabled={loading}
            >
              {loading ? "Connecting..." : "Connect"}
            </button>
          </div>

          <div className="server-status">
            <span className="status-dot" />
            Backend URL: {API_BASE_URL}
          </div>

          {error && (
            <div className="error-message">
              <AlertCircle size={17} />
              {error}
            </div>
          )}
        </section>

        {/* Overview heading */}
        <div className="section-heading">
          <div>
            <h2>Overview</h2>
            <p>Your current subscription and usage statistics.</p>
          </div>

          {lastUpdated && (
            <span className="updated-label">
              Updated {lastUpdated}
            </span>
          )}
        </div>

        {/* Statistics */}
        <section className="stats-grid">
          <StatCard
            icon={<Activity />}
            label="Total API Calls"
            value={usage?.totalApiCalls ?? "--"}
            note="Current billing period"
          />

          <StatCard
            icon={<Zap />}
            label="Tokens Used"
            value={
              usage
                ? Number(usage.totalTokensUsed).toLocaleString("en-IN")
                : "--"
            }
            note="Token consumption"
          />

          <StatCard
            icon={<Gauge />}
            label="Remaining API Calls"
            value={
              usage
                ? Number(usage.remainingApiCalls).toLocaleString("en-IN")
                : "--"
            }
            note="Available quota"
          />

          <StatCard
            icon={<CreditCard />}
            label="Current Bill"
            value={
              charges
                ? `₹${Number(charges.totalAmount).toLocaleString("en-IN")}`
                : "--"
            }
            note={billing?.plan ? `${billing.plan} plan` : "Billing amount"}
          />
        </section>

        {/* Quota and billing */}
        <section className="middle-grid">

          <div className="panel usage-panel">
            <div className="panel-heading">
              <div>
                <h3>Quota Consumption</h3>
                <p>Usage against your plan limits</p>
              </div>

              <span className="plan-badge">
                {subscription?.plan || "No plan"}
              </span>
            </div>

            <QuotaBar
              label="API Calls"
              used={usage?.totalApiCalls}
              limit={subscription?.apiLimit}
              percent={apiUsagePercent}
            />

            <QuotaBar
              label="Tokens"
              used={usage?.totalTokensUsed}
              limit={subscription?.tokenLimit}
              percent={tokenUsagePercent}
            />

            <div className="plan-details">
              <div>
                <span>Billing starts</span>
                <strong>
                  {subscription?.periodStart
                    ? new Date(
                        subscription.periodStart
                      ).toLocaleDateString()
                    : "--"}
                </strong>
              </div>

              <div>
                <span>Billing ends</span>
                <strong>
                  {subscription?.periodEnd
                    ? new Date(
                        subscription.periodEnd
                      ).toLocaleDateString()
                    : "--"}
                </strong>
              </div>
            </div>
          </div>

          <div
            className="panel billing-panel"
            id="billing-section"
          >
            <div className="panel-heading">
              <div>
                <h3>Billing Summary</h3>
                <p>Current billing breakdown</p>
              </div>

              <CreditCard size={20} className="muted-icon" />
            </div>

            <div className="bill-line">
              <span>Plan</span>
              <strong>{billing?.plan || "--"}</strong>
            </div>

            <div className="bill-line">
              <span>Base price</span>
              <strong>
                {charges ? `₹${charges.basePrice}` : "--"}
              </strong>
            </div>

            <div className="bill-line">
              <span>API overage</span>
              <strong>
                {charges ? `₹${charges.apiOverageCharge}` : "--"}
              </strong>
            </div>

            <div className="bill-line">
              <span>Token overage</span>
              <strong>
                {charges ? `₹${charges.tokenOverageCharge}` : "--"}
              </strong>
            </div>

            <div className="total-bill">
              <span>Total amount</span>
              <strong>
                {charges
                  ? `₹${Number(charges.totalAmount).toLocaleString("en-IN")}`
                  : "--"}
              </strong>
            </div>

            <div className="billing-footnote">
              <CheckCircle2 size={15} />
              Simulated billing · INR
            </div>
          </div>
        </section>

        {/* Analytics charts */}
        <section
          className="charts-grid"
          id="analytics-section"
        >

          <div className="panel chart-panel">
            <div className="panel-heading">
              <div>
                <h3>Daily API Usage</h3>
                <p>API calls during the last seven days</p>
              </div>
            </div>

            <div className="chart-area">
              {dailyData.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyData}>
                    <defs>
                      <linearGradient
                        id="usageGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#6366f1"
                          stopOpacity={0.28}
                        />

                        <stop
                          offset="95%"
                          stopColor="#6366f1"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#e9edf4"
                    />

                    <XAxis
                      dataKey="date"
                      tickLine={false}
                    />

                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                    />

                    <Tooltip />

                    <Area
                      type="monotone"
                      dataKey="calls"
                      stroke="#6366f1"
                      strokeWidth={3}
                      fill="url(#usageGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart />
              )}
            </div>
          </div>

          <div className="panel chart-panel">
            <div className="panel-heading">
              <div>
                <h3>Endpoint Breakdown</h3>
                <p>Requests by API endpoint</p>
              </div>
            </div>

            <div className="chart-area">
              {endpointData.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={endpointData} layout="vertical">
                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke="#e9edf4"
                    />

                    <XAxis
                      type="number"
                      allowDecimals={false}
                    />

                    <YAxis
                      type="category"
                      dataKey="endpoint"
                      width={145}
                      tick={{ fontSize: 10 }}
                    />

                    <Tooltip />

                    <Bar
                      dataKey="calls"
                      fill="#818cf8"
                      radius={[0, 6, 6, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChart />
              )}
            </div>
          </div>
        </section>

        {/* Endpoint usage table */}
        <section className="panel history-panel">
          <div className="panel-heading">
            <div>
              <h3>Endpoint Usage Details</h3>
              <p>Breakdown of recorded API activity</p>
            </div>

            <Server size={20} className="muted-icon" />
          </div>

          {analytics?.endpointBreakdown?.length ? (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Endpoint</th>
                    <th>Method</th>
                    <th>API Calls</th>
                    <th>Tokens Used</th>
                  </tr>
                </thead>

                <tbody>
                  {analytics.endpointBreakdown.map((item, index) => (
                    <tr
                      key={`${item.endpoint}-${item.method}-${index}`}
                    >
                      <td className="endpoint-cell">
                        {item.endpoint}
                      </td>

                      <td>
                        <span className="method-badge">
                          {item.method}
                        </span>
                      </td>

                      <td>{item.totalCalls}</td>

                      <td>
                        {Number(item.totalTokens).toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-table">
              Connect your API key to view endpoint usage.
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="footer">
          <span>MeterFlow · FlyRank Backend Capstone</span>
          <span>Usage metering and simulated billing</span>
        </footer>

      </main>

      {/* Floating AI chatbot */}
      <Chatbot
        apiKey={apiKey.trim()}
        apiBaseUrl={API_BASE_URL}
      />

    </div>
  );
}

const navButtonStyle = {
  background: "transparent",
  border: "none",
  width: "100%",
  textAlign: "left",
  cursor: "pointer",
  font: "inherit",
};

function StatCard({ icon, label, value, note }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className="stat-icon">{icon}</span>
        <span className="stat-note">{note}</span>
      </div>

      <p>{label}</p>
      <h2>{value}</h2>
    </div>
  );
}

function QuotaBar({ label, used, limit, percent }) {
  return (
    <div className="quota-item">
      <div className="quota-label">
        <strong>{label}</strong>

        <span>
          {used !== undefined && limit !== undefined
            ? `${Number(used).toLocaleString("en-IN")} / ${Number(limit).toLocaleString("en-IN")}`
            : "--"}
        </span>
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${percent}%` }}
        />
      </div>

      <span className="quota-percent">
        {percent.toFixed(1)}% used
      </span>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="empty-chart">
      <BarChart3 size={27} />
      <span>Connect your API key to load chart data.</span>
    </div>
  );
}

export default App;
