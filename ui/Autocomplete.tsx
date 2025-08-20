import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface AutocompleteProps {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  data: Array<{ id: string; name: string; [key: string]: any }>;
  onSelect: (item: any) => void;
  placeholder?: string;
  disabled?: boolean;
  displayKey?: string;
  searchKey?: string;
  renderItem?: (item: any, isSelected: boolean) => React.ReactNode;
}

export const Autocomplete: React.FC<AutocompleteProps> = ({
  label,
  value,
  onValueChange,
  data,
  onSelect,
  placeholder = "Digite para buscar...",
  disabled = false,
  displayKey = "name",
  searchKey = "name",
  renderItem,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filteredData, setFilteredData] = useState(data);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    try {
      if (!data || !Array.isArray(data)) {
        setFilteredData([]);
        return;
      }

      if (value.trim() === "") {
        setFilteredData(data);
      } else {
        const filtered = data.filter(
          (item) =>
            item &&
            item[searchKey] &&
            item[searchKey].toLowerCase().includes(value.toLowerCase())
        );
        setFilteredData(filtered);
      }
    } catch (error) {
      console.error("Erro ao filtrar dados:", error);
      setFilteredData([]);
    }
  }, [value, data, searchKey]);

  const handleSelect = (item: any) => {
    try {
      onValueChange(item[displayKey]);
      onSelect(item);
      setIsOpen(false);
      inputRef.current?.blur();
    } catch (error) {
      console.error("Erro ao selecionar item:", error);
      setIsOpen(false);
    }
  };

  const handleFocus = () => {
    if (!disabled) {
      setIsOpen(true);
    }
  };

  const handleBlur = () => {
    // Delay para permitir que o onPress do item seja executado
    setTimeout(() => {
      if (!isOpen) {
        setIsOpen(false);
      }
    }, 200);
  };

  const clearInput = () => {
    onValueChange("");
    onSelect(null);
    setIsOpen(false);
  };

  const defaultRenderItem = (item: any, isSelected: boolean) => {
    try {
      const productName =
        item && item[displayKey] ? item[displayKey] : "Produto sem nome";
      const stock = item && typeof item.stock === "number" ? item.stock : 0;
      const price =
        item && typeof item.price === "number"
          ? Number(item.price).toFixed(2)
          : "0.00";

      return (
        <View style={[styles.option, isSelected && styles.optionSelected]}>
          <Text
            style={[styles.optionText, isSelected && styles.optionTextSelected]}
          >
            {productName}
          </Text>
          {item && item.stock !== undefined && (
            <Text
              style={[
                styles.optionSubtext,
                isSelected && styles.optionTextSelected,
              ]}
            >
              Estoque: {stock} | R$ {price}
            </Text>
          )}
        </View>
      );
    } catch (error) {
      console.error("Erro ao renderizar item:", error);
      return (
        <View style={[styles.option, isSelected && styles.optionSelected]}>
          <Text
            style={[styles.optionText, isSelected && styles.optionTextSelected]}
          >
            Erro ao carregar produto
          </Text>
        </View>
      );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputContainer}>
        <TextInput
          ref={inputRef}
          style={[styles.input, disabled && styles.inputDisabled]}
          value={value}
          onChangeText={onValueChange}
          placeholder={placeholder}
          onFocus={handleFocus}
          onBlur={handleBlur}
          editable={!disabled}
        />
        {value.length > 0 && (
          <TouchableOpacity style={styles.clearButton} onPress={clearInput}>
            <Ionicons name="close-circle" size={20} color="#999" />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.dropdownButton}
          onPress={() => setIsOpen(!isOpen)}
          disabled={disabled}
        >
          <Ionicons
            name={isOpen ? "chevron-up" : "chevron-down"}
            size={20}
            color="#666"
          />
        </TouchableOpacity>
      </View>

      {isOpen && filteredData && filteredData.length > 0 && (
        <View style={styles.dropdown}>
          <ScrollView
            style={styles.dropdownScroll}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled={true}
            keyboardShouldPersistTaps="handled"
          >
            {filteredData.map((item, index) => (
              <TouchableOpacity
                key={item.id || index}
                style={styles.optionContainer}
                onPress={() => handleSelect(item)}
                disabled={item.stock !== undefined && item.stock <= 0}
                activeOpacity={0.7}
              >
                {renderItem
                  ? renderItem(item, false)
                  : defaultRenderItem(item, false)}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {isOpen && filteredData.length === 0 && value.trim() !== "" && (
        <View style={styles.dropdown}>
          <View style={styles.noResults}>
            <Text style={styles.noResultsText}>
              Nenhum resultado encontrado
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    zIndex: 9999,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  input: {
    flex: 1,
    padding: 12,
    fontSize: 16,
    color: "#333",
  },
  inputDisabled: {
    backgroundColor: "#f8f9fa",
    color: "#999",
  },
  clearButton: {
    padding: 8,
  },
  dropdownButton: {
    padding: 8,
    borderLeftWidth: 1,
    borderLeftColor: "#f0f0f0",
  },
  dropdown: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    marginTop: 4,
    maxHeight: 200,
    zIndex: 9999,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  dropdownScroll: {
    maxHeight: 200,
  },
  optionContainer: {
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  option: {
    padding: 12,
    minHeight: 50,
    justifyContent: "center",
  },
  optionSelected: {
    backgroundColor: "#007bff",
  },
  optionText: {
    fontSize: 14,
    color: "#333",
  },
  optionTextSelected: {
    color: "#fff",
  },
  optionSubtext: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  noResults: {
    padding: 16,
    alignItems: "center",
  },
  noResultsText: {
    fontSize: 14,
    color: "#999",
    fontStyle: "italic",
  },
});
