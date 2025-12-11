// src/components/FireworksDashboard.js
import React, { useEffect, useState } from "react";
import {
  FaBoxes,
  FaCalendarAlt,
  FaChartBar,
  FaChartLine,
  FaClipboardList,
  FaMoneyBillWave,
  FaRupeeSign,
  FaStar,
  FaUsers
} from "react-icons/fa";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, PieController, LineElement, PointElement, LineController } from 'chart.js';
import { Bar, Line } from "react-chartjs-2";
import Layout from "./AdminLayouts";
import axios from "axios";
import API_BASE_URL from "./apiConfig";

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
  const [loading, setLoading] = useState(true);
  const [companyId, setCompanyId] = useState(1);

  // Fetch real data from API
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
      const response = await axios.get(
             `${API_BASE_URL}api/Category/GetDashboardData`, {
          params: { companyId: companyId }
        });
        
        if (response.data && response.data.statusCode === 200) {
          // Transform API response to match your component structure
          const apiData = response.data.data;
          const transformedData = {
            // Summary stats
            totalSales: apiData.totalSales || 0,
            totalOrders: apiData.totalOrders || 0,
            totalCustomers: apiData.totalCustomers || 0,
            
            // Last Five Week Sales
            lastFiveWeeks: {
              growth: apiData.salesGrowth || 0,
              data: apiData.lastFiveWeeks?.salesData || [],
              labels: apiData.lastFiveWeeks?.labels || []
            },
            
            // Date Wise Sales (use last 7 days)
            dateWiseSales: {
              data: apiData.lastSevenDays?.salesData || [],
              labels: apiData.lastSevenDays?.labels || []
            },
            
            // Last Seven Days Sales
            lastSevenDays: {
              data: apiData.lastSevenDays?.salesData || [],
              labels: apiData.lastSevenDays?.labels || []
            },
            
            // Top 10 Products
            topProducts: (apiData.topProducts || []).map((product, index) => ({
              name: product.productName || `Product ${index + 1}`,
              sales: product.totalQuantity || 0
            })),
            
            // Performance metrics
            performance: {
              salesGrowth: apiData.salesGrowth || 0,
              orderGrowth: apiData.orderGrowth || 0,
              customerGrowth: apiData.customerGrowth || 0
            },

            // Additional data from API
            additionalData: {
              newCustomers: apiData.newCustomers || 0,
              pendingOrders: apiData.pendingOrders || 0,
              deliveredOrders: apiData.deliveredOrders || 0,
              cancelledOrders: apiData.cancelledOrders || 0,
              averageOrderValue: apiData.averageOrderValue || 0,
              paymentMethods: apiData.paymentMethods || [],
              deliveryTypes: apiData.deliveryTypes || [],
              recentOrders: apiData.recentOrders || [],
              orderStatusSummary: apiData.orderStatusSummary || []
            }
          };
          
          setDashboardData(transformedData);
        } else {
          // If API fails but returns data (but wrong status code)
          console.warn('API returned non-200 status:', response.data);
          setDashboardData({
            totalSales: 0,
            totalOrders: 0,
            totalCustomers: 0,
            lastFiveWeeks: { growth: 0, data: [], labels: [] },
            dateWiseSales: { data: [], labels: [] },
            lastSevenDays: { data: [], labels: [] },
            topProducts: [],
            performance: { salesGrowth: 0, orderGrowth: 0, customerGrowth: 0 },
            additionalData: {
              newCustomers: 0,
              pendingOrders: 0,
              deliveredOrders: 0,
              cancelledOrders: 0,
              averageOrderValue: 0,
              paymentMethods: [],
              deliveryTypes: [],
              recentOrders: [],
              orderStatusSummary: []
            }
          });
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        // Set empty data structure on error
        setDashboardData({
          totalSales: 0,
          totalOrders: 0,
          totalCustomers: 0,
          lastFiveWeeks: { growth: 0, data: [], labels: [] },
          dateWiseSales: { data: [], labels: [] },
          lastSevenDays: { data: [], labels: [] },
          topProducts: [],
          performance: { salesGrowth: 0, orderGrowth: 0, customerGrowth: 0 },
          additionalData: {
            newCustomers: 0,
            pendingOrders: 0,
            deliveredOrders: 0,
            cancelledOrders: 0,
            averageOrderValue: 0,
            paymentMethods: [],
            deliveryTypes: [],
            recentOrders: [],
            orderStatusSummary: []
          }
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [companyId]);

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

  // Calculate max sales for product bar chart
  const getMaxSales = () => {
    if (!dashboardData?.topProducts?.length) return 1;
    return Math.max(...dashboardData.topProducts.map(p => p.sales));
  };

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
        {/* Company Selector */}
        {/* <div style={styles.companySelector}>
          <select 
            value={companyId} 
            onChange={(e) => setCompanyId(parseInt(e.target.value))}
            style={styles.select}
          >
            <option value="1">Company 1</option>
            <option value="2">Company 2</option>
            <option value="3">Company 3</option>
          </select>
        </div> */}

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
              {dashboardData?.performance?.salesGrowth?.toFixed(2) || 0}%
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
              {dashboardData?.performance?.orderGrowth?.toFixed(2) || 0}%
            </div>
          </div>

          {/* Total Customers */}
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
              {dashboardData?.performance?.customerGrowth?.toFixed(2) || 0}%
            </div>
          </div>

          {/* Additional Stats */}
          {dashboardData?.additionalData && (
            <>
              {/* Average Order Value */}
             
              {/* Pending Orders */}
              <div style={styles.headerStatCard}>
                <div style={styles.headerStatContent}>
                  <FaClipboardList style={styles.headerStatIcon} />
                  <div>
                    <div style={styles.headerStatValue}>
                      {dashboardData.additionalData.pendingOrders || 0}
                    </div>
                    <div style={styles.headerStatLabel}>Pending Orders</div>
                  </div>
                </div>
                <div style={styles.growthBadge}>
                  Active
                </div>
              </div>
            </>
          )}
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
                  {dashboardData?.lastFiveWeeks?.growth?.toFixed(2) || 0}%
                </div>
              </div>
              <div style={styles.chartContainer}>
                {dashboardData?.lastFiveWeeks?.data?.length > 0 ? (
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
                ) : (
                  <div style={styles.noData}>No sales data available</div>
                )}
              </div>
            </div>

            {/* Date Wise Sales */}
            <div style={styles.card}>
              <div style={styles.cardHeader}>
                <FaChartBar style={styles.cardIcon} />
                <h3 style={styles.cardTitle}>Date Wise Sales (Last 7 Days)</h3>
              </div>
              <div style={styles.chartContainer}>
                {dashboardData?.dateWiseSales?.data?.length > 0 ? (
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
                ) : (
                  <div style={styles.noData}>No sales data available</div>
                )}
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
                    {dashboardData?.performance?.salesGrowth?.toFixed(2) || 0}%
                  </div>
                  <div style={styles.metricLabel}>Sales Growth</div>
                </div>
                <div style={styles.performanceMetric}>
                  <div style={styles.metricValue}>
                    {dashboardData?.performance?.orderGrowth?.toFixed(2) || 0}%
                  </div>
                  <div style={styles.metricLabel}>Order Growth</div>
                </div>
                <div style={styles.performanceMetric}>
                  <div style={styles.metricValue}>
                    {dashboardData?.performance?.customerGrowth?.toFixed(2) || 0}%
                  </div>
                  <div style={styles.metricLabel}>Customer Growth</div>
                </div>
              </div>
            </div>

            {/* Last Seven Days Sales */}
            <div style={styles.card}>
              <div style={styles.cardHeader}>
                <FaCalendarAlt style={styles.cardIcon} />
                <h3 style={styles.cardTitle}>Last Seven Days Sales Trend</h3>
              </div>
              <div style={styles.chartContainer}>
                {dashboardData?.lastSevenDays?.data?.length > 0 ? (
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
                ) : (
                  <div style={styles.noData}>No sales data available</div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div style={styles.column}>
            {/* Top 10 Products */}
            <div style={styles.card}>
              <div style={styles.cardHeader}>
                <FaStar style={styles.cardIcon} />
                <h3 style={styles.cardTitle}>Top Products Sales</h3>
              </div>
              <div style={styles.productsList}>
                {dashboardData?.topProducts?.length > 0 ? (
                  dashboardData.topProducts.slice(0, 10).map((product, index) => (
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
                            width: `${(product.sales / getMaxSales()) * 100}%`
                          }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={styles.noDataText}>No product sales data available</div>
                )}
              </div>
            </div>

            {/* Order Status Summary */}
            {dashboardData?.additionalData?.orderStatusSummary && dashboardData.additionalData.orderStatusSummary.length > 0 && (
              <div style={styles.card}>
                <div style={styles.cardHeader}>
                  <FaClipboardList style={styles.cardIcon} />
                  <h3 style={styles.cardTitle}>Order Status</h3>
                </div>
                <div style={styles.statusList}>
                  {dashboardData.additionalData.orderStatusSummary.map((status, index) => (
                    <div key={index} style={styles.statusItem}>
                      <div style={styles.statusName}>{status.statusName}</div>
                      <div style={styles.statusCount}>{status.count} orders</div>
                      <div style={styles.statusPercentage}>{status.percentage?.toFixed(1)}%</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <div style={styles.timestamp}>
            <FaCalendarAlt style={{ marginRight: '8px' }} />
            Data updated: {new Date().toLocaleDateString('en-IN', { 
              day: '2-digit', 
              month: 'short', 
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>
        </div>
      </div>
    </>
  );
};

// ===== STYLES =====
const styles = {
  container: {
    padding: "20px",
    fontFamily: "'Lora', serif",
    color: "#1a1a1a",
    maxWidth: "100%",
  },
  companySelector: {
    marginBottom: "20px",
    display: "flex",
    justifyContent: "flex-end",
  },
  select: {
    padding: "8px 16px",
    borderRadius: "8px",
    border: "1px solid #D4AF37",
    backgroundColor: "white",
    fontFamily: "'Lora', serif",
    fontSize: "14px",
  },
  loading: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "200px",
    fontSize: "16px",
    color: "#666",
  },
  noData: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100%",
    color: "#999",
    fontSize: "14px",
  },
  noDataText: {
    textAlign: "center",
    color: "#999",
    fontSize: "14px",
    padding: "20px",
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
    transition: "transform 0.3s ease",
  },
  headerStatCardHover: {
    '&:hover': {
      transform: "translateY(-5px)",
    }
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
    padding: "20px",
    boxShadow: "0 6px 20px rgba(0, 0, 0, 0.08)",
    border: "1px solid rgba(212, 175, 55, 0.2)",
  },
  performanceCard: {
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    borderRadius: "16px",
    padding: "24px",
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
    maxHeight: "300px",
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
    minWidth: 0,
  },
  productName: {
    fontSize: "13px",
    fontWeight: "600",
    marginBottom: "2px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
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
  statusList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  statusItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "8px",
    borderBottom: "1px solid #eee",
  },
  statusName: {
    fontSize: "14px",
    fontWeight: "500",
    flex: 2,
  },
  statusCount: {
    fontSize: "13px",
    color: "#666",
    flex: 1,
    textAlign: "center",
  },
  statusPercentage: {
    fontSize: "13px",
    fontWeight: "bold",
    color: "#D4AF37",
    flex: 1,
    textAlign: "right",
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