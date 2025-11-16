// src/database/database.js

const { Sequelize, DataTypes } = require("sequelize");

// 1. Configurar a conexão (igual antes)
const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "database.db",
  logging: console.log, // Deixamos o log ativo para aprendizado
});

// Isto agora espelha os campos obrigatórios
const Tarefa = sequelize.define("Tarefa", {
  // ID do chat para sabermos para quem responder
  chatId: {
    type: DataTypes.BIGINT,
    allowNull: false,
  },

  // Login do técnico (CAMPO OBRIGATÓRIO NOVO)
  loginTecnico: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  // Dados da Ficha
  modalidade: {
    type: DataTypes.STRING, // FTTH, FTTA, FTTB
    allowNull: true,
  },
  andar: {
    type: DataTypes.STRING, // "Em caso de FTTA"
    allowNull: true,
  },
  contatoCliente: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  clientesAfetados: {
    type: DataTypes.INTEGER, // Número
    allowNull: true,
  },
  cidade: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  numeroCaixa: {
    type: DataTypes.STRING, // Pode ser "sem número"
    allowNull: true,
  },

  // Opcional: manter a descrição/foto
  descricaoInicial: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  fotoPath: {
    type: DataTypes.STRING,
    allowNull: true,
  },

  // Status interno
  status: {
    type: DataTypes.STRING,
    defaultValue: "pendente", // pendente, processando, concluido, erro
  },

  // ID da tarefa que o RPA vai devolver
  taskId: {
    type: DataTypes.STRING,
    allowNull: true,
  },
});

// 3. Sincronizar o banco (igual antes)
async function inicializarDB() {
  try {
    await sequelize.sync({ alter: true }); // 'alter: true' atualiza a tabela se ela mudar
    console.log("Banco de dados e tabela sincronizados.");
  } catch (error) {
    console.error("Erro ao sincronizar o banco de dados:", error);
  }
}

// 4. Exportar (igual antes)
module.exports = {
  sequelize,
  Tarefa,
  inicializarDB,
};
