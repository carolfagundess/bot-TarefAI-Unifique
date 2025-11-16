// 1. Carregar Segredos
require("dotenv").config();

// 2. Importar Ferramentas
// <-- CORREÇÃO 1: Importamos 'Scenes' e 'session'
const { Telegraf, Scenes, session } = require("telegraf");
const { inicializarDB } = require("./database/database");
const { tarefaWizard, WIZARD_SCENE_ID } = require("./bot/tarefa.scene.js");

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
if (!TOKEN) {
  process.exit(1); // Para a execução
}

const bot = new Telegraf(TOKEN);

const stage = new Scenes.Stage([tarefaWizard]);

bot.use(session());
bot.use(stage.middleware());

bot.start((ctx) => {
  const nome = ctx.from.first_name || "Técnico";
  console.log(`Bot iniciado por: ${nome}`);

  // <-- CORREÇÃO 3: Linha duplicada removida
  ctx.reply(
    `Olá, ${nome}! 👋\n\nEu sou o bot de registro de tarefas. \nPara começar um novo registro, digite /novatarefa`
  );
});

// 8. Comando /novatarefa (NÍVEL PRINCIPAL)
// <-- CORREÇÃO 4: Movido para fora do bot.start
bot.command("novatarefa", (ctx) => {
  console.log(`Iniciando cena ${WIZARD_SCENE_ID} para ${ctx.from.first_name}`);
  ctx.scene.enter(WIZARD_SCENE_ID);
});

(async () => {
  try {
    await inicializarDB();

    bot.launch();

    console.log("Bot da engenharia iniciando....");
  } catch (error) {
    console.error("Erro fatal ao inicial o bot...");
  }
})();

process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
