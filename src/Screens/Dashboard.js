// src/components/FireworksDashboard.js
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
  FaHourglassHalf,
  FaChartBar,
  FaChartPie,
  FaTrendingUp,
  FaRupeeSign
} from "react-icons/fa";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, PieController, LineElement, PointElement, LineController } from 'chart.js';
import { Pie, Bar, Line } from "react-chartjs-2";
import Layout from "./AdminLayouts";

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PieController,
  LineElement,
  PointElement,
  LineController
);

const FireworksDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(false);

  // Static dashboard data based on the image
  useEffect(() => {
    const staticData = {
      // Summary stats
      totalSales: 1250000,
      totalOrders: 150,
      growthRate: 29.97,
      
      // Last Five Week Sales
      lastFiveWeeks: {
        growth: 43.96,
        data: [1200000, 1400000, 1100000, 1600000, 1300000],
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5']
      },
      
      // Date Wise Sales
      dateWiseSales: {
        data: [1200000, 800000, 1400000, 600000, 1600000, 400000, 900000],
        labels: ['12-02-2014', '04-03-2014', '24-03-2014', '02-05-2014', '15-05-2014', '28-05-2014', '10-06-2014']
      },
      
      // Last Seven Days Sales
      lastSevenDays: {
        data: [600000, 450000, 800000, 550000, 700000, 400000, 650000],
        labels: ['22-02-2014', '23-02-2014', '25-02-2014', '26-02-2014', '27-02-2014', '28-02-2014', '01-03-2014']
      },
      
      // Top 10 Products
      topProducts: [
        { name: "M - Plan Embels Sares", sales: 423 },
        { name: "M - Fancy Embels", sales: 436 },
        { name: "M 1 - Embels Sares", sales: 441 },
        { name: "M - Wiki Sares", sales: 514 },
        { name: "M - Embels", sales: 525 },
        { name: "Soft Pure Silk Sares", sales: 373 },
        { name: "Fancy Sares", sales: 317 },
        { name: "M - Embels Checks Border", sales: 206 },
        { name: "Meera - Pure Silk Sares", sales: 609 },
        { name: "M 2 - Embels Sares", sales: 526 }
      ],
      
      // Performance metrics
      performance: {
        salesGrowth: 29.97,
        orderGrowth: 43.96,
        customerGrowth: 26.07
      }
    };

    setDashboardData(staticData);
    setLoading(false);
  }, []);

  // Chart data preparation
  const getLastFiveWeeksChartData = () => ({
    labels: dashboardData?.lastFiveWeeks?.labels || [],
    datasets: [
      {
        label: 'Sales (₹)',
        data: dashboardData?.lastFiveWeeks?.data || [],
        backgroundColor: 'rgba(212, 175, 55, 0.6)',
        borderColor: '#D4AF37',
        borderWidth: 2,
        fill: true
      }
    ]
  });

  const getDateWiseSalesChartData = () => ({
    labels: dashboardData?.dateWiseSales?.labels || [],
    datasets: [
      {
        label: 'Date Wise Sales (₹)',
        data: dashboardData?.dateWiseSales?.data || [],
        backgroundColor: 'rgba(75, 192, 192, 0.6)',
        borderColor: '#4BC0C0',
        borderWidth: 2,
        fill: false
      }
    ]
  });

  const getLastSevenDaysChartData = () => ({
    labels: dashboardData?.lastSevenDays?.labels || [],
    datasets: [
      {
        label: 'Last 7 Days Sales (₹)',
        data: dashboardData?.lastSevenDays?.data || [],
        backgroundColor: 'rgba(153, 102, 255, 0.6)',
        borderColor: '#9966FF',
        borderWidth: 2,
        fill: true
      }
    ]
  });

  const getTopProductsChartData = () => ({
    labels: dashboardData?.topProducts?.map(product => product.name) || [],
    datasets: [
      {
        label: 'Sales Quantity',
        data: dashboardData?.topProducts?.map(product => product.sales) || [],
        backgroundColor: [
          '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
          '#FF9F40', '#FF6384', '#C9CBCF', '#4BC0C0', '#FF6384'
        ],
        borderWidth: 1
      }
    ]
  });

  if (loading) {
    return (
      <>
        <Layout />
        <div style={styles.container}>
          <div style={styles.loading}>Loading dashboard...</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Layout />
      <div style={styles.container}>
        {/* Header Stats */}
       {/* Header Stats */}
<div style={styles.headerStats}>
  {/* Total Sales */}
  <div style={styles.headerStatCard}>
    <div style={styles.headerStatContent}>
      <FaRupeeSign style={styles.headerStatIcon} />
      <div>
        <div style={styles.headerStatValue}>
          ₹{(dashboardData?.totalSales || 0).toLocaleString('en-IN')}
        </div>
        <div style={styles.headerStatLabel}>Total Sales</div>
      </div>
    </div>
    <div style={styles.growthBadge}>
      {dashboardData?.performance?.salesGrowth || 0}%
    </div>
  </div>

  {/* Total Orders */}
  <div style={styles.headerStatCard}>
    <div style={styles.headerStatContent}>
      <FaBoxes style={styles.headerStatIcon} />
      <div>
        <div style={styles.headerStatValue}>
          {dashboardData?.totalOrders || 0}
        </div>
        <div style={styles.headerStatLabel}>Total Orders</div>
      </div>
    </div>
    <div style={styles.growthBadge}>
      {dashboardData?.performance?.orderGrowth || 0}%
    </div>
  </div>

  {/* Total Customers — NEW CARD */}
  <div style={styles.headerStatCard}>
    <div style={styles.headerStatContent}>
      <FaUsers style={styles.headerStatIcon} />
      <div>
        <div style={styles.headerStatValue}>
          {dashboardData?.totalCustomers || 0}
        </div>
        <div style={styles.headerStatLabel}>Total Customers</div>
      </div>
    </div>
    <div style={styles.growthBadge}>
      {dashboardData?.performance?.customerGrowth || 0}%
    </div>
  </div>
</div>

        {/* Main Dashboard Grid */}
        <div style={styles.dashboardGrid}>
          {/* Left Column */}
          <div style={styles.column}>
            {/* Last Five Week Sales */}
            <div style={styles.card}>
              <div style={styles.cardHeader}>
                <FaChartLine style={styles.cardIcon} />
                <h3 style={styles.cardTitle}>Last Five Week Sales</h3>
                <div style={styles.growthIndicator}>
                  {dashboardData?.lastFiveWeeks?.growth || 0}%
                </div>
              </div>
              <div style={styles.chartContainer}>
                <Line
                  data={getLastFiveWeeksChartData()}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { display: false }
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        ticks: {
                          callback: function(value) {
                            return '₹' + (value / 1000).toFixed(0) + 'K';
                          }
                        }
                      }
                    }
                  }}
                />
              </div>
            </div>

            {/* Date Wise Sales */}
            <div style={styles.card}>
              <div style={styles.cardHeader}>
                <FaChartBar style={styles.cardIcon} />
                <h3 style={styles.cardTitle}>Date Wise Sales</h3>
              </div>
              <div style={styles.chartContainer}>
                <Bar
                  data={getDateWiseSalesChartData()}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { display: false }
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        ticks: {
                          callback: function(value) {
                            return '₹' + (value / 1000).toFixed(0) + 'K';
                          }
                        }
                      }
                    }
                  }}
                />
              </div>
            </div>
          </div>

          {/* Middle Column */}
          <div style={styles.column}>
            {/* Dashboard Performance */}
            <div style={styles.performanceCard}>
              <h3 style={styles.performanceTitle}>Dashboard Performance</h3>
              <div style={styles.performanceMetrics}>
                <div style={styles.performanceMetric}>
                  <div style={styles.metricValue}>
                    {dashboardData?.performance?.salesGrowth || 0}%
                  </div>
                  <div style={styles.metricLabel}>Sales Growth</div>
                </div>
                <div style={styles.performanceMetric}>
                  <div style={styles.metricValue}>
                    {dashboardData?.performance?.orderGrowth || 0}%
                  </div>
                  <div style={styles.metricLabel}>Order Growth</div>
                </div>
                <div style={styles.performanceMetric}>
                  <div style={styles.metricValue}>
                    {dashboardData?.performance?.customerGrowth || 0}%
                  </div>
                  <div style={styles.metricLabel}>Customer Growth</div>
                </div>
              </div>
            </div>

            {/* Last Seven Days Sales */}
            <div style={styles.card}>
              <div style={styles.cardHeader}>
                <FaCalendarAlt style={styles.cardIcon} />
                <h3 style={styles.cardTitle}>Last Seven Days Sales</h3>
              </div>
              <div style={styles.chartContainer}>
                <Line
                  data={getLastSevenDaysChartData()}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { display: false }
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        ticks: {
                          callback: function(value) {
                            return '₹' + (value / 1000).toFixed(0) + 'K';
                          }
                        }
                      }
                    }
                  }}
                />
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div style={styles.column}>
            {/* Top 10 Products */}
            <div style={styles.card}>
              <div style={styles.cardHeader}>
                <FaStar style={styles.cardIcon} />
                <h3 style={styles.cardTitle}>Top 10 Products Sales</h3>
              </div>
              <div style={styles.productsList}>
                {dashboardData?.topProducts?.map((product, index) => (
                  <div key={index} style={styles.productItem}>
                    <div style={styles.productRank}>#{index + 1}</div>
                    <div style={styles.productInfo}>
                      <div style={styles.productName}>{product.name}</div>
                      <div style={styles.productSales}>{product.sales} units</div>
                    </div>
                    <div style={styles.productBar}>
                      <div 
                        style={{
                          ...styles.productBarFill,
                          width: `${(product.sales / 609) * 100}%` // 609 is max sales
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer with timestamp */}
     
      </div>
    </>
  );
};

// ===== UPDATED STYLES =====
const styles = {
  container: {
      padding: "10px",
      fontFamily: "'Lora', serif",
      color: "#1a1a1a",
      maxWidth: "100%",
      
    },
  loading: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "200px",
    fontSize: "16px",
    color: "#666",
  },
  headerStats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "20px",
    marginBottom: "24px",
  },
  headerStatCard: {
    background: "linear-gradient(135deg, #D4AF37, #F4D03F)",
    borderRadius: "16px",
    padding: "24px",
    color: "#000",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 8px 25px rgba(212, 175, 55, 0.3)",
  },
  headerStatContent: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  headerStatIcon: {
    fontSize: "42px",
    opacity: 0.9,
  },
  headerStatValue: {
    fontSize: "32px",
    fontWeight: "bold",
    fontFamily: "'Playfair Display', serif",
  },
  headerStatLabel: {
    fontSize: "16px",
    opacity: 0.8,
    fontWeight: "600",
  },
  growthBadge: {
    background: "rgba(255, 255, 255, 0.9)",
    padding: "8px 16px",
    borderRadius: "20px",
    fontSize: "14px",
    fontWeight: "bold",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  dashboardGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: "24px",
    marginBottom: "24px",
  },
  column: {
    display: "flex",
    flexDirection: "column",
    gap: "24px",
  },
  card: {
    background: "rgba(255, 255, 255, 0.95)",
    backdropFilter: "blur(8px)",
    borderRadius: "16px",
    padding: "15px",
    boxShadow: "0 6px 20px rgba(0, 0, 0, 0.08)",
    border: "1px solid rgba(212, 175, 55, 0.2)",
  },
  performanceCard: {
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    borderRadius: "16px",
    padding: "44px",
    color: "white",
    boxShadow: "0 8px 25px rgba(102, 126, 234, 0.3)",
  },
  performanceTitle: {
    fontSize: "20px",
    fontWeight: "bold",
    marginBottom: "20px",
    textAlign: "center",
    fontFamily: "'Playfair Display', serif",
  },
  performanceMetrics: {
    display: "flex",
    justifyContent: "space-around",
    alignItems: "center",
  },
  performanceMetric: {
    textAlign: "center",
  },
  metricValue: {
    fontSize: "28px",
    fontWeight: "bold",
    marginBottom: "8px",
  },
  metricLabel: {
    fontSize: "14px",
    opacity: 0.9,
  },
  cardHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "16px",
  },
  cardIcon: {
    fontSize: "20px",
    color: "#D4AF37",
  },
  cardTitle: {
    fontSize: "18px",
    fontWeight: "bold",
    margin: 0,
    fontFamily: "'Playfair Display', serif",
    flex: 1,
  },
  growthIndicator: {
    background: "rgba(212, 175, 55, 0.1)",
    padding: "6px 12px",
    borderRadius: "12px",
    fontSize: "14px",
    fontWeight: "bold",
    color: "#D4AF37",
    display: "flex",
    alignItems: "center",
    gap: "4px",
  },
  chartContainer: {
    height: "150px",
    position: "relative",
  },
  productsList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    maxHeight: "400px",
    overflowY: "auto",
  },
  productItem: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px",
    borderRadius: "8px",
    backgroundColor: "rgba(245, 245, 245, 0.6)",
    border: "1px solid #eee",
  },
  productRank: {
    width: "28px",
    height: "28px",
    borderRadius: "50%",
    backgroundColor: "#D4AF37",
    color: "#000",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "12px",
    fontWeight: "bold",
    fontFamily: "'Montserrat', sans-serif",
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: "13px",
    fontWeight: "600",
    marginBottom: "2px",
  },
  productSales: {
    fontSize: "11px",
    color: "#666",
  },
  productBar: {
    width: "60px",
    height: "6px",
    backgroundColor: "#e0e0e0",
    borderRadius: "3px",
    overflow: "hidden",
  },
  productBarFill: {
    height: "100%",
    backgroundColor: "#D4AF37",
    borderRadius: "3px",
    transition: "width 0.3s ease",
  },
  footer: {
    textAlign: "center",
    padding: "16px",
    color: "#666",
    fontSize: "14px",
  },
  timestamp: {
    display: "inline-flex",
    alignItems: "center",
    background: "rgba(255, 255, 255, 0.8)",
    padding: "8px 16px",
    borderRadius: "8px",
    border: "1px solid rgba(212, 175, 55, 0.2)",
  },
};

export default FireworksDashboard;