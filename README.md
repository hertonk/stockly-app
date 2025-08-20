# Stockly App

Um aplicativo móvel para gestão de estoque e vendas, desenvolvido com React Native e Expo.

## 🚀 Funcionalidades

### 📦 Gestão de Produtos
- **Cadastrar Produtos**: Adicione novos produtos com nome, preço e quantidade em estoque
- **Editar Produtos**: Modifique informações de produtos existentes
- **Excluir Produtos**: Remova produtos do sistema
- **Indicadores Visuais**: 
  - 🟢 Estoque normal (mais de 5 unidades)
  - 🟡 Estoque baixo (5 ou menos unidades)
  - 🔴 Produto esgotado (0 unidades)

### 🛒 Gestão de Vendas
- **Criar Vendas**: Registre vendas com múltiplos produtos
- **Seleção Inteligente**: Apenas produtos com estoque disponível podem ser selecionados
- **Validação de Estoque**: Sistema impede vendas que excedam o estoque disponível
- **Resumo da Venda**: Visualização clara do total antes de confirmar
- **Excluir Vendas**: Remova vendas do sistema

### 📊 Dashboard
- **Estatísticas em Tempo Real**: Receita total, vendas do dia, produtos em estoque
- **Gráfico de Receita**: Visualização dos últimos 14 dias
- **Produtos Mais Vendidos**: Ranking dos produtos com maior volume de vendas

## 🛠️ Tecnologias Utilizadas

- **React Native** - Framework para desenvolvimento móvel
- **Expo** - Plataforma para desenvolvimento e deploy
- **TypeScript** - Tipagem estática para maior segurança
- **React Navigation** - Navegação entre telas
- **Expo Vector Icons** - Ícones para a interface

## 📱 Como Usar

### Cadastrar Produtos
1. Acesse a aba "Produtos"
2. Toque em "Adicionar Produto"
3. Preencha:
   - Nome do produto
   - Preço (deve ser maior que zero)
   - Quantidade em estoque
4. Toque em "Salvar"

### Criar Vendas
1. Acesse a aba "Vendas"
2. Toque em "Nova Venda"
3. Selecione a data da venda
4. Toque em "Adicionar Produto"
5. Para cada produto:
   - Selecione o produto (apenas com estoque disponível)
   - Defina a quantidade
   - O preço unitário é preenchido automaticamente
6. Revise o resumo da venda
7. Toque em "Criar Venda"

## 🔧 Configuração

1. Clone o repositório
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Inicie o servidor de desenvolvimento:
   ```bash
   npm start
   ```
4. Use o Expo Go no seu dispositivo móvel para escanear o QR code

## 📡 API

O app se conecta a uma API backend hospedada em Vercel. A URL base está configurada em `services/api.ts`.

## 🎨 Interface

- Design moderno e intuitivo
- Cores consistentes e acessíveis
- Feedback visual para ações do usuário
- Modais para melhor experiência de cadastro
- Indicadores visuais para status do estoque

## 🔒 Validações

- Nome do produto obrigatório
- Preço deve ser maior que zero
- Estoque não pode ser negativo
- Quantidade vendida não pode exceder estoque
- Pelo menos um produto deve ser adicionado à venda

## 📈 Próximas Funcionalidades

- [ ] Relatórios detalhados
- [ ] Exportação de dados
- [ ] Notificações de estoque baixo
- [ ] Múltiplos usuários
- [ ] Backup automático
