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
  ArrowDown,
  MedicineBox,
  PieChart,
  Timer,
  DatePicker
} from '@element-plus/icons-vue'
import { 
  getOverviewStats,
  getUserGrowthData,
  getAppointmentTrendData,
  getRevenueTrendData,
  getDepartmentDistribution,
  getDoctorPerformance,
  getPatientAgeDistribution,
  getVisitTypeDistribution,
  getHourlyTraffic,
  getWeeklyPattern,
  formatCurrency,
  formatNumber,
  calculateGrowthRate
} from '../../../utils/adminStatisticsData'

const loading = ref(false)
const activePeriod = ref('monthly')

const overviewStats = computed(() => {
  const stats = getOverviewStats()
  return [
    {
      title: '总用户数',
      value: formatNumber(stats.totalUsers),
      change: '+12.5%',
      trend: 'up',
      icon: UserFilled,
      color: '#409eff',
      bgColor: '#ecf5ff'
    },
    {
      title: '医生总数',
      value: formatNumber(stats.totalDoctors),
      change: '+5.3%',
      trend: 'up',
      icon: User,
      color: '#67c23a',
      bgColor: '#f0f9eb'
    },
    {
      title: '总预约数',
      value: formatNumber(stats.totalAppointments),
      change: '+8.7%',
      trend: 'up',
      icon: Document,
      color: '#e6a23c',
      bgColor: '#fdf6ec'
    },
    {
      title: '总收入',
      value: formatCurrency(stats.totalRevenue),
      change: '+15.2%',
      trend: 'up',
      icon: Money,
      color: '#f56c6c',
      bgColor: '#fef0f0'
    }
  ]
})

const todayStats = computed(() => {
  const stats = getOverviewStats()
  return [
    {
      title: '今日预约',
      value: stats.todayAppointments,
      unit: '个',
      icon: Calendar,
      color: '#409eff'
    },
    {
      title: '今日问诊',
      value: stats.todayConsultations,
      unit: '个',
      icon: ChatDotRound,
      color: '#67c23a'
    },
    {
      title: '今日收入',
      value: formatCurrency(stats.todayRevenue),
      unit: '',
      icon: Money,
      color: '#e6a23c'
    }
  ]
})

const userGrowthData = computed(() => getUserGrowthData())
const appointmentTrendData = computed(() => getAppointmentTrendData())
const revenueTrendData = computed(() => getRevenueTrendData())
const departmentDistribution = computed(() => getDepartmentDistribution())
const doctorPerformance = computed(() => getDoctorPerformance())
const patientAgeDistribution = computed(() => getPatientAgeDistribution())
const visitTypeDistribution = computed(() => getVisitTypeDistribution())
const hourlyTraffic = computed(() => getHourlyTraffic())
const weeklyPattern = computed(() => getWeeklyPattern())

const handleRefresh = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('数据已刷新')
  }, 500)
}

const getMaxValue = (array, key) => {
  return Math.max(...array.map(item => item[key]))
}
</script>

<template>
  <div class="admin-statistics-container">
    <div class="header">
      <div class="header-left">
        <h1 class="page-title">数据统计</h1>
        <p class="page-desc">医院运营数据可视化分析</p>
      </div>
      <div class="header-right">
        <el-radio-group v-model="activePeriod" size="small">
          <el-radio-button value="daily">日</el-radio-button>
          <el-radio-button value="weekly">周</el-radio-button>
          <el-radio-button value="monthly">月</el-radio-button>
          <el-radio-button value="yearly">年</el-radio-button>
        </el-radio-group>
        <el-button type="primary" @click="handleRefresh" :loading="loading">
          <el-icon><Refresh /></el-icon>
          刷新数据
        </el-button>
      </div>
    </div>
    
    <div class="overview-grid">
      <div 
        v-for="(stat, index) in overviewStats" 
        :key="index" 
        class="overview-card"
      >
        <div class="card-header">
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
        <div class="card-body">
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
      <el-card class="chart-card wide-card">
        <template #header>
          <div class="card-header">
            <div class="card-title">
              <el-icon><TrendCharts /></el-icon>
              用户增长趋势
            </div>
          </div>
        </template>
        <div class="chart-content">
          <div class="mock-line-chart">
            <div class="chart-lines">
              <div class="chart-y-axis">
                <span 
                  v-for="i in 5" 
                  :key="i"
                  class="y-label"
                >
                  {{ Math.floor((getMaxValue(userGrowthData, 'totalUsers') / 5) * (6 - i)) }}
                </span>
              </div>
              <div class="chart-main">
                <div class="chart-grid">
                  <div 
                    v-for="i in 5" 
                    :key="i"
                    class="grid-line"
                    :style="{ bottom: `${(i - 1) * 25}%` }"
                  ></div>
                </div>
                <div class="chart-bars-area">
                  <div 
                    v-for="(item, index) in userGrowthData.slice(-12)" 
                    :key="index"
                    class="bar-column"
                  >
                    <div class="bar-wrapper">
                      <div 
                        class="bar bar-total"
                        :style="{ height: `${(item.totalUsers / getMaxValue(userGrowthData, 'totalUsers')) * 80}%` }"
                      >
                        <span class="bar-value">{{ formatNumber(item.totalUsers) }}</span>
                      </div>
                      <div 
                        class="bar bar-active"
                        :style="{ height: `${(item.activeUsers / getMaxValue(userGrowthData, 'totalUsers')) * 80}%` }"
                      ></div>
                      <div 
                        class="bar bar-new"
                        :style="{ height: `${(item.newUsers / getMaxValue(userGrowthData, 'totalUsers')) * 80}%` }"
                      ></div>
                    </div>
                    <div class="bar-label">{{ item.month }}</div>
                  </div>
                </div>
              </div>
            </div>
            <div class="chart-legend">
              <div class="legend-item">
                <div class="legend-color total"></div>
                <span>总用户</span>
              </div>
              <div class="legend-item">
                <div class="legend-color active"></div>
                <span>活跃用户</span>
              </div>
              <div class="legend-item">
                <div class="legend-color new"></div>
                <span>新增用户</span>
              </div>
            </div>
          </div>
        </div>
      </el-card>
      
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <div class="card-title">
              <el-icon><Document /></el-icon>
              预约趋势
            </div>
          </div>
        </template>
        <div class="chart-content">
          <div class="mock-chart">
            <div class="chart-bars">
              <div 
                v-for="(item, index) in appointmentTrendData.slice(-6)" 
                :key="index"
                class="bar-group"
              >
                <div class="bar-wrapper">
                  <div 
                    class="bar bar-completed"
                    :style="{ height: `${(item.completed / getMaxValue(appointmentTrendData, 'appointments')) * 100}%` }"
                  >
                    <span class="bar-value">{{ item.completed }}</span>
                  </div>
                </div>
                <div class="bar-wrapper">
                  <div 
                    class="bar bar-cancelled"
                    :style="{ height: `${(item.cancelled / getMaxValue(appointmentTrendData, 'appointments')) * 100}%` }"
                  >
                    <span class="bar-value">{{ item.cancelled }}</span>
                  </div>
                </div>
                <div class="bar-label">{{ item.month }}</div>
              </div>
            </div>
            <div class="chart-legend">
              <div class="legend-item">
                <div class="legend-color completed"></div>
                <span>已完成</span>
              </div>
              <div class="legend-item">
                <div class="legend-color cancelled"></div>
                <span>已取消</span>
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
              收入趋势
            </div>
          </div>
        </template>
        <div class="chart-content">
          <div class="mock-chart">
            <div class="chart-bars">
              <div 
                v-for="(item, index) in revenueTrendData.slice(-6)" 
                :key="index"
                class="bar-group"
              >
                <div class="bar-wrapper">
                  <div 
                    class="bar bar-revenue"
                    :style="{ height: `${(item.totalRevenue / getMaxValue(revenueTrendData, 'totalRevenue')) * 100}%` }"
                  >
                    <span class="bar-value">{{ formatNumber(item.totalRevenue) }}</span>
                  </div>
                </div>
                <div class="bar-label">{{ item.month }}</div>
              </div>
            </div>
            <div class="chart-legend">
              <div class="legend-item">
                <div class="legend-color revenue"></div>
                <span>总收入</span>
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
              <el-icon><MedicineBox /></el-icon>
              科室分布
            </div>
          </div>
        </template>
        <div class="chart-content">
          <el-table :data="departmentDistribution" stripe size="small">
            <el-table-column prop="department" label="科室" width="80" />
            <el-table-column prop="appointments" label="预约数" width="80">
              <template #default="{ row }">
                <span class="stat-number">{{ row.appointments }}</span>
              </template>
            </el-table-column>
            <el-table-column label="占比" width="150">
              <template #default="{ row }">
                <el-progress 
                  :percentage="Math.round((row.appointments / getMaxValue(departmentDistribution, 'appointments')) * 100)" 
                  :stroke-width="10"
                />
              </template>
            </el-table-column>
            <el-table-column prop="revenue" label="收入">
              <template #default="{ row }">
                {{ formatCurrency(row.revenue) }}
              </template>
            </el-table-column>
            <el-table-column prop="satisfaction" label="满意度" width="120">
              <template #default="{ row }">
                <el-rate 
                  v-model="row.satisfaction" 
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
      
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <div class="card-title">
              <el-icon><User /></el-icon>
              医生绩效排名
            </div>
          </div>
        </template>
        <div class="chart-content">
          <el-table :data="doctorPerformance" stripe size="small">
            <el-table-column type="index" label="排名" width="50">
              <template #default="{ $index }">
                <el-tag 
                  :type="$index < 3 ? 'warning' : 'info'" 
                  size="small"
                >
                  {{ $index + 1 }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="医生" width="80" />
            <el-table-column prop="department" label="科室" width="80" />
            <el-table-column prop="appointments" label="预约数" width="70" />
            <el-table-column prop="consultations" label="问诊数" width="70" />
            <el-table-column prop="revenue" label="收入">
              <template #default="{ row }">
                {{ formatCurrency(row.revenue) }}
              </template>
            </el-table-column>
            <el-table-column prop="avgRating" label="评分" width="100">
              <template #default="{ row }">
                <el-rate 
                  v-model="row.avgRating" 
                  disabled 
                  show-score
                  size="small"
                />
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-card>
    </div>
    
    <div class="charts-grid">
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <div class="card-title">
              <el-icon><PieChart /></el-icon>
              患者年龄分布
            </div>
          </div>
        </template>
        <div class="chart-content">
          <div class="distribution-chart">
            <div 
              v-for="(item, index) in patientAgeDistribution" 
              :key="index"
              class="distribution-item"
            >
              <div class="distribution-info">
                <span class="age-group">{{ item.age }}</span>
                <span class="count">{{ item.count }}人</span>
                <span class="percentage">{{ item.percentage }}%</span>
              </div>
              <div class="distribution-bar-wrapper">
                <div 
                  class="distribution-bar"
                  :style="{ width: `${item.percentage}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </el-card>
      
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <div class="card-title">
              <el-icon><Calendar /></el-icon>
              就诊类型分布
            </div>
          </div>
        </template>
        <div class="chart-content">
          <div class="distribution-chart">
            <div 
              v-for="(item, index) in visitTypeDistribution" 
              :key="index"
              class="distribution-item"
            >
              <div class="distribution-info">
                <span class="age-group">{{ item.type }}</span>
                <span class="count">{{ item.count }}次</span>
                <span class="percentage">{{ item.percentage }}%</span>
              </div>
              <div class="distribution-bar-wrapper">
                <div 
                  class="distribution-bar visit-type"
                  :style="{ width: `${item.percentage}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </el-card>
      
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <div class="card-title">
              <el-icon><Timer /></el-icon>
              时段流量分析
            </div>
          </div>
        </template>
        <div class="chart-content">
          <div class="hourly-chart">
            <div class="chart-bars">
              <div 
                v-for="(item, index) in hourlyTraffic" 
                :key="index"
                class="bar-column"
              >
                <div class="bar-wrapper">
                  <div 
                    class="bar bar-checkin"
                    :style="{ height: `${(item.checkIns / getMaxValue(hourlyTraffic, 'checkIns')) * 100}%` }"
                  ></div>
                </div>
                <div class="bar-label">{{ item.hour }}</div>
              </div>
            </div>
            <div class="chart-legend">
              <div class="legend-item">
                <div class="legend-color checkin"></div>
                <span>接诊量</span>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>
    
    <el-card class="chart-card wide-card">
      <template #header>
        <div class="card-header">
          <div class="card-title">
            <el-icon><DatePicker /></el-icon>
            周度运营模式
          </div>
        </div>
      </template>
      <div class="chart-content">
        <el-table :data="weeklyPattern" stripe>
          <el-table-column prop="day" label="星期" width="80" />
          <el-table-column prop="appointments" label="预约数" width="100">
            <template #default="{ row }">
              <span class="stat-number appointments">{{ row.appointments }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="consultations" label="问诊数" width="100">
            <template #default="{ row }">
              <span class="stat-number consultations">{{ row.consultations }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="revenue" label="收入">
            <template #default="{ row }">
              {{ formatCurrency(row.revenue) }}
            </template>
          </el-table-column>
          <el-table-column label="预约趋势" min-width="200">
            <template #default="{ row }">
              <el-progress 
                :percentage="Math.round((row.appointments / getMaxValue(weeklyPattern, 'appointments')) * 100)" 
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
.admin-statistics-container {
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

.overview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.overview-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.overview-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.card-header {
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

.card-body {
  display: flex;
  flex-direction: column;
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

.wide-card {
  grid-column: span 2;
}

.chart-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.chart-content {
  min-height: 250px;
}

.mock-line-chart {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.chart-lines {
  flex: 1;
  display: flex;
  min-height: 220px;
}

.chart-y-axis {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding-right: 10px;
  width: 60px;
}

.y-label {
  font-size: 11px;
  color: #909399;
  text-align: right;
}

.chart-main {
  flex: 1;
  position: relative;
  display: flex;
  flex-direction: column;
}

.chart-grid {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.grid-line {
  position: absolute;
  left: 0;
  right: 0;
  height: 1px;
  background: #f0f0f0;
}

.chart-bars-area {
  flex: 1;
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  padding: 0 10px;
  min-height: 200px;
}

.bar-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  height: 100%;
}

.bar-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 100%;
}

.bar {
  width: 20px;
  border-radius: 4px 4px 0 0;
  position: relative;
  transition: all 0.3s ease;
}

.bar:hover {
  opacity: 0.8;
}

.bar-total {
  background: linear-gradient(180deg, #409eff 0%, #66b1ff 100%);
}

.bar-active {
  background: linear-gradient(180deg, #67c23a 0%, #85ce61 100%);
}

.bar-new {
  background: linear-gradient(180deg, #e6a23c 0%, #f0b429 100%);
}

.bar-completed {
  background: linear-gradient(180deg, #409eff 0%, #66b1ff 100%);
}

.bar-cancelled {
  background: linear-gradient(180deg, #909399 0%, #a6a9ad 100%);
}

.bar-revenue {
  background: linear-gradient(180deg, #f56c6c 0%, #f78989 100%);
}

.bar-checkin {
  background: linear-gradient(180deg, #409eff 0%, #66b1ff 100%);
}

.bar-value {
  position: absolute;
  top: -18px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 10px;
  color: #606266;
  white-space: nowrap;
}

.bar-label {
  font-size: 11px;
  color: #909399;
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

.legend-color.total {
  background: #409eff;
}

.legend-color.active {
  background: #67c23a;
}

.legend-color.new {
  background: #e6a23c;
}

.legend-color.completed {
  background: #409eff;
}

.legend-color.cancelled {
  background: #909399;
}

.legend-color.revenue {
  background: #f56c6c;
}

.legend-color.checkin {
  background: #409eff;
}

.mock-chart {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 220px;
}

.chart-bars {
  flex: 1;
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  min-height: 180px;
  padding: 0 10px;
}

.bar-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  height: 100%;
}

.stat-number {
  font-weight: 600;
  color: #409eff;
}

.stat-number.appointments {
  color: #409eff;
}

.stat-number.consultations {
  color: #67c23a;
}

.distribution-chart {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.distribution-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.distribution-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.age-group {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.count {
  font-size: 13px;
  color: #606266;
}

.percentage {
  font-size: 13px;
  font-weight: 600;
  color: #409eff;
}

.distribution-bar-wrapper {
  width: 100%;
  height: 8px;
  background: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
}

.distribution-bar {
  height: 100%;
  background: linear-gradient(90deg, #409eff 0%, #66b1ff 100%);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.distribution-bar.visit-type {
  background: linear-gradient(90deg, #67c23a 0%, #85ce61 100%);
}

.hourly-chart {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  min-height: 220px;
}

@media (max-width: 1200px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
  
  .wide-card {
    grid-column: span 1;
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
  
  .overview-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .overview-card {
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
  
  .chart-bars-area {
    overflow-x: auto;
    min-width: 600px;
  }
}
</style>
