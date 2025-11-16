const { Scenes } = require("telegraf");
const { Tarefa } = require("../database/database");
const dataMunicipios = require("../areas_tarifarias_rs.json");

// ID único para esta "Cena"
const WIZARD_SCENE_ID = "CRIAR_TAREFA_WIZARD";

// --- PASSO 1: Perguntar Login ---
const passoLogin = async (ctx) => {
  ctx.reply(
    "Iniciando registro de tarefa...\n\nQual é o seu **login de técnico**? (ex: tio.lucas.ranger)"
  );

  // 'ctx.wizard.state' é o "bloco de notas" temporário da cena
  ctx.wizard.state.dados = {};

  return ctx.wizard.next(); // Avança para o próximo passo (passoCidade)
};

// --- PASSO 2: Perguntar Cidade ---
const passoCidade = async (ctx) => {
  // 'ctx.message.text' é a resposta do usuário para o Passo 1
  if (!ctx.message || !ctx.message.text) {
    ctx.reply("Por favor, envie uma resposta em texto.");
    return; // Continua no mesmo passo, esperando um texto
  }
  // Salva no "bloco de notas" temporário
  ctx.wizard.state.dados.loginTecnico = ctx.message.text;

  ctx.reply("Obrigado. Agora, qual a **CIDADE** da ocorrência?");
  return ctx.wizard.next(); // Avança para o próximo passo (passoFinal)
};

// --- PASSO 3: Perguntar a Caixa ---
const passoNumeroCaixa = async (ctx) => {
  ctx.wizard.state.dados.cidade = ctx.message.text;
  const cidadeDigitada = ctx.wizard.state.dados.cidade.toUpperCase(); // Padroniza para maiúsculas
  let siglaEncontrada = "XXX"; // Um valor padrão caso não ache

  // Loop 1: Passa por cada "area" (512, 513, etc.)
  for (const area of dataMunicipios.areas_tarifarias) {
    // Loop 2: Passa por cada "municipio" dentro daquela area
    for (const municipio of area.municipios) {
      if (municipio.municipio.toUpperCase() === cidadeDigitada) {
        siglaEncontrada = municipio.sigla;
        break; // Para o loop 2 (achamos a sigla)
      }
    }
    if (siglaEncontrada !== "XXX") {
      break; // Para o loop 1 (já achamos, não precisa procurar mais)
    }
  }
  ctx.wizard.state.dados.siglaEncontrada = siglaEncontrada;
  ctx.reply(
    `Obrigado. Agora, qual o **NÚMERO DA CAIXA** da ocorrência? \n Exemplo: CA-${siglaEncontrada}-0001, caso não tiver número digite "Sem Número"`
  );
  return ctx.wizard.next();
};

// --- PASSO x: Salvar e Concluir ---
const passoFinal = async (ctx) => {
  ctx.wizard.state.dados.numeroCaixa = ctx.message.text;

  const dadosFinais = ctx.wizard.state.dados;
  const chatId = ctx.chat.id;

  try {
    // *** SALVANDO NO BANCO DE DADOS! ***
    const novaTarefa = await Tarefa.create({
      chatId: chatId,
      loginTecnico: dadosFinais.loginTecnico,
      cidade: dadosFinais.cidade,
      numeroCaixa: dadosFinais.numeroCaixa,
      status: "pendente",
      // Os outros campos (modalidade, etc.) ficam nulos por enquanto
    });

    console.log("Nova tarefa salva no DB:", novaTarefa.toJSON());

    // Resposta final para o técnico
    ctx.reply(
      `✅ Tarefa registrada com sucesso! (ID: ${novaTarefa.id})\n\nO RPA será acionado para processar a tarefa.`
    );
  } catch (error) {
    console.error("Erro ao salvar tarefa no banco:", error);
    ctx.reply(
      "❌ Ocorreu um erro ao salvar sua tarefa. Tente novamente mais tarde."
    );
  }

  // FIM DA CENA
  return ctx.scene.leave();
};

// --- Criação do Wizard ---
// Registramos os passos na ordem que devem acontecer
const tarefaWizard = new Scenes.WizardScene(
  WIZARD_SCENE_ID,
  passoLogin,
  passoCidade,
  passoNumeroCaixa,
  passoFinal
);

// Exportamos o wizard e seu ID para usarmos no index.js
module.exports = {
  tarefaWizard,
  WIZARD_SCENE_ID,
};
