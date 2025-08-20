import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Dimensions,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { LineChart, BarChart } from "react-native-chart-kit";
import { Card } from "../ui/Card";
import { api } from "../services/api";
import { DashboardStats } from "../types";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

export const DashboardScreen: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadStats = async (forceRefresh = false) => {
    try {
      console.log(
        "Carregando estatísticas do dashboard...",
        forceRefresh ? "(Forçado)" : ""
      );

      // Se é um refresh forçado, aguardar um pouco para garantir que o backend processou
      if (forceRefresh) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }

      const data = await api.getDashboardStats();
      console.log("Dados recebidos:", data);

      // Verificar se os dados são válidos
      if (!data || typeof data !== "object") {
        console.warn("Dados inválidos recebidos da API:", data);
        return;
      }

      setStats(data);
    } catch (error) {
      console.error("Erro ao carregar estatísticas:", error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    console.log("Forçando atualização do dashboard...");
    setRefreshKey((prev) => prev + 1); // Força re-renderização
    await loadStats(true); // Forçar refresh
    setRefreshing(false);
  };

  useEffect(() => {
    loadStats();
  }, []);

  // Recarregar dados sempre que a tela for focada
  useFocusEffect(
    useCallback(() => {
      console.log("Dashboard focado - recarregando dados...");
      loadStats(true); // Forçar refresh quando foca
    }, [])
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }

  if (!stats) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Erro ao carregar dados</Text>
      </View>
    );
  }

  const formatCurrency = (value: number) => {
    console.log("Formatando valor:", value, "Tipo:", typeof value);
    if (typeof value !== "number" || isNaN(value)) {
      console.warn("Valor inválido para formatação:", value);
      return "R$ 0,00";
    }
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const chartConfig = {
    backgroundColor: "#ffffff",
    backgroundGradientFrom: "#ffffff",
    backgroundGradientTo: "#ffffff",
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(0, 123, 255, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: "6",
      strokeWidth: "2",
      stroke: "#007bff",
    },
  };

  const revenueData = {
    labels: stats.last14DaysRevenue.map((item) =>
      new Date(item.date).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
      })
    ),
    datasets: [
      {
        data: stats.last14DaysRevenue.map((item) => item.revenue),
        color: (opacity = 1) => `rgba(0, 123, 255, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

  const mostSoldData = {
    labels: stats.mostSoldProducts.map((item) =>
      item.productName.substring(0, 8)
    ),
    datasets: [
      {
        data: stats.mostSoldProducts.map((item) => item.totalQuantity),
      },
    ],
  };

  // Log dos dados para debug
  console.log("Renderizando dashboard com stats:", {
    totalRevenue: stats.totalRevenue,
    todayRevenue: stats.todayRevenue,
    totalSales: stats.totalSales,
    totalInStock: stats.totalInStock,
    timestamp: new Date().toLocaleTimeString(),
  });

  // Verificar se os dados parecem estáticos
  if (
    stats.totalRevenue === 0 &&
    stats.todayRevenue === 0 &&
    stats.totalSales === 0
  ) {
    console.warn(
      "⚠️ ATENÇÃO: Todos os valores estão zerados - possível problema de dados!"
    );
  }

  return (
    <ScrollView
      key={refreshKey}
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.subtitle}>Visão geral dos dados</Text>
      </View>

      {/* Cards de Resumo */}
      <View style={styles.summaryGrid}>
        <Card
          gradient
          colors={["#007bff", "#0056b3"]}
          style={styles.summaryCard}
        >
          <View style={styles.summaryContent}>
            <Ionicons name="cash-outline" size={24} color="#fff" />
            <Text style={styles.summaryValue}>
              {formatCurrency(stats.totalRevenue)}
            </Text>
            <Text style={styles.summaryLabel}>Receita Total</Text>
          </View>
        </Card>

        <Card
          gradient
          colors={["#28a745", "#1e7e34"]}
          style={styles.summaryCard}
        >
          <View style={styles.summaryContent}>
            <Ionicons name="today-outline" size={24} color="#fff" />
            <Text style={styles.summaryValue}>
              {formatCurrency(stats.todayRevenue)}
            </Text>
            <Text style={styles.summaryLabel}>Receita Hoje</Text>
          </View>
        </Card>

        <Card
          gradient
          colors={["#ffc107", "#e0a800"]}
          style={styles.summaryCard}
        >
          <View style={styles.summaryContent}>
            <Ionicons name="cart-outline" size={24} color="#fff" />
            <Text style={styles.summaryValue}>{stats.totalSales}</Text>
            <Text style={styles.summaryLabel}>Total de Vendas</Text>
          </View>
        </Card>

        <Card
          gradient
          colors={["#17a2b8", "#138496"]}
          style={styles.summaryCard}
        >
          <View style={styles.summaryContent}>
            <Ionicons name="cube-outline" size={24} color="#fff" />
            <Text style={styles.summaryValue}>{stats.totalInStock}</Text>
            <Text style={styles.summaryLabel}>Em Estoque</Text>
          </View>
        </Card>
      </View>

      {/* Gráfico de Receita */}
      <Card style={styles.chartCard}>
        <Text style={styles.chartTitle}>Receita dos Últimos 14 Dias</Text>
        <LineChart
          data={revenueData}
          width={width - 64}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
        />
      </Card>

      {/* Gráfico de Produtos Mais Vendidos */}
      <Card style={styles.chartCard}>
        <Text style={styles.chartTitle}>Produtos Mais Vendidos</Text>
        <BarChart
          data={mostSoldData}
          width={width - 64}
          height={220}
          chartConfig={chartConfig}
          style={styles.chart}
          verticalLabelRotation={30}
          yAxisLabel=""
          yAxisSuffix=""
        />
      </Card>

      {/* Lista de Produtos Mais Vendidos */}
      <Card style={styles.listCard}>
        <Text style={styles.listTitle}>Top Produtos</Text>
        {stats.mostSoldProducts.map((product, index) => (
          <View key={product.productId} style={styles.listItem}>
            <View style={styles.listItemLeft}>
              <Text style={styles.listItemRank}>#{index + 1}</Text>
              <Text style={styles.listItemName}>{product.productName}</Text>
            </View>
            <View style={styles.listItemRight}>
              <Text style={styles.listItemQuantity}>
                {product.totalQuantity} un
              </Text>
              <Text style={styles.listItemRevenue}>
                {formatCurrency(product.totalRevenue)}
              </Text>
            </View>
          </View>
        ))}
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    color: "#666",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 16,
    color: "#dc3545",
  },
  header: {
    padding: 16,
    paddingTop: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
  },
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 0,
  },
  summaryCard: {
    width: "42%",
  },
  summaryContent: {
    alignItems: "center",
    paddingVertical: 8,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 8,
  },
  summaryLabel: {
    fontSize: 12,
    color: "#fff",
    marginTop: 4,
    opacity: 0.9,
  },
  chartCard: {
    marginHorizontal: 16,
    marginVertical: 8,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 16,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  listCard: {
    marginHorizontal: 16,
    marginVertical: 8,
    marginBottom: 20,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 16,
  },
  listItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  listItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  listItemRank: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#007bff",
    marginRight: 12,
    minWidth: 30,
  },
  listItemName: {
    fontSize: 16,
    color: "#333",
    flex: 1,
  },
  listItemRight: {
    alignItems: "flex-end",
  },
  listItemQuantity: {
    fontSize: 14,
    color: "#666",
  },
  listItemRevenue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#28a745",
  },
});
