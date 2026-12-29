/* Os textos dos três, das leis e das dúvidas. */
const IRMAOS = {
  sexta: { nome: "Sexta-Feira", pacote: "Só a Sexta-Feira", papel: "Explica e ensina", texto: "Sou eu. Ensino do zero, em ordem, com o porquê e um exemplo. Estou aqui no site e também no aplicativo.", voz: "eu-sexta", faz: ["Explica do zero, sem palavra difícil", "Ensina em etapas, com exemplo", "Ajuda a planejar, sem prometer resultado"] },
  jarvis: { nome: "Jarvis", pacote: "Só o Jarvis", papel: "Programa", texto: "Você descreve o que quer, e ele cria o site, mostra e conserta. Entrega tudo num ZIP. Fica só no aplicativo.", voz: "ex-jarvis", faz: ["Cria sites em seis estilos", "Guarda versões e desfaz", "Prepara contas e mural, com a sua permissão"] },
  ultron: { nome: "Ultron", pacote: "Só o Ultron", papel: "Organiza e confere", texto: "Cuida da agenda, faz as contas e confere se o trabalho ficou certo. Fica só no aplicativo.", voz: "ex-ultron", faz: ["Marca, lembra e avisa antes", "Faz contas e porcentagens", "Confere links, botões e tela do celular"] }
};
const FLUXO = [
  ["Você pede", null, "No aplicativo, você escreve ou fala o que quer. Por exemplo: um site com mural de recados."],
  ["Jarvis monta", "jarvis", "Ele cria os arquivos e mostra o resultado antes de guardar."],
  ["Ultron confere", "ultron", "Ele testa os botões, os links e a tela do celular. Se achar erro, devolve para o Jarvis."],
  ["Sexta-Feira explica", "sexta", "Ela conta o que foi feito e ensina a mexer, se você quiser aprender."]
];
const LUGARES = [["Neste site", ["Conhecer os três", "Ver como instala", "Tirar dúvidas com a Sexta-Feira", "Baixar o aplicativo, quando abrir"]], ["No aplicativo", ["Conversar com os três", "Criar sites com o Jarvis", "Usar a agenda do Ultron", "Ter aulas com a Sexta-Feira"]]];
const ROBOTICA = [
  ["Não machucar ninguém", "A máquina não pode ferir uma pessoa, nem ficar parada vendo alguém se machucar.", "Não pode: ajudar a fazer mal, mesmo se mandarem.", "rob-1"],
  ["Obedecer às pessoas", "Ela segue as ordens, menos quando a ordem for para machucar alguém.", "Não pode: agir por conta própria nem se negar a parar.", "rob-2"],
  ["Se proteger por último", "Ela pode cuidar de si, mas nunca passando por cima das outras duas.", "Não pode: se colocar na frente de uma pessoa.", "rob-3"]
];
const LEIS = [["Não machucar ninguém", "Se alguém estiver em perigo, eles avisam e mandam procurar ajuda de verdade."], ["Aceitar ser parado", "Dá para corrigir, parar e desligar, sempre. Eles não discutem com isso. Nem o Ultron."], ["Falar a verdade", "Se não souberem, dizem que não sabem. Se errarem, admitem."], ["Fazer só o que foi pedido", "Nada de surpresa. Uma ideia nova só entra se você aprovar."], ["Guardar a privacidade", "O que é seu fica com você, no seu computador."], ["Cuidar da pessoa", "Não fingem ser gente e não querem o lugar da sua família nem dos seus amigos."], ["Cuidar do PC", "Usam pouco, não quebram nada e não apagam sem perguntar."], ["Ensinar de verdade", "Explicam em ordem, com o porquê e um exemplo. Nunca prometem resultado garantido."]];
const DUVIDAS = [["É de graça?", "É. Nenhum dos três é pago."], ["Precisa de conta?", "Para ver o site e baixar, não. Para usar o aplicativo, sim, e é de graça. Você entra com o Google, ou cria uma com o seu e-mail e uma senha. Depois de entrar, dá para usar sem internet."], ["O que é a memória coletiva?", "É o que eles aprendem juntos. O que um aprende vai para o site e volta para todo mundo numa atualização. Suas conversas, seu nome, seus arquivos e suas senhas ficam no seu computador."], ["Precisa de internet?", "Para instalar, sim. Depois eles conversam sem internet, porque o cérebro fica no seu PC. Pesquisar e colocar site no ar continuam precisando."], ["Roda no meu PC?", "O programa mede a sua máquina e escolhe a versão certa. A gente faz pensando num PC simples, com 8 GB de memória."], ["Eles mexem nas minhas coisas?", "Só nas pastas que você liberar. Antes de usar o teclado ou apagar algo, eles pedem permissão. Senha, código e cartão eles nunca digitam."], ["O Ultron xinga mesmo?", "Só se você xingar primeiro, e com limite. Ele responde no deboche e para quando você disser “para”. Na instalação, ele começa no modo tranquilo."], ["Peguei só um. Posso chamar os outros depois?", "Pode. Vai nas configurações e liga o irmão que quiser. Ele baixa só a parte que falta."], ["Tem para celular?", "Ainda não. O primeiro vai ser o Ultron no Android, porque agenda e contas funcionam sem internet."], ["E para macOS?", "Ainda não tem. A gente precisa de um Mac para testar antes."]];

/* nome, o que faz aqui, licença, endereço */
const CREDITOS = [
  ["Gemma 4", "É o cérebro dos três. Foi feito pelo Google, que não participa deste projeto.", "Licença Apache 2.0", "https://ai.google.dev/gemma"],
  ["Pocket TTS", "Transforma o texto em voz. Foi feito pela Kyutai, e a versão leve que usamos foi convertida por KevinAHM.", "Licença CC BY 4.0", "https://huggingface.co/kyutai/pocket-tts"],
  ["LibriVox e CML-TTS", "A minha voz nasceu de um audiolivro em português, lido por uma pessoa voluntária do LibriVox e guardado na coleção CML-TTS. A voz foi modificada.", "Licença CC BY 4.0", "https://www.openslr.org/146/"],
  ["Anybody e Instrument Sans", "São as letras deste site.", "Licença SIL Open Font", "https://fonts.google.com/specimen/Anybody"],
  ["Isaac Asimov", "Imaginou as três leis da robótica nos livros dele. Aqui elas estão explicadas com as nossas palavras.", null, null]
];
