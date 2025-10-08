import React, { useRef, useEffect, useState } from "react";
import {
  FaBox,
  FaTruck,
  FaClipboardList,
  FaFire,
  FaChartLine,
  FaWarehouse,
  FaMoneyBillWave,
  FaExclamationTriangle,
  FaCheckCircle,
  FaBoxes,
  FaShoppingCart,
  FaCheckSquare,
  FaTimesCircle,
  FaCalendarAlt,
  FaUsers,
  FaStar,
  FaRegStar,
  FaBolt,
  FaHourglassHalf
} from "react-icons/fa";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, PieController } from 'chart.js';
import { Pie } from "react-chartjs-2";
import Layout from "./AdminLayouts";
import axios from "axios";
import localforage from "localforage";
import API_BASE_URL from "./apiConfig";

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PieController
);

const FireworksDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  // Inside your component, after setting dashboardData
const [pieData, setPieData] = useState(null);

useEffect(() => {
  if (dashboardData) {
    const receivedCount = dashboardData.totalOrders;
    const dispatchedCount = dashboardData.dispatchedOrders.count;
    const pendingCount = receivedCount - dispatchedCount;

    const receivedAmount = dashboardData.totalOrderAmount;
    const dispatchedAmount = dashboardData.dispatchedOrders.amount;
    const pendingAmount = receivedAmount - dispatchedAmount;

    setPieData({
      counts: {
        labels: ['Dispatched', 'Pending'],
        datasets: [{
          data: [dispatchedCount, pendingCount],
          backgroundColor: ['#4CAF50', '#FF9800'],
          borderColor: ['#388E3C', '#F57C00'],
          borderWidth: 1,
        }]
      },
      amounts: {
        labels: ['Dispatched', 'Pending'],
        datasets: [{
          data: [dispatchedAmount, pendingAmount],
          backgroundColor: ['#2196F3', '#9C27B0'],
          borderColor: ['#1976D2', '#7B1FA2'],
          borderWidth: 1,
        }]
      }
    });
  }
}, [dashboardData]);
  // Refs for chart instances
  const pieChartRef = useRef(null);

  // Fetch dashboard data on component mount
  useEffect(() => {
    const fetchDashboardData = async () => {
  try {
    setLoading(true);
    const token = await localforage.getItem('jwtToken');
    const response = await axios.get(
      `${API_BASE_URL}api/Crackers/GetDashboardOrderStatus?companyId=2`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (response.data.statusCode === 200) {
      setDashboardData(response.data.data);
    }
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
  } finally {
    setLoading(false);
  }
};


    fetchDashboardData();
  }, []);

  // Cleanup charts on unmount
  useEffect(() => {
    return () => {
      if (pieChartRef.current) {
        pieChartRef.current.destroy();
      }
    };
  }, []);

  if (loading || !dashboardData) {
    return (
      <>
        <Layout />
        <div style={styles.container}>
          <div style={styles.loading}>Loading dashboard...</div>
        </div>
      </>
    );
  }


const allRecentOrders = [...dashboardData.latestPendingDispatchOrders]
  .sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate)) // Newest first
  .slice(0, 10); // Get more recent orders first (in case few are high-value)

const pendingDispatchOrders = allRecentOrders
  .filter(order => order.payableAmount >= 100000) // 👈 Only high-value orders
  .sort((a, b) => b.payableAmount - a.payableAmount) // Highest amount first
  .slice(0, 4); // Show max 4

const recentOrders = allRecentOrders
  .map(order => ({
    id: order.orderId,
    customer: `${order.customerName}`,
    amount: order.payableAmount,
    status: "processing",
    date: order.orderDate
  }))
  .slice(0, 5); // ✅ Show only the first 5 (latest) orders
  

return (
    <>
      <Layout />
      <div style={styles.container}>
        {/* Summary Cards */}
        <div style={styles.summaryGrid}>
          <div style={styles.summaryCard}>
            <div style={styles.summaryContent}>
              <h3 style={styles.summaryTitle}>Total Orders</h3>
              <p style={styles.summaryChange}>
                ₹{dashboardData.totalOrderAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
              <p style={styles.summaryNumber}>{dashboardData.totalOrders} Orders</p>
            </div>
            <FaBoxes style={styles.summaryIcon} />
          </div>
          <div style={styles.summaryCard}>
            <div style={styles.summaryContent}>
              <h3 style={styles.summaryTitle}>Pending Dispatch</h3>
              <p style={styles.summaryChange}>
                ₹{dashboardData.paidButNotDispatched.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
              <p style={styles.summaryNumber}>{dashboardData.paidButNotDispatched.count} Orders</p>
            </div>
            <FaHourglassHalf style={styles.summaryIcon} />
          </div>
          <div style={styles.summaryCard}>
            <div style={styles.summaryContent}>
              <h3 style={styles.summaryTitle}>Dispatched</h3>
              <p style={styles.summaryChange}>
                ₹{dashboardData.dispatchedOrders.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
              <p style={styles.summaryNumber}>{dashboardData.dispatchedOrders.count} Orders</p>
            </div>
            <FaTruck style={styles.summaryIcon} />
          </div>
        </div>

        {/* Charts Section */}
        <div style={styles.chartsSection}>
          <div style={styles.chartCard}>
            <h2 style={styles.sectionTitle}>
              <FaChartLine style={styles.sectionIcon} /> Order Status (By Count)
            </h2>
            {pieData ? (
              <div style={{ height: '200px', position: 'relative' }}>
                <Pie
                  data={pieData.counts}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { position: 'bottom' },
                      tooltip: {
                        callbacks: {
                          label: (context) => `${context.label}: ${context.raw} orders`
                        }
                      }
                    }
                  }}
                />
              </div>
            ) : (
              <div style={styles.chartPlaceholder}>Loading chart...</div>
            )}
          </div>

          <div style={styles.chartCard}>
            <h2 style={styles.sectionTitle}>
              <FaMoneyBillWave style={styles.sectionIcon} /> Order Value (₹)
            </h2>
            {pieData ? (
              <div style={{ height: '200px', position: 'relative' }}>
                <Pie
                  data={pieData.amounts}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { position: 'bottom' },
                      tooltip: {
                        callbacks: {
                          label: (context) => `${context.label}: ₹${context.raw.toLocaleString('en-IN')}`
                        }
                      }
                    }
                  }}
                />
              </div>
            ) : (
              <div style={styles.chartPlaceholder}>Loading chart...</div>
            )}
          </div>
        </div>

        {/* Bottom Section */}
        <div style={styles.bottomSection}>
          {/* Highest Payment */}
          <div style={styles.bottomSectionItem}>
            <h2 style={styles.sectionTitle}>
              <FaFire style={{ ...styles.sectionIcon, color: "#D4AF37" }} /> Highest Payments
            </h2>
            <div style={styles.topSellingContainer}>
              {pendingDispatchOrders.length > 0 ? (
                pendingDispatchOrders.map((order, index) => (
                  <div key={index} style={styles.topSellingItem}>
                    <div style={styles.topSellingRank}>#{index + 1}</div>
                    <div style={styles.topSellingContent}>
                      <div style={{ fontWeight: "600", fontSize: "14px" }}>{order.orderId}</div>
                      <div style={{ fontSize: "12px", color: "#666" }}>
                        {order.firstName} {order.lastName}
                      </div>
                    </div>
                    <div style={styles.topSellingStock}>
                      ₹{order.payableAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: "center", color: "#999", padding: "20px" }}>
                  No high-value orders
                </div>
              )}
            </div>
          </div>

          {/* Recent Orders */}
          <div style={styles.bottomSectionItem}>
            <h2 style={styles.sectionTitle}>
              <FaClipboardList style={styles.sectionIcon} /> Recent Orders
            </h2>
            <div style={styles.ordersContainer}>
              {recentOrders.map(order => (
                <div key={order.id} style={styles.orderItem}>
                  <div>
                    <div style={{ fontWeight: "600", fontSize: "14px" }}>Order #{order.id}</div>
                    <div style={{ fontSize: "12px", color: "#666" }}>
                      {order.customer} • {new Date(order.date).toLocaleDateString("en-GB")}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: "600", fontSize: "14px" }}>
                      ₹{order.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                    <div style={{
                      fontSize: "12px",
                      color: "#D4AF37",
                      fontWeight: "600"
                    }}>
                      Processing
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// ===== HARI SILK STYLES =====
const styles = {
  container: {
    fontFamily: "'Lora', serif",
    padding: "24px",
    maxWidth: "1400px",
    margin: "80px auto 40px",
    color: "#1a1a1a",
  },
  loading: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "200px",
    fontSize: "16px",
    color: "#666",
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "24px",
    marginBottom: "32px",
  },
  summaryCard: {
    background: "rgba(255, 255, 255, 0.85)",
    backdropFilter: "blur(8px)",
    WebkitBackdropFilter: "blur(8px)",
    borderRadius: "16px",
    padding: "24px",
    boxShadow: "0 6px 20px rgba(0, 0, 0, 0.08)",
    border: "1px solid rgba(212, 175, 55, 0.2)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    transition: "all 0.3s ease",
  },
  summaryContent: {
    display: "flex",
    flexDirection: "column",
  },
  summaryTitle: {
    fontSize: "18px",
    fontWeight: "600",
    margin: "0",
    color: "#333",
    fontFamily: "'Playfair Display', serif",
  },
  summaryNumber: {
    fontSize: "16px",
    fontWeight: "500",
    margin: "6px 0 0",
    color: "#1a1a1a",
  },
  summaryChange: {
    fontSize: "22px",
    color: "#D4AF37",
    fontWeight: "700",
    fontFamily: "'Playfair Display', serif",
  },
  summaryIcon: {
    fontSize: "36px",
    color: "#D4AF37",
  },
  chartsSection: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "24px",
    marginBottom: "32px",
  },
  chartCard: {
    background: "rgba(255, 255, 255, 0.85)",
    backdropFilter: "blur(8px)",
    WebkitBackdropFilter: "blur(8px)",
    borderRadius: "16px",
    padding: "20px",
    boxShadow: "0 6px 20px rgba(0, 0, 0, 0.08)",
    border: "1px solid rgba(212, 175, 55, 0.2)",
  },
  sectionTitle: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#1a1a1a",
    margin: "0 0 16px 0",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    fontFamily: "'Playfair Display', serif",
  },
  sectionIcon: {
    fontSize: "20px",
    color: "#D4AF37",
  },
  chartPlaceholder: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "200px",
    color: "#999",
    fontStyle: "italic",
  },
  bottomSection: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "24px",
  },
  bottomSectionItem: {
    background: "rgba(255, 255, 255, 0.85)",
    backdropFilter: "blur(8px)",
    WebkitBackdropFilter: "blur(8px)",
    borderRadius: "16px",
    padding: "20px",
    boxShadow: "0 6px 20px rgba(0, 0, 0, 0.08)",
    border: "1px solid rgba(212, 175, 55, 0.2)",
  },
  topSellingContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  topSellingItem: {
    display: "flex",
    alignItems: "center",
    padding: "14px",
    borderRadius: "12px",
    backgroundColor: "rgba(212, 175, 55, 0.08)",
    border: "1px solid rgba(212, 175, 55, 0.2)",
    transition: "all 0.25s ease",
  },
  topSellingRank: {
    width: "30px",
    height: "30px",
    borderRadius: "50%",
    backgroundColor: "#D4AF37",
    color: "#000",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginRight: "14px",
    fontSize: "14px",
    fontWeight: "bold",
    fontFamily: "'Montserrat', sans-serif",
  },
  topSellingContent: {
    flex: 1,
  },
  topSellingStock: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#D4AF37",
  },
  ordersContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  orderItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "14px",
    borderRadius: "12px",
    backgroundColor: "rgba(245, 245, 245, 0.6)",
    border: "1px solid #eee",
    transition: "all 0.25s ease",
  },
};

export default FireworksDashboard;
