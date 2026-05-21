/**
 * ==========================================================================
 * BLUEHORIZON BUDGET TRACKER - CHARTS MANAGER
 * Handles initializing and updating Chart.js instances.
 * ==========================================================================
 */

// Keep references to active chart instances to prevent canvas reuse errors
let categoryChartInstance = null;
let monthlyChartInstance = null;
let ratioChartInstance = null;

// Category color mappings (aligns with badge styles in style.css)
const categoryColors = {
  food: '#ffb74d',          // Food: Warm Orange
  travel: '#4fc3f7',        // Travel: Light Blue
  shopping: '#b39ddb',      // Shopping: Soft Purple
  bills: '#e57373',         // Bills: Soft Red
  entertainment: '#f48fb1',  // Entertainment: Pink
  other: '#90a4ae'          // Other: Blue Grey
};

// Global Chart configurations
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.color = '#64748b';
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.legend.labels.boxWidth = 8;
Chart.defaults.plugins.legend.labels.padding = 15;

/**
 * Update all three charts on the dashboard using current transaction data
 * @param {Array} transactions - Array of transaction objects
 */
function updateDashboardCharts(transactions) {
  const expenses = transactions.filter(t => t.type === 'expense');
  const incomes = transactions.filter(t => t.type === 'income');
  
  updateCategoryChart(expenses);
  updateMonthlyChart(expenses);
  updateRatioChart(incomes, expenses);
}

/**
 * 1. Category Expense Doughnut Chart
 */
function updateCategoryChart(expenses) {
  const ctx = document.getElementById('categoryChart').getContext('2d');
  
  // Define base categories
  const categories = ['food', 'travel', 'shopping', 'bills', 'entertainment', 'other'];
  
  // Aggregate expenses
  const categoryTotals = {};
  categories.forEach(cat => categoryTotals[cat] = 0);
  
  expenses.forEach(exp => {
    const cat = exp.category.toLowerCase();
    if (categories.includes(cat)) {
      categoryTotals[cat] += parseFloat(exp.amount);
    } else {
      categoryTotals['other'] += parseFloat(exp.amount);
    }
  });

  const labels = categories.map(cat => cat.charAt(0).toUpperCase() + cat.slice(1));
  const data = categories.map(cat => categoryTotals[cat]);
  const backgroundColors = categories.map(cat => categoryColors[cat]);

  // Clean old chart instance
  if (categoryChartInstance) {
    categoryChartInstance.destroy();
  }

  // Check if there is data to display
  const hasData = data.reduce((a, b) => a + b, 0) > 0;
  if (!hasData) {
    // Render an empty helper doughnut chart
    categoryChartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['No Data'],
        datasets: [{
          data: [1],
          backgroundColor: ['#e2e8f0'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false }
        }
      }
    });
    return;
  }

  categoryChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: backgroundColors,
        borderWidth: 2,
        borderColor: '#ffffff',
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            font: { size: 11, weight: 500 }
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const value = context.raw;
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = Math.round((value / total) * 100);
              return ` $${value.toFixed(2)} (${percentage}%)`;
            }
          }
        }
      }
    }
  });
}

/**
 * 2. Monthly Expenses Bar Chart (Trailing 6 Months)
 */
function updateMonthlyChart(expenses) {
  const ctx = document.getElementById('monthlyChart').getContext('2d');
  
  // Calculate trailing 6 months
  const monthsData = [];
  const monthLabels = [];
  const currentDate = new Date();
  
  for (let i = 5; i >= 0; i--) {
    const d = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
    const label = d.toLocaleString('default', { month: 'short', year: '2-digit' });
    monthLabels.push(label);
    monthsData.push({
      year: d.getFullYear(),
      month: d.getMonth(), // 0-indexed
      total: 0
    });
  }

  // Map expenses to months
  expenses.forEach(exp => {
    const expDate = new Date(exp.date);
    const expYear = expDate.getFullYear();
    const expMonth = expDate.getMonth();
    
    // Find matching month container
    const match = monthsData.find(m => m.year === expYear && m.month === expMonth);
    if (match) {
      match.total += parseFloat(exp.amount);
    }
  });

  const chartData = monthsData.map(m => m.total);

  if (monthlyChartInstance) {
    monthlyChartInstance.destroy();
  }

  monthlyChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: monthLabels,
      datasets: [{
        label: 'Expenses',
        data: chartData,
        backgroundColor: 'rgba(37, 99, 235, 0.85)',
        hoverBackgroundColor: 'rgba(29, 78, 216, 1)',
        borderRadius: 6,
        borderWidth: 0,
        barThickness: 24
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function(context) {
              return ` Spend: $${context.raw.toFixed(2)}`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false }
        },
        y: {
          grid: { color: '#f1f5f9' },
          border: { display: false },
          ticks: {
            callback: function(value) {
              return '$' + value;
            }
          }
        }
      }
    }
  });
}

/**
 * 3. Income vs Expense Doughnut Chart
 */
function updateRatioChart(incomes, expenses) {
  const ctx = document.getElementById('ratioChart').getContext('2d');
  
  const totalIncome = incomes.reduce((sum, t) => sum + parseFloat(t.amount), 0);
  const totalExpense = expenses.reduce((sum, t) => sum + parseFloat(t.amount), 0);

  if (ratioChartInstance) {
    ratioChartInstance.destroy();
  }

  // If no transactions exist, render helper chart
  if (totalIncome === 0 && totalExpense === 0) {
    ratioChartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['No Transactions'],
        datasets: [{
          data: [1],
          backgroundColor: ['#e2e8f0'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false }
        }
      }
    });
    return;
  }

  ratioChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Income', 'Expense'],
      datasets: [{
        data: [totalIncome, totalExpense],
        backgroundColor: ['#10b981', '#ef4444'], // Success green, danger red
        borderWidth: 2,
        borderColor: '#ffffff',
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            font: { size: 11, weight: 500 }
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const value = context.raw;
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
              return ` $${value.toFixed(2)} (${percentage}%)`;
            }
          }
        }
      }
    }
  });
}
