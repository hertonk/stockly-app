import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
  ScrollView,
} from "react-native";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Modal } from "../ui/Modal";
import { FloatingButton } from "../ui/FloatingButton";
import { Autocomplete } from "../ui/Autocomplete";
import { api } from "../services/api";
import { Sale, Product, CreateSaleData } from "../types";
import { Ionicons } from "@expo/vector-icons";

interface SaleProduct {
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
}

export const SalesScreen: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [saleProducts, setSaleProducts] = useState<SaleProduct[]>([]);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [productSearchTexts, setProductSearchTexts] = useState<string[]>([]);

  const loadData = async () => {
    try {
      const [salesData, productsData] = await Promise.all([
        api.getSales(),
        api.getProducts(),
      ]);
      setSales(salesData);
      setProducts(productsData);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
      Alert.alert("Erro", "Não foi possível carregar os dados");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setSaleProducts([]);
    setProductSearchTexts([]);
    setSelectedDate(new Date().toISOString().split("T")[0]);
    setShowAddForm(false);
  };

  const addProductToSale = () => {
    if (products.length === 0) {
      Alert.alert(
        "Erro",
        "Não há produtos disponíveis. Adicione produtos primeiro."
      );
      return;
    }

    // Verificar se já existe um produto com estoque disponível
    const availableProducts = products.filter((product) => product.stock > 0);

    if (availableProducts.length === 0) {
      Alert.alert("Erro", "Não há produtos com estoque disponível");
      return;
    }

    const product = availableProducts[0];
    const newSaleProduct: SaleProduct = {
      productId: product.id,
      productName: product.name,
      unitPrice: product.price,
      quantity: 1,
    };

    setSaleProducts([...saleProducts, newSaleProduct]);
    setProductSearchTexts([...productSearchTexts, product.name]);
  };

  const updateSaleProduct = (
    index: number,
    field: keyof SaleProduct,
    value: any
  ) => {
    const updated = [...saleProducts];
    updated[index] = { ...updated[index], [field]: value };
    setSaleProducts(updated);
  };

  const removeSaleProduct = (index: number) => {
    setSaleProducts(saleProducts.filter((_, i) => i !== index));
    setProductSearchTexts(productSearchTexts.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (saleProducts.length === 0) {
      Alert.alert("Erro", "Adicione pelo menos um produto à venda");
      return;
    }

    const invalidProduct = saleProducts.find(
      (sp) => sp.quantity <= 0 || sp.unitPrice <= 0
    );
    if (invalidProduct) {
      Alert.alert(
        "Erro",
        "Todos os produtos devem ter quantidade e preço válidos"
      );
      return;
    }

    // Verificar se a quantidade não excede o estoque
    for (const saleProduct of saleProducts) {
      const product = products.find((p) => p.id === saleProduct.productId);
      if (product && saleProduct.quantity > product.stock) {
        Alert.alert(
          "Erro",
          `A quantidade de "${product.name}" (${saleProduct.quantity}) excede o estoque disponível (${product.stock})`
        );
        return;
      }
    }

    try {
      const saleData: CreateSaleData = {
        date: selectedDate,
        products: saleProducts.map((sp) => ({
          productId: sp.productId,
          unitPrice: sp.unitPrice,
          quantity: sp.quantity,
        })),
      };

      await api.createSale(saleData);
      Alert.alert("Sucesso", "Venda criada com sucesso!");
      resetForm();
      loadData();

      // Forçar atualização do dashboard removendo qualquer cache
      console.log("Venda criada - invalidando cache do dashboard...");
    } catch (error) {
      console.error("Erro ao criar venda:", error);
      Alert.alert("Erro", "Não foi possível criar a venda");
    }
  };

  const handleDelete = (sale: Sale) => {
    Alert.alert("Confirmar Exclusão", `Deseja realmente excluir esta venda?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await api.deleteSale(sale.id);
            Alert.alert("Sucesso", "Venda excluída com sucesso!");
            loadData();
          } catch (error) {
            console.error("Erro ao excluir venda:", error);
            Alert.alert("Erro", "Não foi possível excluir a venda");
          }
        },
      },
    ]);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const calculateSaleTotal = (sale: Sale) => {
    return sale.saleProducts.reduce((total, sp) => {
      return total + Number(sp.unitPrice) * sp.quantity;
    }, 0);
  };

  const renderSale = ({ item }: { item: Sale }) => (
    <Card style={styles.saleCard}>
      <View style={styles.saleHeader}>
        <View style={styles.saleInfo}>
          <Text style={styles.saleDate}>
            {new Date(item.date).toLocaleDateString("pt-BR")}
          </Text>
          <Text style={styles.saleTotal}>
            Total: {formatCurrency(calculateSaleTotal(item))}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item)}
        >
          <Ionicons name="trash" size={20} color="#dc3545" />
        </TouchableOpacity>
      </View>
      <View style={styles.saleProducts}>
        {item.saleProducts.map((sp, index) => (
          <View key={index} style={styles.saleProduct}>
            <Text style={styles.productName}>
              {sp.product?.name || "Produto não encontrado"}
            </Text>
            <Text style={styles.productDetails}>
              {sp.quantity}x {formatCurrency(sp.unitPrice)} ={" "}
              {formatCurrency(sp.quantity * sp.unitPrice)}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );

  const renderSaleProductForm = ({
    item,
    index,
  }: {
    item: SaleProduct;
    index: number;
  }) => {
    const selectedProduct = products.find((p) => p.id === item.productId);
    const availableProducts = products.filter((p) => p.stock > 0);

    return (
      <View style={styles.saleProductForm}>
        <View style={styles.saleProductHeader}>
          <Text style={styles.saleProductTitle}>Produto {index + 1}</Text>
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => removeSaleProduct(index)}
          >
            <Ionicons name="close-circle" size={24} color="#dc3545" />
          </TouchableOpacity>
        </View>

        <Autocomplete
          label="Selecionar Produto"
          value={productSearchTexts[index] || item.productName || ""}
          onValueChange={(text) => {
            const newTexts = [...productSearchTexts];
            newTexts[index] = text;
            setProductSearchTexts(newTexts);
          }}
          data={availableProducts}
          onSelect={(product) => {
            if (product) {
              console.log("Produto selecionado:", product);

              // Atualizar todos os campos de uma vez
              const updatedSaleProducts = [...saleProducts];
              updatedSaleProducts[index] = {
                ...updatedSaleProducts[index],
                productId: product.id,
                unitPrice: product.price,
                productName: product.name,
              };
              setSaleProducts(updatedSaleProducts);

              // Atualizar o texto de busca com o nome do produto selecionado
              const newTexts = [...productSearchTexts];
              newTexts[index] = product.name;
              setProductSearchTexts(newTexts);

              console.log("SaleProducts atualizado:", updatedSaleProducts);
            }
          }}
          placeholder="Digite o nome do produto..."
          disabled={availableProducts.length === 0}
        />

        {selectedProduct && (
          <View style={styles.selectedProductInfo}>
            <Text style={styles.selectedProductText}>
              Produto selecionado:{" "}
              <Text style={styles.productNameHighlight}>
                {selectedProduct.name}
              </Text>
            </Text>
            <Text style={styles.stockInfo}>
              Estoque disponível: {selectedProduct.stock} unidades
            </Text>
          </View>
        )}

        <View style={styles.quantityPriceRow}>
          <View style={styles.inputGroup}>
            <Input
              label="Quantidade"
              value={item.quantity.toString()}
              onChangeText={(text) =>
                updateSaleProduct(index, "quantity", parseInt(text) || 0)
              }
              keyboardType="numeric"
              style={styles.quantityInput}
            />
          </View>
          <View style={styles.inputGroup}>
            <Input
              label="Preço Unitário"
              value={item.unitPrice.toString()}
              onChangeText={(text) =>
                updateSaleProduct(index, "unitPrice", parseFloat(text) || 0)
              }
              keyboardType="numeric"
              style={styles.priceInput}
            />
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Carregando vendas...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Vendas</Text>
        <Text style={styles.subtitle}>Gestão de Vendas</Text>
        <Button
          title={showAddForm ? "Cancelar" : "Nova Venda"}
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

      <Modal visible={showAddForm} onClose={resetForm} title="Nova Venda">
        <Input
          label="Data da Venda"
          value={selectedDate}
          onChangeText={setSelectedDate}
          placeholder="YYYY-MM-DD"
        />

        <View style={styles.addProductSection}>
          <Text style={styles.sectionTitle}>Produtos da Venda</Text>
          <Button
            title="Adicionar Produto"
            onPress={addProductToSale}
            variant="secondary"
            style={styles.addProductButton}
          />
        </View>

        {saleProducts.map((saleProduct, index) => (
          <View key={index}>
            {renderSaleProductForm({ item: saleProduct, index })}
          </View>
        ))}

        {saleProducts.length > 0 && (
          <>
            <Card style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Resumo da Venda</Text>
              {saleProducts.map((sp, index) => {
                return (
                  <View key={index} style={styles.summaryItem}>
                    <Text style={styles.summaryProductName}>
                      {sp.productName || "Produto não encontrado"}
                    </Text>
                    <Text style={styles.summaryProductDetails}>
                      {sp.quantity}x {formatCurrency(sp.unitPrice)} ={" "}
                      {formatCurrency(sp.quantity * sp.unitPrice)}
                    </Text>
                  </View>
                );
              })}
              <View style={styles.summaryTotal}>
                <Text style={styles.summaryTotalLabel}>Total:</Text>
                <Text style={styles.summaryTotalValue}>
                  {formatCurrency(
                    saleProducts.reduce(
                      (total, sp) => total + sp.quantity * sp.unitPrice,
                      0
                    )
                  )}
                </Text>
              </View>
            </Card>
            <View style={styles.formActions}>
              <Button
                title="Criar Venda"
                onPress={handleSubmit}
                variant="success"
                style={styles.submitButton}
              />
            </View>
          </>
        )}
      </Modal>

      <FlatList
        data={sales}
        renderItem={renderSale}
        keyExtractor={(item) => item.id}
        style={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="cart-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Nenhuma venda encontrada</Text>
            <Text style={styles.emptySubtext}>
              Crie sua primeira venda para começar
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
  saleProductForm: {
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    padding: 16,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: "#e9ecef",
  },
  addProductSection: {
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
  },
  addProductButton: {
    alignSelf: "flex-start",
  },
  saleProductHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  saleProductTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  removeButton: {
    padding: 4,
  },

  quantityPriceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  inputGroup: {
    flex: 1,
    marginHorizontal: 4,
  },
  quantityInput: {
    marginBottom: 0,
  },
  priceInput: {
    marginBottom: 0,
  },
  formActions: {
    marginTop: 24,
    marginBottom: 28,
  },
  submitButton: {
    width: "100%",
  },
  summaryCard: {
    marginTop: 16,
    backgroundColor: "#e8f5e8",
    borderWidth: 1,
    borderColor: "#d4edda",
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
  },
  summaryItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  summaryProductName: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
    flex: 1,
  },
  summaryProductDetails: {
    fontSize: 14,
    color: "#666",
  },
  summaryTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#ddd",
  },
  summaryTotalLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  summaryTotalValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#28a745",
  },
  list: {
    flex: 1,
  },
  saleCard: {
    marginHorizontal: 16,
    marginVertical: 4,
  },
  saleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  saleInfo: {
    flex: 1,
  },
  saleDate: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  saleTotal: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#28a745",
  },
  deleteButton: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: "#fff5f5",
  },
  saleProducts: {
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    paddingTop: 12,
  },
  saleProduct: {
    marginBottom: 8,
  },
  productName: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
    marginBottom: 2,
  },
  productDetails: {
    fontSize: 12,
    color: "#666",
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
  selectedProductInfo: {
    backgroundColor: "#e8f5e8",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#d4edda",
  },
  selectedProductText: {
    fontSize: 14,
    color: "#333",
    marginBottom: 4,
  },
  productNameHighlight: {
    fontWeight: "600",
    color: "#28a745",
  },
  stockInfo: {
    fontSize: 12,
    color: "#666",
  },
});
