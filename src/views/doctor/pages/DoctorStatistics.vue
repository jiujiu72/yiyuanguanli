<script setup>
import { ref, computed, onMounted } from 'vue'
import { 
  DataAnalysis, 
  UserFilled, 
  Document, 
  ChatDotRound,
  Money,
  TrendCharts,
  User,
  Calendar,
  Refresh,
  ArrowUp,
  ArrowDown
} from '@element-plus/icons-vue'
import { 
  getDoctorStatistics, 
  getSummaryStatistics,
  formatCurrency,
  formatNumber
} from '../../../utils/statisticsData'
import { getUserInfo } from '../../../utils/auth'

const currentDoctorId = ref(null)
const loading = ref(false)
const activePeriod = ref('monthly')

const doctorStats = computed(() => {
  return currentDoctorId.value ? getDoctorStatistics(currentDoctorId.value) : null
})

const summaryStats = computed(() => {
  return getSummaryStatistics()
})

const chartData = computed(() => {
  if (!doctorStats.value) return null
  
  const data = {
    monthly: doctorStats.value.monthlyData,
    weekly: doctorStats.value.weeklyData,
    daily: doctorStats.value.dailyData,
    income: doctorStats.value.incomeData,
    patientTrend: doctorStats.value.patientTrend
  }
  
  return data
})

const statsCards = computed(() => {
  if (!doctorStats.value) return []
  
  const monthlyData = doctorStats.value.monthlyData
  const currentMonth = monthlyData[monthlyData.length - 1] || {}
  const prevMonth = monthlyData[monthlyData.length - 2] || {}
  
  const incomeData = doctorStats.value.incomeData
  const currentIncome = incomeData[incomeData.length - 1] || {}
  
  return [
    {
      title: '总接诊患者',
      value: formatNumber(summaryStats.value.totalPatients),
      change: '+12.5%',
      trend: 'up',
      icon: UserFilled,
      color: '#409eff',
      bgColor: '#ecf5ff'
    },
    {
      title: '本月预约数',
      value: currentMonth.appointments || 0,
      change: prevMonth.appointments ? `${((currentMonth.appointments - prevMonth.appointments) / prevMonth.appointments * 100).toFixed(1)}%` : '0%',
      trend: currentMonth.appointments >= (prevMonth.appointments || 0) ? 'up' : 'down',
      icon: Document,
      color: '#67c23a',
      bgColor: '#f0f9eb'
    },
    {
      title: '本月问诊数',
      value: currentMonth.consultations || 0,
      change: prevMonth.consultations ? `${((currentMonth.consultations - prevMonth.consultations) / prevMonth.consultations * 100).toFixed(1)}%` : '0%',
      trend: currentMonth.consultations >= (prevMonth.consultations || 0) ? 'up' : 'down',
      icon: ChatDotRound,
      color: '#e6a23c',
      bgColor: '#fdf6ec'
    },
    {
      title: '本月收入',
      value: formatCurrency(currentIncome.totalIncome || 0),
      change: '+8.3%',
      trend: 'up',
      icon: Money,
      color: '#f56c6c',
      bgColor: '#fef0f0'
    }
  ]
})

const todayStats = computed(() => {
  return [
    {
      title: '今日接诊',
      value: summaryStats.value.todayPatients,
      unit: '人',
      icon: User,
      color: '#409eff'
    },
    {
      title: '今日收入',
      value: formatCurrency(summaryStats.value.todayRevenue),
      unit: '',
      icon: Money,
      color: '#67c23a'
    },
    {
      title: '待处理预约',
      value: summaryStats.value.pendingAppointments,
      unit: '个',
      icon: Calendar,
      color: '#e6a23c'
    },
    {
      title: '待处理问诊',
      value: summaryStats.value.pendingConsultations,
      unit: '个',
      icon: ChatDotRound,
      color: '#f56c6c'
    }
  ]
})

const handleRefresh = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('数据已刷新')
  }, 500)
}

onMounted(() => {
  const userInfo = getUserInfo()
  if (userInfo && userInfo.id) {
    currentDoctorId.value = userInfo.id
  }
})
</script>

<template>
  <div class="doctor-statistics-container">
    <div class="header">
      <div class="header-left">
        <h1 class="page-title">数据统计</h1>
        <p class="page-desc">查看您的业务数据和收入统计</p>
      </div>
      <div class="header-right">
        <el-radio-group v-model="activePeriod" size="small">
          <el-radio-button value="monthly">月度</el-radio-button>
          <el-radio-button value="weekly">周度</el-radio-button>
          <el-radio-button value="daily">日度</el-radio-button>
        </el-radio-group>
        <el-button type="primary" @click="handleRefresh" :loading="loading">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>
    
    <div class="stats-grid">
      <div 
        v-for="(stat, index) in statsCards" 
        :key="index" 
        class="stat-card"
      >
        <div class="stat-header">
          <div class="stat-icon" :style="{ backgroundColor: stat.bgColor }">
            <el-icon :size="24" :color="stat.color">
              <component :is="stat.icon" />
            </el-icon>
          </div>
          <div class="stat-change" :class="stat.trend">
            <el-icon v-if="stat.trend === 'up'"><ArrowUp /></el-icon>
            <el-icon v-else><ArrowDown /></el-icon>
            <span>{{ stat.change }}</span>
          </div>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-title">{{ stat.title }}</div>
        </div>
      </div>
    </div>
    
    <div class="today-stats">
      <div 
        v-for="(stat, index) in todayStats" 
        :key="index" 
        class="today-stat-item"
      >
        <div class="today-stat-icon" :style="{ backgroundColor: stat.color + '20' }">
          <el-icon :size="20" :color="stat.color">
            <component :is="stat.icon" />
          </el-icon>
        </div>
        <div class="today-stat-info">
          <div class="today-stat-value">
            {{ stat.value }}
            <span class="unit" v-if="stat.unit">{{ stat.unit }}</span>
          </div>
          <div class="today-stat-title">{{ stat.title }}</div>
        </div>
      </div>
    </div>
    
    <div class="charts-grid">
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <div class="card-title">
              <el-icon><TrendCharts /></el-icon>
              接诊趋势
            </div>
          </div>
        </template>
        <div class="chart-placeholder">
          <div class="placeholder-content">
            <el-icon :size="48" color="#c0c4cc"><DataAnalysis /></el-icon>
            <p class="placeholder-text">图表数据加载中...</p>
            <p class="placeholder-desc">集成 ECharts 后将显示完整图表</p>
          </div>
          
          <div v-if="chartData" class="mock-chart">
            <div class="chart-x-axis">
              <span 
                v-for="(item, index) in (activePeriod === 'monthly' ? chartData.monthly : activePeriod === 'weekly' ? chartData.weekly : chartData.daily).slice(0, 12)" 
                :key="index"
                class="x-label"
              >
                {{ item.month || item.week || item.hour }}
              </span>
            </div>
            <div class="chart-bars">
              <div 
                v-for="(item, index) in (activePeriod === 'monthly' ? chartData.monthly : activePeriod === 'weekly' ? chartData.weekly : chartData.daily).slice(0, 12)" 
                :key="index"
                class="bar-group"
              >
                <div class="bar-wrapper">
                  <div 
                    class="bar bar-appointments" 
                    :style="{ height: `${Math.min((item.appointments || 0) / 200 * 100, 100)}%` }"
                  >
                    <span class="bar-value">{{ item.appointments || 0 }}</span>
                  </div>
                </div>
                <div class="bar-wrapper">
                  <div 
                    class="bar bar-consultations" 
                    :style="{ height: `${Math.min((item.consultations || 0) / 50 * 100, 80)}%` }"
                  >
                    <span class="bar-value">{{ item.consultations || 0 }}</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="chart-legend">
              <div class="legend-item">
                <div class="legend-color appointments"></div>
                <span>预约数</span>
              </div>
              <div class="legend-item">
                <div class="legend-color consultations"></div>
                <span>问诊数</span>
              </div>
            </div>
          </div>
        </div>
      </el-card>
      
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <div class="card-title">
              <el-icon><Money /></el-icon>
              收入统计
            </div>
          </div>
        </template>
        <div class="chart-placeholder">
          <div v-if="chartData" class="income-chart">
            <div class="income-stats">
              <div 
                v-for="(item, index) in chartData.income.slice(-6)" 
                :key="index"
                class="income-item"
              >
                <div class="income-month">{{ item.month }}</div>
                <div class="income-bars">
                  <div class="income-bar-wrapper">
                    <div 
                      class="income-bar appointment"
                      :style="{ width: `${(item.appointmentIncome / Math.max(...chartData.income.map(i => i.totalIncome)) * 100)}%` }"
                    >
                      <span class="income-value">{{ formatNumber(item.appointmentIncome) }}</span>
                    </div>
                  </div>
                  <div class="income-bar-wrapper">
                    <div 
                      class="income-bar consultation"
                      :style="{ width: `${(item.consultationIncome / Math.max(...chartData.income.map(i => i.totalIncome)) * 100)}%` }"
                    >
                      <span class="income-value">{{ formatNumber(item.consultationIncome) }}</span>
                    </div>
                  </div>
                </div>
                <div class="income-total">
                  总计：{{ formatCurrency(item.totalIncome) }}
                </div>
              </div>
            </div>
            <div class="income-legend">
              <div class="legend-item">
                <div class="legend-color appointment"></div>
                <span>预约收入</span>
              </div>
              <div class="legend-item">
                <div class="legend-color consultation"></div>
                <span>问诊收入</span>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>
    
    <div class="charts-grid">
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <div class="card-title">
              <el-icon><UserFilled /></el-icon>
              患者趋势
            </div>
          </div>
        </template>
        <div v-if="chartData" class="patient-trend-chart">
          <div class="trend-lines">
            <div class="trend-axis">
              <div 
                v-for="(item, index) in chartData.patientTrend" 
                :key="index"
                class="axis-label"
              >
                {{ item.date }}
              </div>
            </div>
            <div class="trend-bars">
              <div 
                v-for="(item, index) in chartData.patientTrend" 
                :key="index"
                class="trend-bar-group"
              >
                <div class="trend-bar-wrapper">
                  <div 
                    class="trend-bar new"
                    :style="{ height: `${item.newPatients / 30 * 100}%` }"
                  >
                    <span class="trend-value">{{ item.newPatients }}</span>
                  </div>
                </div>
                <div class="trend-bar-wrapper">
                  <div 
                    class="trend-bar return"
                    :style="{ height: `${item.returnPatients / 30 * 100}%` }"
                  >
                    <span class="trend-value">{{ item.returnPatients }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="trend-legend">
            <div class="legend-item">
              <div class="legend-color new"></div>
              <span>新患者</span>
            </div>
            <div class="legend-item">
              <div class="legend-color return"></div>
              <span>复诊患者</span>
            </div>
          </div>
        </div>
      </el-card>
      
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <div class="card-title">
              <el-icon><DataAnalysis /></el-icon>
              科室对比
            </div>
          </div>
        </template>
        <div v-if="chartData" class="department-comparison">
          <el-table :data="chartData.departmentComparison" stripe size="small">
            <el-table-column prop="department" label="科室" width="100" />
            <el-table-column prop="totalPatients" label="接诊数">
              <template #default="{ row }">
                <div class="comparison-bar">
                  <div 
                    class="bar-fill"
                    :style="{ width: `${(row.totalPatients / Math.max(...chartData.departmentComparison.map(d => d.totalPatients)) * 100)}%` }"
                  ></div>
                  <span class="bar-text">{{ row.totalPatients }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="totalRevenue" label="收入">
              <template #default="{ row }">
                {{ formatCurrency(row.totalRevenue) }}
              </template>
            </el-table-column>
            <el-table-column prop="avgSatisfaction" label="满意度">
              <template #default="{ row }">
                <el-rate 
                  v-model="row.avgSatisfaction" 
                  disabled 
                  show-text 
                  :text-color="'#606266'"
                  size="small"
                />
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-card>
    </div>
    
    <el-card class="details-card">
      <template #header>
        <div class="card-header">
          <div class="card-title">
            <el-icon><Document /></el-icon>
            月度业务详情
          </div>
        </div>
      </template>
      <div v-if="chartData" class="details-table">
        <el-table :data="chartData.monthlyData.slice(-6)" stripe>
          <el-table-column prop="month" label="月份" width="80" />
          <el-table-column prop="appointments" label="预约数">
            <template #default="{ row }">
              <span class="stat-number">{{ row.appointments }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="consultations" label="问诊数">
            <template #default="{ row }">
              <span class="stat-number consultations">{{ row.consultations }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="completed" label="已完成">
            <template #default="{ row }">
              <el-tag type="success" size="small">{{ row.completed }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="cancelled" label="已取消">
            <template #default="{ row }">
              <el-tag type="info" size="small">{{ row.cancelled }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="完成率">
            <template #default="{ row }">
              <el-progress 
                :percentage="row.appointments ? Math.round((row.completed / row.appointments) * 100) : 0" 
                :stroke-width="10"
              />
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.doctor-statistics-container {
  min-height: 100vh;
  background: #f5f7fa;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-left {
  display: flex;
  flex-direction: column;
}

.page-title {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 8px 0;
}

.page-desc {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.header-right {
  display: flex;
  gap: 12px;
  align-items: center;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.stat-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-change {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 15px;
}

.stat-change.up {
  color: #67c23a;
  background: #f0f9eb;
}

.stat-change.down {
  color: #f56c6c;
  background: #fef0f0;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 4px;
}

.stat-title {
  font-size: 14px;
  color: #909399;
}

.today-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.today-stat-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.today-stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.today-stat-info {
  flex: 1;
}

.today-stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 4px;
}

.today-stat-value .unit {
  font-size: 14px;
  font-weight: normal;
  color: #909399;
  margin-left: 4px;
}

.today-stat-title {
  font-size: 13px;
  color: #909399;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.chart-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.chart-placeholder {
  height: 300px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.placeholder-content {
  text-align: center;
}

.placeholder-text {
  font-size: 14px;
  color: #909399;
  margin-top: 12px;
  margin-bottom: 4px;
}

.placeholder-desc {
  font-size: 12px;
  color: #c0c4cc;
}

.mock-chart {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 20px 0;
}

.chart-x-axis {
  display: flex;
  justify-content: space-around;
  margin-bottom: 10px;
}

.x-label {
  font-size: 12px;
  color: #909399;
}

.chart-bars {
  flex: 1;
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  min-height: 200px;
  padding: 0 10px;
}

.bar-group {
  display: flex;
  gap: 6px;
  align-items: flex-end;
  height: 100%;
}

.bar-wrapper {
  width: 24px;
  display: flex;
  align-items: flex-end;
  height: 100%;
}

.bar {
  width: 100%;
  border-radius: 4px 4px 0 0;
  position: relative;
  transition: all 0.3s ease;
}

.bar:hover {
  opacity: 0.8;
}

.bar-appointments {
  background: linear-gradient(180deg, #409eff 0%, #66b1ff 100%);
}

.bar-consultations {
  background: linear-gradient(180deg, #67c23a 0%, #85ce61 100%);
}

.bar-value {
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 11px;
  color: #606266;
  white-space: nowrap;
}

.chart-legend {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-top: 16px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #606266;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

.legend-color.appointments {
  background: #409eff;
}

.legend-color.consultations {
  background: #67c23a;
}

.legend-color.appointment {
  background: #409eff;
}

.legend-color.consultation {
  background: #67c23a;
}

.legend-color.new {
  background: #e6a23c;
}

.legend-color.return {
  background: #909399;
}

.income-chart {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 10px 0;
}

.income-stats {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.income-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.income-month {
  font-size: 13px;
  font-weight: 600;
  color: #606266;
  width: 40px;
}

.income-bars {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.income-bar-wrapper {
  height: 20px;
  display: flex;
  align-items: center;
}

.income-bar {
  height: 16px;
  border-radius: 0 4px 4px 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 8px;
  min-width: 40px;
  position: relative;
}

.income-bar.appointment {
  background: linear-gradient(90deg, #409eff 0%, #66b1ff 100%);
}

.income-bar.consultation {
  background: linear-gradient(90deg, #67c23a 0%, #85ce61 100%);
}

.income-value {
  font-size: 11px;
  color: #ffffff;
  font-weight: 600;
}

.income-total {
  font-size: 12px;
  color: #909399;
  margin-left: 40px;
}

.income-legend {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-top: 16px;
}

.patient-trend-chart {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 20px 0;
}

.trend-lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 200px;
}

.trend-axis {
  display: flex;
  justify-content: space-around;
  margin-bottom: 10px;
}

.axis-label {
  font-size: 12px;
  color: #909399;
}

.trend-bars {
  flex: 1;
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  padding: 0 10px;
}

.trend-bar-group {
  display: flex;
  gap: 6px;
  align-items: flex-end;
  height: 100%;
}

.trend-bar-wrapper {
  width: 24px;
  display: flex;
  align-items: flex-end;
  height: 100%;
}

.trend-bar {
  width: 100%;
  border-radius: 4px 4px 0 0;
  position: relative;
  transition: all 0.3s ease;
}

.trend-bar.new {
  background: linear-gradient(180deg, #e6a23c 0%, #f0b429 100%);
}

.trend-bar.return {
  background: linear-gradient(180deg, #909399 0%, #a6a9ad 100%);
}

.trend-value {
  position: absolute;
  top: -18px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 11px;
  color: #606266;
  white-space: nowrap;
}

.trend-legend {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-top: 16px;
}

.department-comparison {
  width: 100%;
  height: 100%;
}

.comparison-bar {
  position: relative;
  height: 24px;
  background: #f5f7fa;
  border-radius: 4px;
  overflow: hidden;
  display: flex;
  align-items: center;
}

.bar-fill {
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  background: linear-gradient(90deg, #409eff 0%, #66b1ff 100%);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.bar-text {
  position: relative;
  z-index: 1;
  padding-left: 8px;
  font-size: 13px;
  font-weight: 600;
  color: #303133;
}

.details-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.details-table {
  width: 100%;
}

.stat-number {
  font-weight: 600;
  color: #409eff;
}

.stat-number.consultations {
  color: #67c23a;
}

@media (max-width: 1200px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .header-right {
    width: 100%;
    flex-direction: column;
  }
  
  .header-right .el-radio-group {
    width: 100%;
  }
  
  .header-right .el-button {
    width: 100%;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stat-card {
    padding: 16px;
  }
  
  .stat-icon {
    width: 40px;
    height: 40px;
  }
  
  .stat-value {
    font-size: 24px;
  }
  
  .today-stats {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .charts-grid {
    grid-template-columns: 1fr;
  }
  
  .mock-chart {
    overflow-x: auto;
  }
  
  .chart-bars {
    min-width: 600px;
  }
}
</style>
