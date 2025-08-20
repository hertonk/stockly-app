import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from "react-native";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Modal } from "../ui/Modal";
import { FloatingButton } from "../ui/FloatingButton";
import { api } from "../services/api";
import { Product, CreateProductData } from "../types";
import { Ionicons } from "@expo/vector-icons";

export const ProductsScreen: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<CreateProductData>({
    name: "",
    price: 0,
    stock: 0,
  });

  const loadProducts = async () => {
    try {
      const data = await api.getProducts();
      setProducts(data);
    } catch (error) {
      console.error("Erro ao carregar produtos:", error);
      Alert.alert("Erro", "Não foi possível carregar os produtos");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProducts();
    setRefreshing(false);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const resetForm = () => {
    setFormData({ name: "", price: 0, stock: 0 });
    setEditingProduct(null);
    setShowAddForm(false);
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      Alert.alert("Erro", "O nome do produto é obrigatório");
      return;
    }

    if (formData.price <= 0) {
      Alert.alert("Erro", "O preço deve ser maior que zero");
      return;
    }

    if (formData.stock < 0) {
      Alert.alert("Erro", "O estoque não pode ser negativo");
      return;
    }

    try {
      if (editingProduct) {
        await api.updateProduct(editingProduct.id, formData);
        Alert.alert("Sucesso", "Produto atualizado com sucesso!");
      } else {
        await api.createProduct(formData);
        Alert.alert("Sucesso", "Produto criado com sucesso!");
      }
      resetForm();
      loadProducts();
    } catch (error) {
      console.error("Erro ao salvar produto:", error);
      Alert.alert("Erro", "Não foi possível salvar o produto");
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price,
      stock: product.stock,
    });
    setShowAddForm(true);
  };

  const handleDelete = (product: Product) => {
    Alert.alert(
      "Confirmar Exclusão",
      `Deseja realmente excluir o produto "${product.name}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await api.deleteProduct(product.id);
              Alert.alert("Sucesso", "Produto excluído com sucesso!");
              loadProducts();
            } catch (error) {
              console.error("Erro ao excluir produto:", error);
              Alert.alert("Erro", "Não foi possível excluir o produto");
            }
          },
        },
      ]
    );
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <Card style={styles.productCard}>
      <View style={styles.productHeader}>
        <View style={styles.productInfo}>
          <Text style={styles.productName}>{item.name}</Text>
          <Text style={styles.productPrice}>{formatCurrency(item.price)}</Text>
        </View>
        <View style={styles.productActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleEdit(item)}
          >
            <Ionicons name="pencil" size={20} color="#007bff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => handleDelete(item)}
          >
            <Ionicons name="trash" size={20} color="#dc3545" />
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.productDetails}>
        <View style={styles.stockInfo}>
          <Ionicons
            name="cube-outline"
            size={16}
            color={
              item.stock === 0
                ? "#dc3545"
                : item.stock <= 5
                ? "#ffc107"
                : "#666"
            }
          />
          <Text
            style={[
              styles.stockText,
              item.stock === 0 && styles.stockTextEmpty,
              item.stock <= 5 && item.stock > 0 && styles.stockTextLow,
            ]}
          >
            Estoque: {item.stock} unidades
            {item.stock === 0 && " (ESGOTADO)"}
            {item.stock <= 5 && item.stock > 0 && " (BAIXO)"}
          </Text>
        </View>
        <Text style={styles.productDate}>
          Criado em: {new Date(item.createdAt).toLocaleDateString("pt-BR")}
        </Text>
      </View>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Carregando produtos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Produtos</Text>
        <Text style={styles.subtitle}>Gestão de Produtos</Text>
        <Button
          title={showAddForm ? "Cancelar" : "Adicionar Produto"}
          onPress={() => (showAddForm ? resetForm() : setShowAddForm(true))}
          variant={showAddForm ? "secondary" : "primary"}
          style={styles.addButton}
        />
      </View>

      <FloatingButton
        icon="add"
        onPress={() => setShowAddForm(true)}
        variant="success"
      />

      <Modal
        visible={showAddForm}
        onClose={resetForm}
        title={editingProduct ? "Editar Produto" : "Novo Produto"}
      >
        <Input
          label="Nome do Produto"
          value={formData.name}
          onChangeText={(text) => setFormData({ ...formData, name: text })}
          placeholder="Digite o nome do produto"
        />
        <Input
          label="Preço"
          value={formData.price.toString()}
          onChangeText={(text) =>
            setFormData({ ...formData, price: parseFloat(text) || 0 })
          }
          placeholder="0.00"
          keyboardType="numeric"
        />
        <Input
          label="Quantidade em Estoque"
          value={formData.stock.toString()}
          onChangeText={(text) =>
            setFormData({ ...formData, stock: parseInt(text) || 0 })
          }
          placeholder="0"
          keyboardType="numeric"
        />
        <View style={styles.formActions}>
          <Button
            title="Salvar"
            onPress={handleSubmit}
            variant="success"
            style={styles.saveButton}
          />
          <Button
            title="Cancelar"
            onPress={resetForm}
            variant="secondary"
            style={styles.cancelButton}
          />
        </View>
      </Modal>

      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        style={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="cube-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Nenhum produto encontrado</Text>
            <Text style={styles.emptySubtext}>
              Adicione seu primeiro produto para começar
            </Text>
          </View>
        }
      />
    </View>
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
    marginBottom: 16,
  },
  addButton: {
    alignSelf: "flex-start",
    marginTop: 8,
    marginBottom: 8,
  },
  formActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 24,
    marginBottom: 8,
  },
  saveButton: {
    flex: 1,
    marginRight: 8,
  },
  cancelButton: {
    flex: 1,
    marginLeft: 8,
  },
  list: {
    flex: 1,
  },
  productCard: {
    marginHorizontal: 16,
    marginVertical: 4,
  },
  productHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#28a745",
  },
  productActions: {
    flexDirection: "row",
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
    borderRadius: 6,
    backgroundColor: "#f8f9fa",
  },
  deleteButton: {
    backgroundColor: "#fff5f5",
  },
  productDetails: {
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    paddingTop: 12,
  },
  stockInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  stockText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 6,
  },
  stockTextEmpty: {
    color: "#dc3545",
    fontWeight: "600",
  },
  stockTextLow: {
    color: "#ffc107",
    fontWeight: "600",
  },
  productDate: {
    fontSize: 12,
    color: "#999",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 18,
    color: "#666",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
  },
});
