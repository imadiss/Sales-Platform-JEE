import React, { useEffect, useState } from "react";
import { 
  TrendingUp, Package, Users, Layers, Calendar, 
  RefreshCcw, DollarSign 
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, Legend
} from "recharts";
import { Box } from "@mui/material";

// --- Configuration ---
const COLORS = ["#3B82F6", "#8B5CF6", "#F59E0B", "#10B981", "#EF4444"];
const BASE_URL = "http://localhost:8080";

// --- Components ---

// A helper component to display when data is missing
const NoDataOverlay = ({ chartName }) => (
  <div style={{
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(31, 41, 55, 0.7)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '12px',
    zIndex: 10,
    border: '4px dashed #ef4444'
  }}>
    <div style={{
      textAlign: 'center',
      color: '#ef4444',
      fontWeight: '600',
      padding: '16px',
      backgroundColor: '#7f1d1d',
      borderRadius: '8px'
    }}>
      ⚠️ No data found for <strong>{chartName}</strong>.<br/>
      Check your database and Spring Boot logs.
    </div>
  </div>
);

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("30");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [expandedChart, setExpandedChart] = useState(null);
  
  // Initialize with the values you saw to prevent flicker
  const [kpi, setKpi] = useState({ sales: 7951.79, products: 653, users: 2, categories: 8 });
  const [charts, setCharts] = useState({
    salesTrend: [], topProducts: [], topCategories: [], ratings: []
  });
  const [categoryMetrics, setCategoryMetrics] = useState({
    averagePrice: 0,
    topRatedProduct: null,
    topSellingProduct: null,
    productCount: 0,
    ratingDistribution: []
  });

  const token = localStorage.getItem("token"); 

  useEffect(() => {
    fetchData();
    fetchCategories();
  }, [dateRange]);

  useEffect(() => {
    if (selectedCategory) {
      fetchCategoryMetrics();
    }
  }, [selectedCategory]);

  const fetchCategories = async () => {
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      const response = await fetch(`${BASE_URL}/categories`, { headers });
      const data = await response.json();
      setCategories(data);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const fetchCategoryMetrics = async () => {
    if (!selectedCategory) return;
    
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      
      const results = await Promise.allSettled([
        // Average price by category
        fetch(`${BASE_URL}/products/category/average-price`, { headers }).then(r => r.json()),
        // Top rated by category (returns array with product structure)
        fetch(`${BASE_URL}/products/category/top-rated?size=100`, { headers }).then(r => r.json()),
        // Top selling by category
        fetch(`${BASE_URL}/products/category/top-sales`, { headers }).then(r => r.json()),
        // Rating distribution by category
        fetch(`${BASE_URL}/products/category/rating-distribution`, { headers }).then(r => r.json()),
        // Product count by category
        fetch(`${BASE_URL}/products/count-by-category`, { headers }).then(r => r.json()),
      ]);

      const avgPriceMap = results[0].status === 'fulfilled' ? results[0].value : {};
      const topRatedList = results[1].status === 'fulfilled' ? results[1].value : [];
      const topSellingList = results[2].status === 'fulfilled' ? results[2].value : [];
      const ratingDistList = results[3].status === 'fulfilled' ? results[3].value : [];
      const productCountList = results[4].status === 'fulfilled' ? results[4].value : [];

      console.log("Rating Distribution Response:", ratingDistList);

      // Find metrics for selected category
      const categoryName = categories.find(c => c.id === parseInt(selectedCategory))?.name;
      console.log("Selected Category Name:", categoryName);
      
      // Average price - direct key lookup
      const avgPrice = avgPriceMap[categoryName] || 0;
      
      // Top rated - find by category field in the response
      const topRated = topRatedList.find(item => item.category === categoryName);
      const topRatedProductName = topRated?.id?.name !== "NULL" ? topRated?.id?.name : 'N/A';
      
      // Top selling - find by category field
      const topSelling = topSellingList.find(item => item.category === categoryName);
      const topSellingProductName = topSelling?.topProduct?.name !== "NULL" ? topSelling?.topProduct?.name : 'N/A';
      
      // Product count - find by categoryName
      const productCountData = productCountList.find(item => item.categoryName === categoryName);
      const productCount = productCountData?.count || 0;
      
      // Rating distribution - find by categoryName and convert ratings array
      const ratingDist = ratingDistList.find(item => item.categoryName === categoryName);
      console.log("Found Rating Distribution:", ratingDist);
      
      // Group ratings by whole numbers (4.0-4.9 = 4 stars, etc.)
      const ratingGroups = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
      if (ratingDist && ratingDist.ratings && Array.isArray(ratingDist.ratings)) {
        ratingDist.ratings.forEach(r => {
          const starGroup = Math.floor(r.rating);
          if (ratingGroups[starGroup] !== undefined) {
            ratingGroups[starGroup] += r.count;
          }
        });
      }
      
      console.log("Rating Groups:", ratingGroups);

      const distributionData = [
        { rating: '5★', count: ratingGroups[5] },
        { rating: '4★', count: ratingGroups[4] },
        { rating: '3★', count: ratingGroups[3] },
        { rating: '2★', count: ratingGroups[2] },
        { rating: '1★', count: ratingGroups[1] }
      ];
      
      console.log("Distribution Data:", distributionData);

      setCategoryMetrics({
        averagePrice: avgPrice,
        topRatedProduct: topRatedProductName,
        topSellingProduct: topSellingProductName,
        productCount: productCount,
        ratingDistribution: distributionData
      });
    } catch (err) {
      console.error("Error fetching category metrics:", err);
    }
  };

  const fetchData = async () => {
    setLoading(true);

    try {
      const headers = { 'Authorization': `Bearer ${token}` };

      // Calculate Dates for /sales/period
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - parseInt(dateRange));
      const query = `?start=${startDate.toISOString()}&end=${endDate.toISOString()}`;
      
      // Fetch all data points concurrently
      const results = await Promise.allSettled([
        // 0-3. KPIs
        fetch(`${BASE_URL}/sales/total`, { headers }).then(r => r.json()),
        fetch(`${BASE_URL}/products/count`, { headers }).then(r => r.json()),
        fetch(`${BASE_URL}/users/count`, { headers }).then(r => r.json()),
        fetch(`${BASE_URL}/categories/count`, { headers }).then(r => r.json()),

        // 4. Sales Trend (List<Sale> from /sales/period)
        fetch(`${BASE_URL}/sales/period${query}`, { headers }).then(r => r.json()), 
        // 5. Top Products (List<Object[]> from /sale-items/top)
        fetch(`${BASE_URL}/sale-items/top?limit=5`, { headers }).then(r => r.json()), 
        // 6. Top Categories by Sales (Map: categoryName, totalSold)
        fetch(`${BASE_URL}/categories/top-sales?limit=5`, { headers }).then(r => r.json()), 
        // 7. Avg Rating by Category (Map: categoryName, avgRating)
        fetch(`${BASE_URL}/categories/top-rating?limit=5`, { headers }).then(r => r.json()),
      ]);

      // --- PROCESS KPI DATA ---
      setKpi({
        sales: results[0].status === 'fulfilled' ? results[0].value : kpi.sales,
        products: results[1].status === 'fulfilled' ? results[1].value : kpi.products,
        users: results[2].status === 'fulfilled' ? results[2].value : kpi.users,
        categories: results[3].status === 'fulfilled' ? results[3].value : kpi.categories,
      });

      // --- RAW DATA EXTRACTION ---
      const rawSales = results[4].status === 'fulfilled' && Array.isArray(results[4].value) ? results[4].value : [];
      const rawTopProducts = results[5].status === 'fulfilled' && Array.isArray(results[5].value) ? results[5].value : [];
      const rawTopCategories = results[6].status === 'fulfilled' && Array.isArray(results[6].value) ? results[6].value : [];
      const rawTopRatings = results[7].status === 'fulfilled' && Array.isArray(results[7].value) ? results[7].value : []; 
      
      
      // --- CHART DATA PROCESSING (Confirmed Keys from Services) ---

      // 1. Sales Trend (Line Chart) - Keys: saleDate, totalAmount
      // --- 1: Group sales by day and sum totals ---
      const grouped = {};

      rawSales.forEach(s => {
        const d = new Date(s.saleDate);
        
        // Use YYYY-MM-DD as unique key
        const key = d.toISOString().split("T")[0];

        if (!grouped[key]) grouped[key] = 0;
        grouped[key] += s.totalAmount || 0;
      });

      // --- 2: Convert back to chart-ready array ---
      const trendData = Object.keys(grouped).map(key => {
        const d = new Date(key);
        return {
          date: key, // unique key for chart
          label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }), // pretty label
          total: grouped[key],
        };
      });



      // 2. Top Products (Bar Chart - Items) - Keys: [Product Name, Sum of Quantity]
      const topProductsData = rawTopProducts.map(item => {
        if (Array.isArray(item)) {
          const product = item[0]; // The product object
          const count = item[1];   // Total sold
          return {
            name: product.name || "Unknown",
            value: count || 0
          };
        }
        return { name: item.name || "Unknown", value: item.count || 0 };
      });



      // 3. Top Categories by Sales (Pie Chart) - Keys: categoryName, totalSold
      const topCategoriesData = rawTopCategories.map(item => ({
          name: item.categoryName || 'Unknown', // Confirmed key from CategoryService
          sales: item.totalSold || 0            // Confirmed key from CategoryService
      }));


      // 4. Avg Rating by Category (Rating Bar Chart) - Keys: categoryName, avgRating
      const ratingData = rawTopRatings.map(item => ({
          name: item.categoryName || 'Unknown', // Confirmed key from CategoryService
          value: item.avgRating || 0            // Confirmed key from CategoryService
      }));


      setCharts({
          salesTrend: trendData,
          topProducts: topProductsData,
          topCategories: topCategoriesData,
          ratings: ratingData,
      });

    } catch (err) {
      console.error("Dashboard Fetching Error:", err);
    } finally {
      setLoading(false);
    }
  };
  
  // Helper for KPI formatting
  const formatCurrency = (val) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  const KPICard = ({ title, value, icon: Icon, color, loading }) => {
    const colorClasses = {
      blue: { bg: '#1e3a8a', text: '#60a5fa' },
      purple: { bg: '#581c87', text: '#c084fc' },
      orange: { bg: '#78350f', text: '#fb923c' },
      emerald: { bg: '#064e3b', text: '#34d399' },
    };
    return (
      <div style={{
        backgroundColor: '#1a1a1a',
        borderRadius: '12px',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.3)',
        border: '1px solid #2a2a2a',
        padding: '16px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <p style={{ color: '#94a3b8', fontSize: '12px', fontWeight: '500', marginBottom: '4px' }}>{title}</p>
            {loading ? (
              <div style={{ height: '28px', width: '80px', backgroundColor: '#2a2a2a', borderRadius: '4px' }} className="animate-pulse"></div>
            ) : (
              <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#e2e8f0', margin: 0 }}>{value}</h3>
            )}
          </div>
          <div style={{
            padding: '10px',
            borderRadius: '8px',
            backgroundColor: colorClasses[color].bg
          }}>
            <Icon style={{ width: '16px', height: '16px', color: colorClasses[color].text }} />
          </div>
        </div>
      </div>
    );
  };

  const ChartContainer = ({ title, children, dataArray, chartId }) => (
    <div 
      style={{
        backgroundColor: '#1a1a1a',
        borderRadius: '12px',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.3)',
        border: '1px solid #2a2a2a',
        padding: '10px',
        position: 'relative',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
        transition: 'all 0.2s'
      }}
      onClick={() => setExpandedChart(chartId)}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = '#3B82F6';
        e.currentTarget.style.transform = 'scale(1.01)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = '#2a2a2a';
        e.currentTarget.style.transform = 'scale(1)';
      }}
    >
        <h3 style={{ fontWeight: 'bold', color: '#e2e8f0', marginBottom: '12px', fontSize: '14px' }}>{title}</h3>
        <div style={{ flex: 1, minHeight: 0 }}> 
            {loading ? (
                <div style={{
                  height: '100%',
                  width: '100%',
                  backgroundColor: '#2a2a2a',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  color: '#94a3b8'
                }} className="animate-pulse">Loading...</div>
            ) : dataArray && dataArray.length > 0 ? (
                children
            ) : (
                <NoDataOverlay chartName={title} />
            )}
        </div>
    </div>
  );

  return (
    <Box sx={{
      height: "100%",
      overflowY: "auto",
      backgroundColor: '#0a0a0a',
      padding: '16px'
    }}>
      {/* Header */}
      <div style={{
        backgroundColor: '#1a1a1a',
        borderRadius: '12px',
        border: '1px solid #2a2a2a',
        padding: '16px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            padding: '8px',
            backgroundColor: '#2563eb',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.3)'
          }}>
            <TrendingUp style={{ width: '24px', height: '24px', color: 'white' }} />
          </div>
          <h1 style={{
            fontSize: '20px',
            fontWeight: 'bold',
            color: '#e2e8f0',
            margin: 0
          }}>Sales Analytics</h1>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#2a2a2a',
            borderRadius: '8px',
            padding: '6px 12px',
            border: '1px solid #3a3a3a'
          }}>
            <Calendar style={{ width: '16px', height: '16px', color: '#94a3b8' }} />
            <select 
              value={dateRange} 
              onChange={(e) => setDateRange(e.target.value)}
              style={{
                backgroundColor: 'transparent',
                fontSize: '14px',
                color: '#e2e8f0',
                fontWeight: '500',
                padding: '2px 8px',
                border: 'none',
                outline: 'none',
                cursor: 'pointer',
                backgroundImage: 'linear-gradient(45deg, transparent 50%, #94a3b8 50%), linear-gradient(135deg, #94a3b8 50%, transparent 50%)',
                backgroundPosition: 'calc(100% - 8px) center, calc(100% - 4px) center',
                backgroundSize: '4px 4px, 4px 4px',
                backgroundRepeat: 'no-repeat',
                paddingRight: '20px'
              }}
            >
              <option value="7" style={{ backgroundColor: '#1a1a1a', color: '#e2e8f0' }}>Last 7 Days</option>
              <option value="30" style={{ backgroundColor: '#1a1a1a', color: '#e2e8f0' }}>Last 30 Days</option>
              <option value="90" style={{ backgroundColor: '#1a1a1a', color: '#e2e8f0' }}>Last 3 Months</option>
            </select>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#2a2a2a',
            borderRadius: '8px',
            padding: '6px 12px',
            border: '1px solid #3a3a3a'
          }}>
            <Layers style={{ width: '16px', height: '16px', color: '#94a3b8' }} />
            <select 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{
                backgroundColor: 'transparent',
                fontSize: '14px',
                color: '#e2e8f0',
                fontWeight: '500',
                padding: '2px 8px',
                border: 'none',
                outline: 'none',
                cursor: 'pointer',
                minWidth: '150px',
                backgroundImage: 'linear-gradient(45deg, transparent 50%, #94a3b8 50%), linear-gradient(135deg, #94a3b8 50%, transparent 50%)',
                backgroundPosition: 'calc(100% - 8px) center, calc(100% - 4px) center',
                backgroundSize: '4px 4px, 4px 4px',
                backgroundRepeat: 'no-repeat',
                paddingRight: '20px'
              }}
            >
              <option value="" style={{ backgroundColor: '#1a1a1a', color: '#e2e8f0' }}>Select Category</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id} style={{ backgroundColor: '#1a1a1a', color: '#e2e8f0' }}>{cat.name}</option>
              ))}
            </select>
          </div>
          
          <button 
            onClick={fetchData}
            style={{
              padding: '8px',
              backgroundColor: '#2a2a2a',
              border: '1px solid #3a3a3a',
              borderRadius: '8px',
              cursor: 'pointer',
              color: '#94a3b8',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#3a3a3a';
              e.currentTarget.style.color = '#e2e8f0';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#2a2a2a';
              e.currentTarget.style.color = '#94a3b8';
            }}
            title="Refresh Data"
          >
            <RefreshCcw style={{ width: '16px', height: '16px' }} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      }}>
        
        {/* KPI Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '12px'
        }}>
          <KPICard title="Total Revenue" value={formatCurrency(kpi.sales)} icon={DollarSign} color="blue" loading={loading} />
          <KPICard title="Total Products" value={kpi.products} icon={Package} color="purple" loading={loading} />
          <KPICard title="Total Users" value={kpi.users} icon={Users} color="orange" loading={loading} />
          <KPICard title="Active Categories" value={kpi.categories} icon={Layers} color="emerald" loading={loading} />
        </div>

        {/* Category Metrics Section */}
        {selectedCategory && (
          <div style={{
            backgroundColor: '#1a1a1a',
            borderRadius: '12px',
            border: '1px solid #2a2a2a',
            padding: '20px'
          }}>
            <h2 style={{
              color: '#e2e8f0',
              fontSize: '18px',
              fontWeight: 'bold',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <Layers style={{ width: '20px', height: '20px', color: '#3B82F6' }} />
              Category Metrics: {categories.find(c => c.id === parseInt(selectedCategory))?.name}
            </h2>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '16px',
              marginBottom: '16px'
            }}>
              {/* Average Price */}
              <div style={{
                backgroundColor: '#2a2a2a',
                borderRadius: '8px',
                padding: '16px',
                border: '1px solid #3a3a3a'
              }}>
                <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>Average Price</p>
                <p style={{ color: '#3B82F6', fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
                  {formatCurrency(categoryMetrics.averagePrice)}
                </p>
              </div>

              {/* Top Rated Product */}
              <div style={{
                backgroundColor: '#2a2a2a',
                borderRadius: '8px',
                padding: '16px',
                border: '1px solid #3a3a3a'
              }}>
                <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>Top Rated Product</p>
                <p style={{ 
                  color: '#F59E0B', 
                  fontSize: '14px', 
                  fontWeight: '600', 
                  margin: 0,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}>
                  {categoryMetrics.topRatedProduct}
                </p>
              </div>

              {/* Top Selling Product */}
              <div style={{
                backgroundColor: '#2a2a2a',
                borderRadius: '8px',
                padding: '16px',
                border: '1px solid #3a3a3a'
              }}>
                <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>Best Selling Product</p>
                <p style={{ 
                  color: '#10B981', 
                  fontSize: '14px', 
                  fontWeight: '600', 
                  margin: 0,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}>
                  {categoryMetrics.topSellingProduct}
                </p>
              </div>

              {/* Product Count */}
              <div style={{
                backgroundColor: '#2a2a2a',
                borderRadius: '8px',
                padding: '16px',
                border: '1px solid #3a3a3a'
              }}>
                <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>Number of Products</p>
                <p style={{ 
                  color: '#8B5CF6', 
                  fontSize: '24px', 
                  fontWeight: 'bold', 
                  margin: 0
                }}>
                  {categoryMetrics.productCount}
                </p>
              </div>
            </div>

            {/* Detailed Rating Distribution Chart */}
            {categoryMetrics.ratingDistribution.length > 0 && (
              <div style={{ height: '300px', width: '100%' }}>
                <ChartContainer title="Rating Distribution" dataArray={categoryMetrics.ratingDistribution}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryMetrics.ratingDistribution}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2a2a2a" />
                      <XAxis dataKey="rating" tick={{fontSize: 12, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                      <YAxis tick={{fontSize: 12, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '8px', color: '#e2e8f0' }} cursor={{fill: '#2a2a2a'}} />
                      <Bar dataKey="count" fill="#8B5CF6" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </div>
            )}
          </div>
        )}

        {/* Charts Row 1 */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: '16px',
          minHeight: '350px'
        }}>
          {/* Line Chart: Revenue Trends */}
          <div style={{ height: '100%', minHeight: '350px' }}>
            <ChartContainer title="Revenue Trends" dataArray={charts.salesTrend} chartId="revenue-trends">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts.salesTrend}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2a2a2a" />
                  <XAxis dataKey="label" tick={{fontSize: 12, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                  <YAxis tick={{fontSize: 12, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '8px', color: '#e2e8f0' }} />
                  <Line type="monotone" dataKey="total" stroke="#3B82F6" strokeWidth={3} dot={{r: 3}} activeDot={{r: 6}} />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>

          {/* Pie Chart: Sales by Category */}
          <div style={{ height: '100%', minHeight: '350px' }}>
            <ChartContainer title="Sales by Category" dataArray={charts.topCategories} chartId="sales-by-category">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.topCategories}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="sales"
                    nameKey="name"
                  >
                    {charts.topCategories.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '8px', color: '#e2e8f0' }} />
                  <Legend wrapperStyle={{ color: '#e2e8f0' }} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </div>

        {/* Charts Row 2 */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '16px',
          minHeight: '350px'
        }}>
          
          {/* Bar Chart: Top Selling Items */}
          <div style={{ height: '100%', minHeight: '350px' }}>
            <ChartContainer title="Top Selling Items" dataArray={charts.topProducts} chartId="top-selling">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.topProducts} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#2a2a2a" />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" width={120} tick={{fontSize: 12, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '8px', color: '#e2e8f0' }} cursor={{fill: 'transparent'}} />
                  <Bar dataKey="value" fill="#8B5CF6" radius={[0, 4, 4, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>

          {/* Bar Chart: Category Ratings */}
          <div style={{ height: '100%', minHeight: '350px' }}>
            <ChartContainer title="Avg Rating by Category" dataArray={charts.ratings} chartId="category-ratings">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.ratings}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2a2a2a" />
                  <XAxis dataKey="name" tick={{fontSize: 12, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 5]} hide />
                  <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '8px', color: '#e2e8f0' }} cursor={{fill: '#2a2a2a'}} />
                  <Bar dataKey="value" fill="#F59E0B" radius={[4, 4, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </div>

      </div>

      {/* Expanded Chart Modal */}
      {expandedChart && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.9)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '40px',
            backdropFilter: 'blur(4px)'
          }}
          onClick={() => setExpandedChart(null)}
        >
          <div 
            style={{
              backgroundColor: '#1a1a1a',
              borderRadius: '16px',
              border: '2px solid #3B82F6',
              padding: '24px',
              width: '90%',
              maxWidth: '1200px',
              height: '80vh',
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ color: '#e2e8f0', fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
                {expandedChart === 'revenue-trends' && 'Revenue Trends'}
                {expandedChart === 'sales-by-category' && 'Sales by Category'}
                {expandedChart === 'top-selling' && 'Top Selling Items'}
                {expandedChart === 'category-ratings' && 'Average Rating by Category'}
              </h2>
              <button
                onClick={() => setExpandedChart(null)}
                style={{
                  backgroundColor: '#2a2a2a',
                  border: '1px solid #3a3a3a',
                  borderRadius: '8px',
                  color: '#e2e8f0',
                  padding: '8px 16px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#3a3a3a';
                  e.target.style.color = '#3B82F6';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = '#2a2a2a';
                  e.target.style.color = '#e2e8f0';
                }}
              >
                ✕ Close
              </button>
            </div>

            <div style={{ flex: 1, minHeight: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                {expandedChart === 'revenue-trends' && (
                  <LineChart data={charts.salesTrend}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2a2a2a" />
                    <XAxis dataKey="label" tick={{fontSize: 14, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                    <YAxis tick={{fontSize: 14, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '8px', color: '#e2e8f0', fontSize: '14px' }} />
                    <Line type="monotone" dataKey="total" stroke="#3B82F6" strokeWidth={4} dot={{r: 5}} activeDot={{r: 8}} />
                  </LineChart>
                )}
                {expandedChart === 'sales-by-category' && (
                  <PieChart>
                    <Pie
                      data={charts.topCategories}
                      cx="50%"
                      cy="50%"
                      innerRadius={100}
                      outerRadius={200}
                      paddingAngle={5}
                      dataKey="sales"
                      nameKey="name"
                      label={(entry) => `${entry.name}: ${entry.sales.toFixed(2)}`}
                    >
                      {charts.topCategories.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '8px', color: '#e2e8f0' }} />
                    <Legend wrapperStyle={{ color: '#e2e8f0', fontSize: '14px' }} />
                  </PieChart>
                )}
                {expandedChart === 'top-selling' && (
                  <BarChart data={charts.topProducts} layout="vertical" margin={{ left: 150 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#2a2a2a" />
                    <XAxis type="number" tick={{fontSize: 14, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                    <YAxis dataKey="name" type="category" width={140} tick={{fontSize: 14, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '8px', color: '#e2e8f0' }} cursor={{fill: 'transparent'}} />
                    <Bar dataKey="value" fill="#8B5CF6" radius={[0, 8, 8, 0]} barSize={40} />
                  </BarChart>
                )}
                {expandedChart === 'category-ratings' && (
                  <BarChart data={charts.ratings}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2a2a2a" />
                    <XAxis dataKey="name" tick={{fontSize: 14, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 5]} tick={{fontSize: 14, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '8px', color: '#e2e8f0' }} cursor={{fill: '#2a2a2a'}} />
                    <Bar dataKey="value" fill="#F59E0B" radius={[8, 8, 0, 0]} barSize={60} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </Box>
  );
};

export default Dashboard;