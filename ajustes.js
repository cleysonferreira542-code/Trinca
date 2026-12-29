/* Tudo que muda com frequência fica aqui. */
const AJUSTES = {
  /* Troque só o texto da direita. O site inteiro muda sozinho. */
  nomes: { "Jarvis": "Jarvis", "Sexta-Feira": "Sexta-Feira", "Ultron": "Ultron" },

  /* As gravações dizem os nomes antigos. Se trocar os nomes, deixe false até gravar de novo. */
  comVoz: true,

  /* Cole o endereço do arquivo entre as aspas e o botão "Em breve" vira "Baixar". */
  baixar: {
    windows: { sexta: "", jarvis: "", ultron: "", todos: "" },
    linux:   { sexta: "", jarvis: "", ultron: "", todos: "" }
  }
};
