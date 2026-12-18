import type { Dict } from '../fr';

export const common: Dict['common'] = {
  back: 'Voltar', continue: 'Continuar', close: 'Fechar', cancel: 'Cancelar', save: 'Guardar', send: 'Enviar', edit: 'Alterar', remove: 'Retirar', seeAll: 'Ver tudo', loading: 'A carregar…', optional: 'Opcional.', search: 'Pesquisar', language: 'Idioma', chooseLanguage: 'Escolher o idioma',
  particuliers: 'Particulares', professionnels: 'Profissionais', grossistesImportateurs: 'Grossistas e importadores', createAccount: 'Criar a minha conta', priceOnRequest: 'Preço sob consulta', priceToComplete: 'Preço em breve',
};

export const header: Dict['header'] = {
  homeLabel: 'TROPICAURA, início',
  switchToParticuliers: 'Ir para o espaço de particulares',
  switchToPros: 'Ir para o espaço de grossistas e importadores',
  switchLabel: (current, other) => `${current} — ir para o espaço de ${other}`,
  otherParticuliers: 'particulares',
  otherPros: 'grossistas e importadores',
  sections: 'Secções do site', market: 'Mercado', videos: 'Vídeos', searchPlaceholder: 'Pesquisar', searchLabel: 'Pesquisar uma fruta ou um legume', mainNav: 'Navegação principal',
  favorites: 'Favoritos', orders: 'Encomendas', proRequestsSent: 'Os meus pedidos enviados', profile: 'Perfil',
};

export const auth: Dict['auth'] = {
  title: 'Criar a minha conta',
  steps: { 1: 'Você é', 2: 'Os seus dados', 3: 'Modo de acesso', 4: 'Recomendação' },
  stepOf: (step, total) => `Passo ${step} de ${total}`,
  progress: (step, total, title) => `Passo ${step} de ${total}: ${title}`,
  accountType: 'Tipo de conta',
  particulier: 'Particular', particulierDetail: 'Produtos secos e transformados, entregues em sua casa.',
  pro: 'Profissional', proDetail: 'Grossista ou importador: volumes, EXW ou FOB, avião ou navio.',
  activity: 'A sua atividade', grossiste: 'Grossista', importateur: 'Importador',
  name: 'O seu nome', company: 'Empresa', phone: 'Telefone', whatsapp: 'WhatsApp', whatsappHint: 'Escrevemos-lhe para este número.',
  email: 'E-mail', emailPlaceholder: 'nome@exemplo.com', country: 'País', countryHint: 'Define os produtos, os preços e a moeda apresentados.', chooseCountry: 'Escolher um país',
  language: 'Idioma', languageHint: 'Todo o site e as nossas mensagens aparecem neste idioma. Pode alterá-lo a qualquer momento.',
  loginIntro: 'Como vai voltar a encontrar a sua conta? Sem SMS pagos: o acesso faz-se com o seu número ou o seu e-mail.',
  loginChoice: 'Modo de acesso', loginPhone: 'Número de telefone', loginPhoneDetail: (phone) => `A sua conta é encontrada com o ${phone}.`,
  loginEmail: 'Endereço de e-mail', loginEmailDetail: 'Com o seu e-mail — sem custos de SMS.', yourEmail: 'O seu e-mail',
  shareIntro: 'Último passo, opcional: dê a conhecer a Tropicaura aos seus próximos no WhatsApp — grátis.',
  shareButton: 'Partilhar no WhatsApp',
  shareText: (url) => `Descobre a Tropicaura: frutas e legumes do Senegal, frescos, secos e transformados. ${url}`,
  create: 'Criar a minha conta',
  errors: {
    name: 'Indique o seu nome.', company: 'Indique o nome da sua empresa.',
    phone: 'Indique um número com o indicativo do país, por exemplo +221 77 123 45 67.',
    country: 'Escolha o seu país: as ofertas e os produtos dependem dele.',
    email: 'Este endereço parece incompleto. Corrija-o ou deixe o campo vazio.',
    whatsapp: 'Indique o seu número de WhatsApp com o indicativo do país: é lá que lhe escrevemos.',
    loginEmail: 'Indique um endereço de e-mail válido para este modo de acesso.',
  },
};
