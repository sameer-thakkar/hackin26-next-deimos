import { PT as PT_AQUA } from '@headout/aqua/src/constants/labels/português';

export const PT = {
	...PT_AQUA,
	OR: 'ou',
	/* ************* City Page *************** */
	CTP_CFP_NOT_IN_YOUR_CITY: 'Não está na sua cidade?',
	CTP_CFP_FRET_NOT: 'Não se preocupe, há mais opções para você',
	CTP_CFP_BESTSELLERS: {
		title: 'Mais vendido',
		description: 'Encontre nossas experiências mais populares',
	},
	CTP_CFP_COLLECTIONS: {
		title: 'Coleções',
		description: 'Descubra experiências similares',
	},
	CTP_CFP_TOP_TEN_EXP: 'Experiências Top 10',
	CTP_CFP_TOP_EXP_IN_CITY: {
		title: 'Melhores Experiências em {0}',
		description: 'Atividades escolhidas a dedo só para você',
	},
	BROWSE_BY_CATEGORIES: 'Buscar por categorias',
	CTP_CFP_THIS_WEEK_ONLY: 'Apenas Esta Semana',
	CTP_CFP_HEADOUT_PICKS: {
		title: 'Melhores recomendações da Headout',
		description: 'Atividades escolhidas a dedo só para você',
	},
	CTP_STAY_AT_HOME_GIFT: {
		title: 'O presente perfeito para curtir em casa',
		description:
			'Em busca de um presente perfeito para seus entes queridos que seja incrível, fácil de comprar e seguro? Já encontramos para você!',
		CTA: 'Vamos lá',
	},

	/* ************* Tourlist Page *************** */
	// mobile categoryPage.jsx, image - https://imgur.com/MKkLkKK.jpg
	CP_SORT_POPULARITY: 'Mais Populares',
	CP_OUR_RECOMMENDATION: 'Nossas Recomendações',
	CP_PRICE_LOW_HIGH: 'Preço (mais barato ao mais caro)',
	CP_PRICE_HIGH_LOW: 'Preço (mais caro ao mais barato)',
	WHAT_CUSTOMERS_LOVE: 'O que os participantes amaram sobre {0} em {1}',

	// mobile expandedCategoryPage.jsx
	CPEX_TITLE: 'Em dúvida? Escolha a partir de nossas sugestões',
	CPEX_VIEW_ALL: 'Ver todas as Experiências',
	// filters.jsx , image - https://imgur.com/YOtHkS2.jpg
	CPF_TITLE: 'Filtros',
	CPF_SORT_BY: 'Listar por',
	CPF_PRICE_RANGE: 'Faixa de preço',
	CPF_EVENT_TIME: 'Hora da experiência',
	CPF_EVENT_DATE: 'Data da experiência',
	CPF_CTA: 'Aplicar filtros',
	CPF_RESET: 'Resetar filtros',

	// timeFilters.jsx, image - https://imgur.com/eMd94jf.jpg
	CPTF_MORNING: 'Manhã',
	CPTF_NOON: 'Tarde',
	CPTF_EVE: 'Entardecer',
	CPTF_NIGHT: 'Noite',
	TIME_ONWARDS: 'a partir das {0}',
	FROM_TO_TIME: 'das {0} às {1}',

	// Mobile Sticky Footer, image - https://imgur.com/jgvZWiO.jpg
	STICKY_FOOTER: {
		HEADING: {
			PROFILE: 'Perfil',
			CITIES: 'Cidades',
			EXPLORE: 'Explore',
			COLLECTIONS: 'Coleções',
			SEARCH: 'Pesquisar',
			HELP: 'Ajuda',
			MORE: 'Mais',
			ACCOUNT: 'Conta',
		},
	},
	CFP_OUR_COLLECTIONS: 'Nossas Coleções',
	CT_HEADER: 'Cidades mais Populares',

	/* ************* Product Page *************** */
	// bookButtonCard.jsx
	BBC_FROM: 'a partir de',
	BBC_BEST_DISCOUNT: 'até {0}% de desconto',
	BBC_SAVE_DISCOUNT: 'Economize {0}%',
	BBC_CTA_SELECT_DATE: 'Selecione uma data',
	BBC_CTA_PICK_DATE: 'Escolha uma data',
	BBC_BEST_PRICE: 'Garantia de melhor preço',
	BBC_CASHBACK_INFO:
		'Você recebe {0} em cashback ao comprar esta experiência. ' +
		'O valor em cashback será automaticamente adicionado a sua conta Headout e poderá ser utilizado em sua próxima reserva com a Headout.',
	BBC_LOGIN_INFO:
		'Faça login e receba {0} em Cashback como créditos Headout. ' +
		'Utilize-os em sua próxima experiência para poupar. Validade ilimitada.',

	//productCard.jsx
	//Newly Arrived
	PRODUCT_CARD: {
		CASHBACK: '{0} em Cashback',
		SAVE: 'Economize {0}%',
	},

	// contentBookButton.jsx
	CBB_CHECK_AVAIL: 'Verificar disponibilidade',
	CBB_CTA: 'Vamos lá',

	// supportcard.jsx, PPSC , pp-> Product page
	PPSC_CONTACT_TITLE: 'Tem alguma dúvida?',
	PPSC_CONTACT_DESC: 'Entre em contato com nosso atendimento 24h',

	// headoutPitch.jsx, PPHP
	PPHP_PITCH_1: 'Plataforma utilizada por mais de 100 mil pessoas todo mês',
	PPHP_PITCH_2: 'Os menores preços e disponibilidades de última hora',
	PPHP_PITCH_3: 'Descubra e aproveite mais de 15 mil experiências',
	PPHP_PITCH_4: 'Confira as avaliações e fotos profissionais',

	// productRating.jsx, PPPR,
	PPPR_SEE_TOP: 'Ver melhores comentários',
	RATINGS: { singular: 'Avaliação', plural: 'Avaliações' },

	// productPageDescriptors.jsx, PPD
	PPD_MOBILE_TICKET: 'Ingressos eletrônicos',
	PPD_HOTEL_PICKUP: 'Traslado do hotel',
	PPD_INSTANT_CONFIRMATION: 'Confirmação instantânea',
	PPD_SKIP_LINE: 'Sem filas',
	PPD_FLEXI_DATE: 'Datas flexíveis',
	FLEXIBLE_DURATION: 'Duração flexível',
	PPD_FREE_CANCEL: 'Cancelamento gratuito',
	PPD_DURATION: 'Duração: {0}',
	PPD_AUDIO_GUIDE: 'Audioguia',
	PPD_GUIDED_TOUR: 'Tour guiado',
	PPD_RETURN_TRANSFERS: 'Inclui translado',
	PPD_MEALS_INCLUDED: 'Refeição incluída',
	PPD_VALIDITY: 'Validade prolongada',
	PPD_GROUP_SIZE: 'Tamanho do grupo: {0}',
	GET_CASHBACK: 'Receba {0} em cashback',

	// productPage.jsx, PP
	PP_HEADING_HIGHLIGHTS: 'Destaques',
	PP_HEADING_INCLUSIONS: 'Inclui',
	PP_HEADING_EXCLUSIONS: 'Não inclui',
	PP_HEADING_ADD_INFO: 'Informações adicionais',
	PP_HEADING_SIMILAR_PROD: 'Outras experiências similares a {0}',
	PP_HEADING_MY_TICKETS: 'Ingressos',
	PP_HEADING_WHERE: 'Onde?',
	PP_LABEL_VIEW_GMAP: 'Veja no Google Maps',
	PP_TRENDING: 'Mais Vistos',

	// readMoreBox.jsx, PPRM
	PPRM_READ_MORE: '+ Leia mais',

	// reviewSection.jsx, image - https://imgur.com/bQPs06G.jpg
	PPRS_RATINGS_AND_REVIEWS: 'Avaliações e comentários',
	PPRS_REVIEWS_WITH_COUNT: 'Avaliações e comentários ({0})',
	PPPR_SHOW_MORE_CTA: 'Ver mais comentários',
	PPPR_OUT_OF_5: 'de 5',
	RATING_LEVEL: {
		5: 'Excelente',
		4: 'Muito Bom',
		3: 'Mediano',
		2: 'Ruim',
		1: 'Péssimo',
	},
	PPPR_LOAD_MORE: 'Mostrar mais {0} comentários',
	CUSTOMER_REVIEWS: '{0} comentários de clientes',
	REVIEW_COUNT: '{0} comentários',
	COLLECTIONS_IN: 'Coleções em {0}',
	EXPERIENCES_IN: '{0} Experiências em {1}',
	TOP_COLLECTIONS_IN: 'Melhores coleções em {0}',
	TOP_COLLECTIONS: 'Melhores Coleções',
	FILTER: 'Filtrar',
	SORT_BY: 'Ordenar por',
	RECENT: 'Mais recentes',
	RATING_HIGH_TO_LOW: 'Classificação: Alta a baixa',
	RATING_LOW_TO_HIGH: 'Classificação: Baixa a alta',
	TOP_REVIEWS: 'Principais avaliações',
	APPLY: 'Aplicar',
	RESET: 'Redefinir',
	SEE_MORE: 'Ver mais',
	SEE_LESS: 'Ver menos',
	READ_MORE: 'Saiba mais',
	MORE_PHOTO: 'foto',
	MORE_PHOTOS: 'fotos',

	// productBottomTrsutInfo.jsx PBTI
	PBTI_TITLE_1: 'PAGAMENTO 100% SEGURO',
	PBTI_TITLE_2: 'TRUSTPAY',
	PBTI_TITLE_3: 'TEM ALGUMA PERGUNTA?',
	PBTI_TITLE_4: 'RESERVE DURANTE A VIAGEM',
	PBTI_DESC_1: 'Aceitamos os principais cartões de crédito e débito',
	PBTI_DESC_2: 'Pagamento 100% seguro e garantia dos melhores preços',
	PBTI_DESC_3:
		'Chat ao vivo 24h com nosso atendimento ou busque nas perguntas frequentes',
	PBTI_DESC_4: 'Baixe o app e receba ofertas exclusivas',

	// missingAnyInfo.jsx
	YES: 'Sim',
	NO: 'Não',
	PPMI_MISSING_ANY_INFO: 'Faltou alguma informação?',
	PPMO_LET_US_KNOW: 'Conte-nos o que ficou faltando no ',
	PPMI_CHAT: 'CHAT',
	PPMI_THANKS: 'Agradecemos pela opinião.',

	// common
	VP_SEAT: { singular: 'Assento', plural: 'Assentos' },
	VP_UNDO: 'DESFAZER',
	VP_SEAT_REMOVED: 'foi removido',
	// image - https://imgur.com/AFMdJpF.jpg
	// selectScreen.jsx
	VP_TITLE_DATE: 'Data da experiência',
	VP_TITLE_SELECT_DATE: 'Selecione uma data',
	VP_TITLE_TIME: 'Horário de início',
	VP_TITLE_SHOWTIME: 'Selecione um horário',
	VP_TITLE_SELECT_TIME: 'Selecione um horário de início',
	VP_TITLE_SELECT_TIME_SLOT: 'Selecione um horário de início',
	VP_TITLE_SELECT_PREFERENCE: 'Selecione uma opção',
	VP_YOUR_STARTING_TIME: 'Horário de início',
	BOOKING_PAGE_TIME: {
		HOUR: 'h',
		HOURS: 'h',
		MINUTE: 'min',
		MINUTES: 'min',
	},
	SM_SOLD_OUT: 'Esgotado',
	SM_REMOVE: 'Remover',
	//productMainSelect.jsx
	VP_TICKET_UNAVAILABLE: {
		normal: 'Ingressos não disponíveis',
		withDate: 'Ingressos não disponíveis para {0}',
	},
	// dateButton.jsx
	VPDB_TODAY: 'Hoje',
	VPDB_TOM: 'Amanhã',
	// timeSelector.jsx
	VPTS_SHOW_TIME: 'Horário do espetáculo:',
	// seatmapSeatsColumn.jsx
	VPSM_SEATS: 'Assentos',
	VPSM_YOUR_SEATS: 'Selecione os assentos',
	VPSM_SEATS_SELECTED: {
		SINGLE: '{0} assento selecionado',
		PLURAL: '{0} assentos selecionados',
	},
	VPSM_LOADING_SEATS: 'Carregando assentos ...',
	VPSM_SELECT_SEATS: 'Selecione os assentos no mapa para continuar!',
	VPSM_SEAT_ADDED: 'Assento adicionado',
	VPSM_SEAT_REMOVED: 'Assento removido',
	VPSM_SEAT_SOLD_OUT: 'Assentos esgotados. Tente outra data/hora',
	VPSM_ISI:
		'Nosso sistema vai escolher automaticamente o melhor assento disponível na área selecionada.',
	// horizontalDateList.jsx
	HORIZONTAL_DATE_LIST: {
		MORE_DATES: 'Mais Datas',
		FOOTNOTE: '* Preços exibidos em {0}',
		WHICH_DAY: 'Que Dia?',
	},
	TIMELIST_TIMEZONE_DISCLAIMER:
		'*A hora de início está em seu fuso horário {0}',

	// timeListItem.jsx
	VPTLI_ENTER_INFO: 'Entre quando preferir no horário de funcionamento',

	// priceInfo.jsx
	VPPI_DISCOUNT: 'Desconto de {0}%',

	// tourItem.jsx
	VPVI_TICKETS_LEFT: 'Apenas {0} ingressos restantes',
	VPVI_TICKET_LEFT: 'Apenas 1 ingresso restante',
	VPVI_SELLING_FAST: 'Rápido, está esgotando!',
	VPVI_NEXT_AVAIL: 'próxima disponibilidade',
	VPVI_FLEX_ENTRY: 'Entrada flexível',
	VPVI_FREE_AUDIOGUIDE: 'Guia de áudio gratuito',
	VP_DATE_CHANGED: 'A data selecionada mudou para',

	// tourUtils.js
	VPVD_FIXED: 'Duração: {0}',
	VPVD_FIX_FLEXI: 'Duração: flexível',
	VPVD_FLEXI_FLEXI: 'Duração: quanto tempo você quiser',
	VPVS_STARTS: 'Abertura: {0}',
	STARTS_AT: 'Hora de início: {0}',
	OPENS_AT: 'Abre às: {0}',
	VPVS_CLOSES: 'Fechamento: {0}',
	VPVS_CLOSES_AT: 'Fecha às: {0}',
	VPVS_OPERATING_HOURS: 'Horário de funcionamento:\n{0} - {1}',

	// fromPrice.jsx
	SAVE_PERCENT: 'Economize {0}%',
	SAVE_UPTO_PERCENT: 'Economize até {0}%',

	// bottomBar.jsx
	NEXT: 'Continuar',
	PREVIOUS: 'Anterior',
	/* ************** Booking Page ******************* */
	// orderCard.jsx
	BPOC_STATUS: {
		PENDING: {
			bookingProcessStatus: 'Compra em processamento...',
			statusText: 'Ingressos enviados por e-mail!',
		},
		COMPLETED: {
			bookingProcessStatus: 'Compra finalizada',
			statusText: 'Ingressos enviados por e-mail',
		},
		CANCELLED: {
			bookingProcessStatus: 'Reembolso finalizado',
			statusText: 'Reserva Cancelada!',
		},
	},
	BPOC_VIEW_RESERVATION: 'Ver Reserva',
	// orderStatusSection.jsx
	BPOS_PAYMENT_CONFIRMED: 'Pagamento confirmado',
	BPOS_PAYMENT_UNCAPTURED: {
		STATUS: 'Pagamento pendente',
		DESCRIPTION: 'Seu pagamento ainda não foi confirmado',
	},

	/* ************** Previous Reservation Details ******************* */
	// orderDetails.jsx
	ORDER_DETAILS_HEADERS: {
		DATE: 'DATA DA RESERVA',
		CONTACT: 'INFORMAÇÕES DE CONTATO',
		SENT: 'INGRESSOS ENVIADOS A',
		WILL_BE_SENT: 'OS INGRESSOS SERÃO ENVIADOS A',
		LOCATION: 'LOCAL DA EXPERIÊNCIA',
		PAYMENT: 'FORMA DE PAGAMENTO',
	},

	/* ************** Checkout Page ******************* */
	CP_PERSON_TYPES: {
		ADULT: { singular: 'Adulto', plural: 'Adultos' },
		CHILD: { singular: 'Criança', plural: 'Crianças' },
		YOUTH: { singular: 'Jovem', plural: 'Jovens' },
		INFANT: { singular: 'Criança de Colo', plural: 'Crianças de Colo' },
		SENIOR: { singular: 'Idoso', plural: 'Idosos' },
		STUDENT: { singular: 'Estudante', plural: 'Estudantes' },
		MILITARY: { singular: 'Militar', plural: 'Militares' },
		MALE: { singular: 'Homem', plural: 'Homens' },
		FEMALE: { singular: 'Mulher', plural: 'Mulheres' },
		COUPLE: { singular: 'Casal', plural: 'Casais' },
		GENERAL: { singular: 'Geral', plural: 'Gerais' },
		EUR_STUDENT: {
			singular: 'Estudante da UE',
			plural: 'Estudantes da UE',
		},
		NON_EUR_STUDENT: {
			singular: 'Estudante fora da UE',
			plural: 'Estudantes fora da UE',
		},
		EUR_CHILD: { singular: 'Criança da UE', plural: 'Crianças da UE' },
		EUR_ADULT: { singular: 'Adulto da UE', plural: 'Adultos da UE' },
		NON_EUR_CHILD: {
			singular: 'Criança fora da UE',
			plural: 'Crianças fora da UE',
		},
		NON_EUR_ADULT: {
			singular: 'Adulto fora da UE',
			plural: 'Adultos fora da UE',
		},
		FAMILY: { singular: 'Família', plural: 'Famílias' },
		RESIDENT_IN_CATALONIA: {
			singular: 'Residente na Catalunha',
			plural: 'Residentes na Catalunha',
		},
		ADULT_REFUNDABLE: {
			singular: 'Adulto Reembolsável',
			plural: 'Adultos Reembolsáveis',
		},
		CHILD_REFUNDABLE: {
			singular: 'Criança Reembolsável',
			plural: 'Crianças Reembolsáveis',
		},
		GENERAL_REFUNDABLE: {
			singular: 'Ingresso Geral reembolsável',
			plural: 'Ingressos Gerais reembolsáveis',
		},
		SENIOR_REFUNDABLE: {
			singular: 'Idoso reembolsável',
			plural: 'Idosos reembolsáveis',
		},
		RESIDENT: { singular: 'Residente', plural: 'Residentes' },
		TOURIST: { singular: 'Turista', plural: 'Turistas' },
		DISCOUNTED_TICKETS: {
			singular: 'Ingresso com desconto',
			plural: 'Ingressos com desconto',
		},
		GROUP: { singular: 'Grupo', plural: 'Grupos' },
		PRIVATE_GROUP: { singular: 'Grupo privado', plural: 'Grupos privados' },
		SMALL_GROUP: { singular: 'Grupo pequeno', plural: 'Grupos pequenos' },
		UNEMPLOYED: { singular: 'Desempregado', plural: 'Desempregados' },
		REDUCED_PRICE: {
			singular: 'Preço reduzido',
			plural: 'Preços reduzidos',
		},
		DISABLED_PERSON: {
			singular: 'Pessoa com deficiência',
			plural: 'Pessoas com deficiências',
		},
		FAMILY_2_ADULT_1_CHILD: {
			singular: 'Família (2 adultos + 1 criança)',
			plural: 'Família (2 adultos + 1 criança)',
		},
		FAMILY_2_ADULT_2_CHILDREN: {
			singular: 'Família (2 adultos + 2 crianças)',
			plural: 'Família (2 adultos + 2 crianças)',
		},
		FAMILY_2_ADULT_3_CHILDREN: {
			singular: 'Família (2 adultos + 3 crianças)',
			plural: 'Família (2 adultos + 3 crianças)',
		},
		FAMILY_2_ADULT_4_CHILDREN: {
			singular: 'Família (2 adultos + 4 crianças)',
			plural: 'Família (2 adultos + 4 crianças)',
		},
		SWISS_TRAVEL_PASS: {
			singular: 'Swiss Travel Pass',
			plural: 'Swiss Travel Pass',
		},
		SWISS_HALF_FARE_CARD: {
			singular: 'Cartão Swiss Half Fare ou SBB G.A.',
			plural: 'Cartão Swiss Half Fare ou SBB G.A.',
		},
		PRIMARY_STUDENT: {
			singular: 'Primary Student',
			plural: 'Primary Students',
		},
		SECONDARY_STUDENT: {
			singular: 'Secondary Student',
			plural: 'Secondary Students',
		},
		EURAIL_PASS_HOLDER: {
			singular: 'Eurail Pass Holder',
			plural: 'Eurail Pass Holders',
		},
		MALAYSIAN_ADULT: {
			singular: 'Malaysian Adult',
			plural: 'Malaysian Adults',
		},
		NON_MALAYSIAN_ADULT: {
			singular: 'Non-Malaysian Adult',
			plural: 'Non-Malaysian Adults',
		},
		MALAYSIAN_CHILD: {
			singular: 'Malaysian Child',
			plural: 'Malaysian Children',
		},
		NON_MALAYSIAN_CHILD: {
			singular: 'Non-Malaysian Child',
			plural: 'Non-Malaysian Children',
		},
	},
	CP_ABOVE_X_YEAR: '{0} anos ou mais',
	CP_X_TO_Y_YEAR: 'de {0} a {1} anos',
	CP_UNDER_X_YEAR: 'Menos de {0} anos',
	CP_BREAKUP_SECTION_TYPES: {
		CASHBACK: {
			GUEST: 'Faça login para receber {0} de cashback!',
			LOGGED_IN: 'Você vai receber {0} de cashback!',
		},
		COUPON_DISCOUNT: 'Cupom de Desconto',
		DISCOUNT: 'Desconto',
		WALLET: 'Créditos na Carteira',
		FEES: 'Taxas',
	},
	CP_FEES_DESC: 'Some Dummy Text Here',
	CP_SELECT_NUMBER_OF_TIX: 'Selecione a quantidade de ingressos',
	SELECT_SCREEN_PROMOCODE_NOTE:
		'Você pode usar o código promocional na página de pagamento.',
	MIN_PAX_MESSAGE: 'Selecione uma quantidade mínima de {0} ingressos.',
	CP_ANY_AGE: 'Qualquer idade',
	CP_VALIDATION_TEXT: {
		SINGULAR: 'Selecione pelo menos um ingresso para continuar',
		PLURAL: 'Selecione no mínimo {0} para continuar',
	},
	CP_USER_DETAILS_FORM: 'Insira os dados do participante',
	CP_SUBTEXT_DETAILS_FORM:
		'Se estiver comprando para outra pessoa, insira os dados dela',
	CP_CONFIRM_BOOKING: 'CONFIRMAR MINHA RESERVA',
	CP_CTA: 'ÚLTIMO PASSO DA RESERVA',
	CP_YOU_PAY: 'Você pagará {0}',

	// bookingSummaryCard.jsx
	CP_RECEIVE_CASHBACK: 'Você vai receber {0} em cashback',
	CP_CASHBACK_DESCRIPTION: {
		line1: 'Esta experiência vem com uma oferta de recompensa em cashback',
		line2: 'O valor em cashback será automaticamente adicionado a sua conta Headout e poderá ser utilizado em sua próxima reserva com a Headout.',
		line3: 'Você deve estar logado para ter acesso a esta oferta.',
	},
	CP_BILLABLE: {
		CURRENCY: 'A compra será cobrada em {0}',
		DESCRIPTION:
			'O preço indicado está em {0} de acordo com a taxa de conversão atual. Seu cartão será cobrado em {1}',
	},
	CP_TOTAL_PAYABLE: 'Total a pagar',

	// trustIcons.jsx, image- https://imgur.com/K0tyAht.jpg
	CPTI_ENCRYPTION: 'Criptografia 256-bit',
	CPTI_BEST_PRICE: 'Garantia de melhor preço',
	CPTI_SUPPORT: 'Atendimento 24h',
	CPTI_GENUINE: 'Experiências Únicas',

	//checkoutDetailsComponent.jx
	CPCD_PROMO_CODE_APPLIED: 'Código promocional adicionado',

	// press.jsx , image- https://imgur.com/K0tyAht.jpg
	CPPT_ENTRIES: [
		{
			title: 'Apple',
			description:
				'"Destaque como um dos Melhores Apps de Viagem de 2016"',
		},
		{
			title: 'CNN Money',
			description: '"O melhor App para reservas de última hora."',
		},
		{
			title: 'TechCrunch',
			description:
				'"O App de Viagem que é um verdadeiro Concierge em seu bolso."',
		},
	],

	// promoCode.jsx
	CPPC_HAVE_COUPON: 'Tem um código promocional?',
	CPPC_ENTER_PROMO: 'Insira o código promocional',
	CPPC_COUPON_CODE_COPIES: 'Código do cupom copiado!',
	CPPC_COPY_CODE: 'COPIE O CÓDIGO',
	CPPC_COPY_DISCOUNT_CODE: 'COPIE O CÓDIGO DO DESCONTO',
	CPPC_TAP_TO_CODE: 'CLIQUE PARA COPIAR',
	CPPC_USE_CODE: {
		withTitle: '{0} Use o código {1} no checkout',
		withoutTitle: 'Use o código <strong>{0}</strong> no checkout',
	},
	CPPC_USE_CODE_CHECKOUT: {
		WITH_TITLE: '{0} Use o código {1} no checkout',
		WITHOUT_TITLE: 'Use o código <strong>{0}</strong> no checkout',
	},
	CPPC_USE_CODE_DISCOUNT: {
		WITH_TITLE: '{0} Use o código {1} para desconto.',
		WITHOUT_TITLE: 'Use o código <strong>{0}</strong> para desconto',
	},
	CPPC_APPLY: 'ADICIONAR',
	CPPC_HURRY_OFFER_ENDS_IN: 'Seja rápido, a oferta acaba em',
	CPPC_HURRY_LIMITED_TIME: 'Seja rápido, oferta por tempo limitado.',
	CPPC_LOGIN_BUTTON: 'Entre com o Facebook para usar o cupom',
	CPPC_DISCOUNT_CASHBACK_APPLIED:
		'{0} Adicionado. Você economizou {1} e vai receber {2} em cashback',
	CPPC_DISCOUNT_APPLIED: '{0} Adicionado. Você economizou {1}',
	CPPC_CASHBACK_APPLIED: '{0} Adicionado. Você vai receber {1} em cashback',

	CPUD_YOUR_DETAILS: 'Insira informações do participante',
	CPUD_ENTER_DETAILS: 'Insira informações do participante',
	CPUD_EMAIL: {
		description: 'Os detalhes da compra serão enviados por aqui',
		confirmationLabel: 'Confirmar e-mail',
		confirmationError: 'E-mails inseridos não correspondem',
	},
	CPUD_YOUR_TICKETS_SENT_HERE:
		'Os detalhes do pedido serão enviados por aqui',
	CPUD_MENTION_COUNTRY: 'Inclua o código do país',
	CPUD_ERROR_NAME: 'Por favor, insira um nome completo válido',
	CPUD_ERROR_EMAIL: 'Insira um e-mail válido',
	CPUD_DROPDOWN_HELP: 'Procure ou selecione sua opção',
	CPUD_NAME_HELPER_TEXT: 'Como em seu documento de identidade',
	PMPCMN_ADD_PMPCMN_FULL_NAME: 'Insira o nome completo',
	CPUD_ERROR_WEIGHT: 'Insira um peso válido',
	CPUD_ERROR_MAX_PAX: 'Máximo de {0} pessoas permitidas nesta experiência',
	CPUD_ENTER_CREDIT_CARD_EROR: 'Insira o nome como consta no cartão',
	CPUD_ENTER_VALID_CARD: 'Adicione um cartão válido',
	CPUD_MIN_CVV_ERROR: 'Pelo menos 3 caracteres devem ser inseridos',
	CPUD_EXPIRED_CARD_ERROR:
		'Este cartão está expirado, por favor, tente outro',

	CPCF_PHONE: {
		displayname: 'Número do celular',
		prompt: 'Insira o código do país',
	},
	CPCF_FIRST_NAME: { displayname: 'Nome', prompt: '' },
	CPCF_LAST_NAME: { displayname: 'Sobrenome', prompt: '' },

	CPUD_ERROR_VALUE: 'Insira um valor válido', // text input
	CPUD_CARD_ERROR_NAME: 'Insira um nome válido de titular do cartão',
	CPUD_CARD_ERROR_NUMBER: 'Insira um número válido de cartão',
	CPUD_CARD_ERROR_MONTH: 'Mês inválido',
	CPUD_CARD_ERROR_YEAR: 'Ano inválido',
	CPUD_CARD_ERROR_CVV: 'CVV inválido',
	SIGN_IN_TO_APPLY: {
		message: 'Faça o {0} na sua conta para usar o código de desconto.',
		sign_in: 'login',
	},

	//checkoutScreen.jsx
	CPPM_CONTEXT_ERROR_BOARD: {
		title: 'Puxa, este horário/preço não está mais disponível',
		description:
			'Parece que há muita procura por esta experiência. Poderia tentar novamente?',
		ctxtext: 'RESERVAR NOVAMENTE',
	},

	/* ***************** Checkout Page ************** */
	PMPCMN_RATING: 'Avaliação: {0} estrelas por {1} participantes',
	PMPCMN_FREE_CANCELLATION:
		'Cancelamento gratuito até 24 horas antes da experiência',
	PMPCMN_ENTER_PAYMENT_DETAILS: 'Insira detalhes do pagamento',
	PMPCMN_BOOK_TEXT:
		'Reservando para um(a) amigo(a)? Insira os detalhes dele(a)',
	GUESTS: 'Participantes',
	PMPCMN_WALLET_USED: 'Total usado da carteira',
	PMPCMN_ENTER_DETAILS: 'Insira seus detalhes',
	PMPCMN_NO_TICKETS_ERROR: 'Selecione pelo menos um ingresso para continuar',
	PMPCMN_NO_TICKETS_MESSAGE: 'Não há ingressos selecionados',
	PMPCMN_CONFIRM_EMAIL: 'Confirme o e-mail',
	PMPCMN_VERIFY_EMAIL_ERROR: `Ops! E-mails inseridos não correspondem`,
	PMPCMN_PHONE_NO_ERROR: 'Insira um número de telefone celular válido',
	PMPCMN_FULL_NAME: 'Nome Completo',
	PMPCMN_CARD_SECURE_TEXT:
		'Os detalhes do seu cartão estão protegidos com criptografia SSL de 2048 bits.',
	CPUD_CONFIRM_EMAIL_HELPER_TEXT: 'Só para garantir que está correto',
	CPUD_EMAIL_HELPER_TEXT: 'Enviaremos seus ingressos aqui',
	PHONE_HELPER_TEXT: {
		DEFAULT: 'Podemos entrar em contato para atualizações por aqui',
		WHATSAPP: 'Podemos enviar atualizações por SMS/Whatsapp',
	},
	CPUD_ERROR_PHONE: 'Insira um número de telefone válido',
	CP_CONFIRM_NAVIGATION:
		'Sua reserva está em andamento e pode ser afetada se você sair da página.',

	PMPCMN_PAYMENT_DETAILS: 'Adicione detalhes do pagamento',
	PMPCMN_LIKELY_TO_SELL_OUT: 'Deve esgotar em breve',
	PMPCMN_TERMS_1: "Ao clicar em '{0}' você concorda com nossos ",
	PMPCMN_TERMS_2: 'termos gerais',
	PMPCMN_TERMS_3: 'e ',
	PMPCMN_TERMS_4: 'política de privacidade',
	PMPCMN_PAY_PRICE: 'PAGAR {0}',
	PMP_TRUST_ENCRYPTION:
		'As informações do seu cartão serão criptografadas com o método SSL antes de serem transmitidas ao nosso operador de pagamentos seguros.',
	PMP_HEADOUT_PROMISE: {
		title: 'Promessa da Headout',
		description:
			'Na Headout, garantimos experiências de alta qualidade, os melhores preços e um ótimo atendimento ao cliente. Sempre.',
	},
	PMP_CTA_CONFIRM: '{0} | CONFIRMAR',

	// paymentCardComponent.jsx
	PMP_CARD_NUMBER: {
		title: 'Número do cartão',
		hint: 'Insira o número do cartão',
	},
	PMP_CARD_EXPIRY: { title: 'Vencimento', hint: 'MM/AA' },
	PMP_CARD_CVV: { title: 'CVV', hint: '' },
	PMP_HOLDER_NAME: {
		title: 'Nome do titular',
		hint: 'Insira o nome do titular do cartão',
	},
	PAYMENT_CARD: {
		ERROR: {
			INCOMPLETE: 'Incompleto',
			EXPIRED: 'Expirado',
		},
	},

	/* ********** Confirmation Page ******************* */
	// common
	BOOKING_ID: 'NÚMERO DA RESRVA',
	CNFCM_THIS_IS_NOT_FINAL_TICKET:
		'Este não é o seu ingresso. Um e-mail de confirmação será enviado para',
	CNFCM_SHARE_EXPERIENCE: 'Compartilhe esta experiência',
	CNFCM_SHARE: {
		FB: 'Compartilhar no Facebook',
		TWITTER: 'Compartilhar no Twitter',
		EMAIL: 'Compartilhar por e-mail',
	},
	// addTocalender.jsx
	CNF_ADD_TO_CALENDER: 'Adicionar ao Calendário',
	CNF_ADD_TO_GOOGLE_CALENDER: 'Adicionar ao Google Calendar',
	CNF_ADD_TO_I_CALENDER: 'Adicionar ao iCalendar',
	CNF_CONTINUE: {
		TITLE: {
			FACEBOOK: 'Continuar com Facebook',
			GOOGLE: 'Continuar com Google',
			APPLE: 'Continuar com Apple',
			EMAIL: 'Continuar com e-mail',
		},
		DESCRIPTION:
			'Tenha acesso as suas reservas, listas de desejos e mais cashback',
	},
	UPCOMING_MONTHS_STRIP: 'Datas não disponíveis em {0}',
	UPCOMING_MONTHS_STRIP_SINGLE_MONTH: 'Datas não disponíveis em {0}',
	LIMITED_DATES_AVAILABLE: 'Datas disponíveis limitadas',
	NO_EARLY_DATES: 'Não há datas anteriores disponíveis',
	// headerLoginBox.jsx
	HEADER_LOGIN_BOX: {
		WHY_JOIN_HEADOUT: 'Por que se inscrever com a Headout?',
		LOGIN_PITCH_1:
			'Receba ofertas e descontos exclusivos, disponíveis apenas para nossos membros',
		LOGIN_PITCH_2:
			'Crie seus próprios alertas e listas de desejo para não perder nada',
		LOGIN_PITCH_3:
			'Receba recomendações personalizadas e compre mais rápido',
	},
	// seatmapConfirmation.jsx
	CNFSM_YOU_GOT_CASHBACK: 'Oba! Você recebeu {0} em cashback.',
	// cashbackMissed.jsx
	JUST_MISSED_CASHBACK: 'Você deixou de receber cashback no valor de {0}!',
	CLAIM_CASHBACK: 'Peça seu cashback',
	CASHBACK_SIGN_IN: 'Receba-o agora mesmo ao fazer login com um clique.',
	// cashbackEligible.jsx
	CNF_CASHBACK_CONGRATS: 'Parabéns, {0}!',
	CNF_CASHBACK_ELIGIBLE: 'Você poderá receber {0} em cashback',
	/* ********** Generic ******************* */
	// whyHeadoutStrip.jsx
	GMHS_WHY_HEADOUT: 'Por que escolher a Headout?',
	GWHS_TITLE_DESKTOP:
		'Já servimos mais de 15 milhões de viajantes e estamos aqui para ajudar',
	GWHS_TITLE_MOBILE: 'Por que confiar na Headout?',
	GWHS_ITEMS_DESKTOP: [
		{
			title: 'Mais de 15 milhões',
			description:
				'de clientes satisfeitos com mais de 15 mil experiências',
		},
		{
			title: '',
			description:
				'Mais de 5 mil comentários verificados e 90% consideram nosso serviço excelente',
		},
		{
			title: 'Na imprensa',
			description: 'Destaque e recomendação nos melhores veículos',
		},
		{
			title: 'Atendimento 24h',
			description:
				'Tem alguma dúvida? Chat ao vivo com nosso atendimento em qualquer lugar a qualquer hora',
		},
	],
	GWHS_ITEMS_MOBILE: [
		{
			title: 'Mais de 15 milhões',
			description:
				'de clientes satisfeitos com mais de 15 mil experiências',
		},
		{
			title: '',
			description:
				'Mais de 5 mil comentários verificados e 90% consideram nosso serviço excelente',
		},
		{
			title: 'Na imprensa',
			description: 'Destaque e recomendação nos melhores veículos',
		},
	],

	//* ---------Desktop--------- *//
	/* ********** Category Page ******************* */
	// ProductNotFound.jsx
	DPCP_PRODUCT_NOT_FOUND: {
		withFilter: 'Nenhum produto encontrado com esses filtros.',
		withoutFilter: 'Nenhum produto a exibir.',
	},
	DPCP_SIDE_BAR_ALL_EXP: 'Todas as Experiências',
	DPCP_SIDE_BAR_BEST_SELLING: 'Experiências Mais Vendidas',
	DPCP_SIDE_BAR_TRENDING_NOW: 'Mais Vistos',
	/* ********** Profile Page ******************* */
	PROFILE_PAGE: {
		MARKUP_SECTION: {
			TITLE: 'Tipo de Markup',
			UPDATE_DESC: 'Atualizar Valor/Tipo do Markup',
			PERCENTAGE: 'Porcentagem do Markup',
			AMOUNT: 'Valor do Markup',
			TYPES: {
				ABSOLUT: 'Absoluto',
				PERCENTAGE: 'Porcentagem',
			},
		},
		INVITE_SECTION: {
			TITLE: 'Compartilhe e convide seus amigos!',
			TEXT: 'Ofereça $10 a amigos na Headout e receba $10 quando eles reservarem com a gente.',
			INVITE_FRIENDS: 'Convide Amigos',
		},
		HELP_SECTION: {
			DESC:
				'A ajuda está a apenas um clique de distância.' +
				'Tire suas dúvidas em nossa página de ajuda e perguntas frequentes.',
			LINK: 'Obter Ajuda',
		},
		CREDITS_SECTION: {
			EMPTY_CREDITS: {
				TITLE: 'Total de Créditos',
				NOTE: 'Você não tem créditos ainda. Reserve experiências com a Headout e receba créditos. Simples assim.',
				MESSAGE:
					'Reserve a sua próxima experiência para começar a ganhar créditos.',
			},
			INFO: {
				TITLE: 'Como funcionam os Créditos da Headout?',
				DESC:
					'Você pode usar os créditos para adquirir qualquer experiência da Headout em qualquer parte do mundo e economizar. ' +
					'Os créditos serão automaticamente adicionados no pagamento. O que está esperando?',
				MESSAGE: 'Seus créditos são válidos para sempre.',
			},
			EXPLORE: 'Explore as cidades mais populares',
			BROWSE: 'Navegue pelas Seleções da Headout',
		},
		NO_RESERVATIONS: 'Você ainda não fez nenhuma reserva',
		EXPLORE_NEW: 'Explore novas atividades',
		CITY: 'Cidade',
	},
	//wishListModal.jsx
	DPWL_DESCRIPTION: 'Esta experiência foi adicionada a sua lista de desejos.',
	DPWL_LOVE_THIS:
		'Gostou? Você só precisa fazer o login com o Facebook e sua lista de desejos estará pronta.',
	DPWL_PERSONALISE:
		'Você pode customizar suas listas criando uma lista de desejos personalizada abaixo.',
	/* ************** Booking Page ******************* */
	DPBPOC_STATUS: {
		PENDING: {
			subStatusText: 'Enviamos uma confirmação para {0}',
			statusText: 'Reserva confirmada!',
		},
		COMPLETED: {
			subStatusText: 'Enviamos uma confirmação para {0}',
			statusText: 'Reserva confirmada',
		},
		CANCELLED: {
			subStatusText: 'Reserva Cancelada!',
			statusText: 'Reserva Cancelada!',
		},
	},
	DPBPOC_TEXT: {
		PENDING:
			'Os detalhes de sua reserva serão enviados por e-mail logo após a compra.',
		CANCELLED:
			'O valor será recebido entre 2 e 7 dias, a depender do seu banco.',
	},
	DBPOC_OPEN_UNTIL: 'Aberto até {0}',
	/* ************** Confirmation Page ******************* */
	//productMainConfirmation.jsx

	DPCP_ALL_SET: '{0}, já está tudo certo!',
	DPCP_HOW_IT_WORKS: 'Como funciona?',
	DPCP_HANDPICK_ACTIVIY: {
		title: 'Outras experiências selecionadas para você',
		description: 'Porque apenas uma é muito pouco.',
	},

	// timesHeader.jsx
	VPTP_CHOOSE_ONE_OF_THE_BELOW: 'Escolha uma opção abaixo',

	/* ************** Checkout Page ******************* */
	// checkoutBookButton.jsx
	CPCB_ON_REQUEST: 'SOB PEDIDO',
	CPCB_PENDING: 'PENDENTE',
	CPCB_CONFIRM_N_PAY: 'Confirmar e pagar',
	CPCB_COMPLETE_MY_BOOKING: 'FINALIZAR MINHA RESERVA',
	// conceirgeOnRequest.jsx
	CPCOR_LIMITED_AVAILABILITY: {
		header: 'Os ingressos para esta data estão quase esgotados',
		content: {
			line1: 'Devido à alta demanda para esta experiência, por favor, entre em contato com nosso atendimento utilizando as opções abaixo',
			line2: 'Nossa dedicada equipe vai verificar quais ingressos ainda estão disponíveis e finalizar sua reserva',
			line3: 'Não há tempo de espera nas ligações',
		},
	},

	// customFields.jsx
	CPCF_EMAIL: {
		displayname: 'E-mail',
		prompt: 'Os detalhes do pedido serão enviados por aqui',
		confirmationPrompt: 'Por favor, confirme seu e-mail',
		confirmationLabel: 'Confirmar e-mail',
		confirmationError: 'NÃO CONFERE',
	},

	// paymentCardComponent.jsx
	DCPPD_CARD_EXPIRY: 'Vencimento (MM/AA)',
	/* ************** Review Page ******************* */
	RP_REVIEWED_IN: 'Avaliado em {0}',
	RP_SHOW_ALL_REVIEWS: 'Ver todos os comentários',
	RP_REVIEWS_FOR: 'Comentários de participantes sobre',
	BROWSE_PRODUCT: 'Buscar Produto',
	RP_OUT_OF_FIVE: 'De 5',
	CPGNP_TICKETS: 'Ingressos',

	/* ************** Header ******************* */
	HD_CHANGE_PLANS: 'Mudou de ideia? Sem problemas.',
	HD_FREE_CANCELLATION:
		'Cancelamento GRÁTIS em até {0} antes da sua experiência',
	HD_BEST_SELLERS: 'Mais vendidos',
	HD_BROWSE_BY: 'Busque por',
	HD_HEADOUT_PICKS: 'Seleções da Headout',

	/* ************** Footer ******************* */
	FT_HEADOUT_EXPERIENCE:
		'A Headout está construindo o futuro de nossas experiências nas cidades.',
	FT_CONTACT_EMAIL: 'Fale conosco por e-mail',
	FT_CAREERS: 'Trabalhe conosco',
	FT_PRIVACY_POLICY: 'Política de Privacidade',
	FT_TERMS_USE: 'Termos de Uso',
	FT_HUB: 'Hub dos parceiros provedores',
	FT_JOIN_HEADOUT: 'Seja parceiro da Headout',
	FT_MADE_WITH_LOVE_IN_HEADOUT: 'Feito com ❤️\u00A0para todo o 🌎',
	FT_ABOUT_US: 'Quem somos',
	FT_BLOG: 'Blog de Viagens',
	FT_COMPANY_BLOG: 'Blog da Empresa',
	CREATOR_PARTNERSHIPS: 'Parcerias com influenciadores',
	FT_AFFILIATES_PORTAL: 'Portal dos afiliados',
	FT_SP_SUPPORT: 'Suporte aos parceiros',
	FT_STUDENT_GRADUATE_DISCOUNT: 'Student Beans',

	//* ---------Common (Header/footer/extras)--------- *//
	CMN_GO_HOME: 'Ir para a Home',
	CMN_ABOUT_US: 'Sobre nós',
	CMN_SIGN_IN: 'Fazer login',
	CMN_DOWNLOAD_APP: 'Baixar o app',
	CMN_BACK: 'VOLTAR',
	CMN_AWESOME: 'Incrível!',
	CMN_NOTIFY_YOU: 'Entraremos em contato com você.',
	CMN_SEE_ALL: 'Ver tudo',
	CMN_EDIT: 'EDITAR',
	CMN_MODIFY: 'Alterar',
	CMN_PROMO_CODE: 'Código Promocional',
	CMN_HEADOUT_DISCOUNT: 'Desconto da Headout',
	CMN_HEADOUT_WALLET: 'Carteira Headout',
	CMN_FB_SIGN_IN: 'Faça login para reservar mais rápido',
	CMN_CONTIUE_AS_GUEST: 'Ou continue sem login',
	CMN_LIVE_CHAT: 'Tem uma dúvida? Chat ao vivo com nosso atendimento 24h',
	CMN_NEED_HELP: 'PRECISA DE AJUDA?',
	CMN_NEWLY_ARRIVED: 'Adicionados recentemente',
	CMN_HEADOUT_CREDITS: 'Créditos Headout',
	CMN_HEADOUT_GIFT_CREDITS: 'Cartão de presente Headout',
	CMN_NEW: 'Novo',
	CMN_LOADING: 'Carregando ... ',
	CMN_UNAVAILABLE: 'Indisponível',
	FROM: 'a partir de',
	CMN_SAVE_UPTO_PERCENT: 'Economize até {0}%',
	CMN_MORE: 'Mais',
	CMN_NOW: 'Agora',
	CMN_NOTE: 'NOTA:',
	CMN_PROCESSING: 'Processando',
	CMN_NEXT: 'CONTINUAR',
	CMN_SELECT: 'SELECIONAR',
	CMN_SOLD_OUT: 'ESGOTADO',
	CMN_BOOK: 'RESERVAR',
	CMN_DETAILS: { view: 'Ver detalhes', hide: 'Ocultar detalhes' },
	CMN_COPY_LINK: 'Copie este link',
	CMN_PARTNERS: 'Parceiros',
	CMN_CONTACT: {
		help: 'Ajuda',
		text: 'Contato',
		chat: 'Chat',
		chatWithUs: 'Chat with us',
		liveChat: 'Chat Ao Vivo',
		call: 'Ligue no {0}',
		callUs: 'Call us',
		callUsAt: 'Ligue-nos pelo {0}',
		callOurHelpline: 'Call us on our 24/7 helpline',
		email: 'E-mail',
		emailUs: 'Envie-nos um e-mail',
		facebookMessenger: 'Facebook Messenger',
		whatsapp: 'WhatsApp',
	},
	HELP: 'Ajuda',
	CMN_CLOSE: 'Fechar',
	PRODUCT_META_DESCRIPTION:
		'Compre seus ingressos para {0} {1} agora! Melhores ofertas e preços para {0}. Mais informações, horários, avaliações e fotos aqui.',
	TICKETS: 'Ingressos',
	TOURS: 'Tours',
	CATEGORIES: 'Categorias',
	DEALS: 'Ofertas',
	REVIEWS: 'Comentários',
	SIGHTSEEING: 'Passeios turísticos',
	BEST_PRICE: 'Melhor preço',
	CPGNP_GROUP_SIZE: 'Tamanho do grupo',
	INVENTORY_ALERT: {
		ALERT_HEADER: 'Esta experiência está indisponível',
		ALERT_CONTENT:
			'Enviaremos uma notificação quando os ingressos estiverem disponíveis online.',
		BUTTON_TEXT: 'Ativar notificação',
		INPUT_PLACEHOLDER: 'Adicione seu e-mail',
	},

	// Download Section
	DOWNLOAD_SECTION: {
		TITLE: 'Headout na viagem',
		SUBTITLE:
			'Baixe nosso app e finalize suas compras de um jeito mais rápido e fácil.\nPodemos enviar um link de download para começar agora mesmo!',
	},

	LANGUAGE: 'Idioma',
	CURRENCY: 'Moeda',
	SELECT_LANGUAGE: 'Selecionar idioma',
	SELECT_CURRENCY: 'Selecionar moeda',

	// Search Bar
	SEARCH_BAR: {
		CTA: 'Vamos lá',
		PLACEHOLDER: 'Buscar experiências',
		SELECT: 'Selecionar cidade',
	},

	// User Profile Page
	UPP_TABS: {
		RESERVATIONS: 'Minhas reservas',
		CREDITS: 'Créditos',
		SIGN_OUT: 'Sair',
		UPCOMING_RESERVATIONS: 'Próximas reservas',
		PREV_RESERVATIONS: 'Reservas passadas',
		UPCOMING: 'Próximas',
		PREV: 'Passadas',
		MANAGE: 'Gerencie suas reservas futuras e passadas',
		WISHLISTS: 'Lista de desejos',
		SETTINGS: 'Configurações',
		LEGAL: 'Informações legais',
		FAQ_SHORT: 'Preguntas frequentes',
		MY_ACCOUNT: 'Minha conta',
	},
	// CVR Boosters
	CVRB: {
		TRUST_ELEMENT:
			'Faça seu pedido com segurança e reserve com o melhor preço agora',
		ONLY: 'Apenas',
		SEAT_LEFT: 'assento restante',
		SEATS_LEFT: 'assentos restantes!',
		SELL_OUT_SOON: 'Deve esgotar em breve',
		NO_ADDITIONAL_FEE: 'Sem taxas adicionais',
		FREE_CANCELLATION: 'Cancelamento Grátis até {0}',
		PAPER_LESS: 'Vá sem papel! Receba seu ingresso no celular',
		PEOPLE_WATCHING: 'pessoas estão conferindo também',
		GET_TICKETS: 'COMPRAR INGRESSOS',
	},
	RESET_PASSWORD: {
		OLD_PASSWORD: 'SENHA ANTERIOR',
		NEW_PASSWORD: 'NOVA SENHA',
		CONFIRM_NEW_PASSWORD: 'CONFIRMAR NOVA SENHA',
		ERROR_TEXT: 'NÃO CONFERE',
	},

	VIEW_TICKETS: 'VER INGRESSOS',

	// SEATMAP_SELECT_PAGE
	SEATMAP_SELECT_PAGE: {
		CONFIRM_PAY: 'CONFIRMAR E PAGAR',
		SEATS: 'ASSENTOS',
		SELECT_DATE: 'SELECIONE A DATA',
		SELECT_SEATS: 'SELECIONE OS ASSENTOS',
		TIME: 'Hora',
		DATE: 'Data',
	},

	//MICROAUTH_PAGE
	MICROAUTH_PAGE: {
		VERIFY_OWNERSHIP: {
			HEADING: 'Verificar Titularidade do Cartão',
			TEXT:
				'Nosso operador de pagamentos indicou esta transação para uma verificação adicional' +
				'Isso é feito para proteger o titular do cartão e garantir que ele tenha sido legitimamente utilizado para esta reserva.\n',
			CHARGE_TEXT:
				'\nAcabamos de realizar uma cobrança de pequeno valor em seu cartão para verificação que será reembolsada automaticamente. ' +
				'Talvez você tenha recebido mensagens de texto ou e-mails confirmando essa cobrança. Também é possível verificá-la em seu extrato bancário. ' +
				'Para confirmar que você é o titular do cartão, por favor digite o valor exato da cobrança realizada no campo "Inserir valor" abaixo.',
		},
		VERIFY_MICROAUTH: {
			HEADING: 'Verificar a cobrança adicional',
			FAIL_HEADING:
				'Lamentamos, mas o valor da cobrança adicional digitado não está correto!',
			TEXT: 'Por favor, insira o valor exato que foi cobrado em seu cartão.',
			NOTE_TEXT:
				'Você deve fornecer a cobrança adicional feita no seu cartão para a verificação e não o pagamento original que você fez pela experiência.',
			FAIL_TEXT:
				'Como o valor inserido estava incorreto, não conseguimos verificar a legitimidade dessa transação.' +
				'Sua reserva foi cancelada e o valor total foi reembolsado.' +
				'O valor será devolvido em sua conta nas próximas 24 horas.',
			INVALID: 'Por favor, insira uma quantia válida',
			SUCCESS: 'Verificado com sucesso',
			FAIL: 'A verificação falhou',
		},
		VERIFY_EMAIL: {
			HEADING: {
				OR: 'Ou verifique por e-mail',
				FAIL: 'verificar por e-mail',
			},
			TEXT:
				'Caso você não tenha acesso ao seu extrato bancário neste momento ou a cobrança ainda não tenha sido faturada, ' +
				'você poderá verificá-la nas próximas 24 horas. ' +
				'Como alternativa, você também pode fornecer documentos adicionais que nos permitirão confirmar sua identidade como titular do cartão. ' +
				'Acabamos de enviar para o seu e-mail um link para verificação do valor da cobrança realizada ' +
				'assim como os documentos necessários para realizar manualmente a verificação de titularidade, caso você prefira. ' +
				'Você também pode entrar em contato com nossa equipe de atendimento para tirar outras dúvidas.',
			FAIL_TEXT:
				'Acabamos de enviar para o seu e-mail informações sobre os documentos necessários para verificar a titularidade manualmente. ' +
				'Siga os passos mencionados no e-mail para completar a verificação de titularidade do cartão.',
		},
		WHATS_THIS: {
			HEADING: 'O que é isso?',
			TEXT:
				'Temos o compromisso de defender a integridade transacional de cada pagamento realizado em nossa plataforma. ' +
				'Esta transação em particular foi indicada para verificação adicional por nosso operador de pagamentos. ' +
				'O passo adicional de segurança nos ajuda a proteger o titular do cartão e assegurar que este cartão foi legitimamente utilizado para esta reserva.',
		},
		MONEY: {
			HEADING: 'O que aconteceu com meu dinheiro?',
			TEXT:
				'Note que o valor da compra NÃO FOI debitado de seu cartão e seus ingressos ainda não estão reservados. ' +
				'Após completar a verificação, sua compra será processada. ' +
				'No entanto, se a verificação falhar ou você não realizar a verificação nas próximas 48 horas, todo o valor será reembolsado.',
		},
		FIND_CHARGE: {
			HEADING: 'Onde eu encontro esta cobrança?',
			TEXT:
				'Para encontrar a cobrança de verificação:\n' +
				'Faça o login no site do seu banco e procure uma autorização temporária realizada em seu cartão.\n' +
				'OU\t' +
				'Você pode ter recebido um SMS ou e-mail com a cobrança, caso tenha habilitado esses serviços.',
		},
		INPUT_SECTION: {
			FIELD_TEXT: 'Inserir valor',
			BUTTON_TEXT: 'Verificar',
			BUTTON_PROCESSING: 'Verificando',
			INVALID: 'INVÁLIDO',
		},
		RETRY: {
			ATTEMPTS_REMAINING_TEXT: '{0} de {1} tentativas restantes',
		},
	},

	// Free Tours
	FREE_TOUR_CONTENT: {
		HEADING: 'GANHE UMA EXCURSÃO A PÉ NO VALOR DE {0} DE GRAÇA',
		INFORMATION:
			'Descubra {0} de graça com uma excursão a pé que normalmente custa {1}.' +
			'Escolha uma data e prepare-se para conhecer os segredos por trás das atrações mais populares de {2}.',
		CTA: 'RECEBER AGORA',
		POPUP_COPY: 'COPIAR CÓDIGO',
		MOBILE_BANNER_TITLE: 'Receba sua excursão a pé gratuita',
	},
	// Dubai Free Sim
	FREE_SIM_CONTENT: {
		HEADING: 'RECEBA UM CARTÃO SIM CARD DE 5 AED DE GRAÇA',
		INFORMATION:
			'Peça o seu cartão SIM gratuito com um tempo de ligação no valor de 5 AED ao chegar à cidade de Dubai no Terminal 1 e 3!',
		CTA: 'RECEBER AGORA',
	},
	//friendsInvite.jsx
	FI_WAIT: 'Por favor, aguarde enquanto processamos seu login.',
	FI_TRY: 'Está com dificuldades? Entre em contato conosco.',
	// World Wide Search
	SEARCH_LIST_PAGE: {
		SHOW_MORE: 'Ver mais',
		WORLD_COLLECTION: 'Coleções pelo mundo',
		WORLD_EXPERIENCES: 'Experiências pelo mundo',
		SHOWING_RESULTS: 'Resultados para',
		NOTHING_FOUND: 'Não há resultados encontrados para {0}',
		NO_RESULT_FOUND: 'Não foi encontrado nenhum resultado',
		NO_RESULT_SUBTEXT:
			'Não foi possível encontrar nenhuma experiência que coincida com a sua busca.',
		GO_HOME: 'Voltar à página inicial',
	},
	// Browser not supported popup
	NOT_SUPPORTED_POPUP: {
		TITLE: 'Oh não, este navegador não é compatível.',
		DESC:
			'Infelizmente não trabalhamos com este navegador.\n' +
			'Para obter a melhor experiência, baixe a versão mais recente do Google Chrome, Safari, Firefox ou Microsoft Edge.',
	},
	//svgTourWrapper.jsx
	SVG_FLOW_VIEW_DESC:
		'Seus assentos serão juntos e com uma boa vista para o palco',
	//bookingSummaryCard.jsx, bookingSummarySeatmapCard.jsx
	YOU_SAVED: 'Você economizou',
	//tourWrapper.jsx
	SELECT_DATE_AND_TIME: 'Selecione data e hora',
	//singleDate.jsx
	NOT_AVAILABLE: 'Indisponível',

	//svgTourScreen.jsx
	SCREEN_TITLE: {
		DATE: 'Data',
		SHOWTIME: 'Horário do Espetáculo',
		PREFERENCE: 'Preferências',
		START_TIME: 'Horário de início',
	},
	//bookingCardBooking.jsx
	CARD_BOOKING_TITLE: {
		BOOKING_DETAILS: 'Detalhes da reserva',
		DATE: 'Data',
		TIME: 'Horário',
		SEATS: 'Assentos',
	},
	// Selector Modal
	SELECTOR_MODAL: {
		CURRENCY_CHANGE: 'Moeda alterada para {0}',
		LANGUAGE_CHANGE: 'Idioma alterado para {0}',
	},
	// Checkout Page
	CHECKOUT_PAGE: {
		PAY_WITH_CARD: 'Pagamento com cartão',
		SELECT_PAYMENT_OPTION: 'Selecione sua forma de pagamento',
		SUBSCRIPTION_TEXT:
			'Você terá acesso a ofertas exclusivas e personalizadas e a atualizações. E pode cancelar a inscrição a qualquer momento.',
		UNSUB_CHECKBOX_TEXT: {
			DEFAULT: 'Não desejo receber atualizações e ofertas',
			WHATSAPP:
				'Não desejo receber ofertas e recomendações por e-mail e atualizações pelo Whatsapp',
		},
		BOOK_WITH: 'Book with ',
	},
	// Don't change the keyNames as API provides that
	SEATMAP_SEATS_SELECTION: {
		UNAVAILABLE: 'O assento não está mais disponível.',
		SIDE_SEAT_LEFT_NOT_SELECTED:
			'Sua seleção deixa um único assento vazio ao lado. Por favor, selecione outra opção.”',
		SIDE_SEAT_RIGHT_NOT_SELECTED:
			'Sua seleção deixa um único assento vazio ao lado. Por favor, selecione outra opção.”',
		ERROR_MESSAGE:
			'A seleção não está disponível. Por favor, escolha outra opção.”',
	},
	PRICE_MARKUP: {
		BUTTON_STATE: {
			APPLYING: 'Aplicando',
			APPLY: 'Aplicar',
		},
		SUCCESS_MESSAGE: 'Markup applicado com sucesso',
		ERROR_MESSAGE: 'Markup não pode ser inferior a 0',
	},
	EXTRA_CHARGES: {
		SERVICE_FEE: {
			TEXT: 'Taxa de serviço',
			TOOLTIP_TEXT:
				'As taxas incluem cobranças de processamento de pagamentos e custos relativos aos fornecedores. Além de permitir que tenhamos um serviço de atendimento disponível 24h e possamos oferecer um mercado global seguro',
		},
	},
	// COVID-19 SANITARY ALERT
	SANITARY_ALERT: {
		TITLE: 'Sua segurança é nossa prioridade',
		DESCRIPTION:
			'Estamos tomando medidas significativas para melhorar a higienização do local, utilizando desinfetantes e a limpeza constante de superfícies. Há também um controle das multidões para evitar aglomerações de pessoas.',
		READ_MORE: 'Saiba mais',
	},
	EMERGENCY_BANNER: {
		MAIN_HEADING: 'Atualização sobre o COVID-19',
		SUB_HEADING:
			'Você é nossa prioridade. Consulte nossa página de ajuda para encontrar informações atualizadas sobre nossa política de cancelamento flexível.',
		READ_MORE: 'Saiba mais',
	},
	FREE_CANCELLATION_BANNER: {
		CANCELLATION_BEFORE_X_HOURS:
			'Cancelamento gratuito até {0} horas antes do início da sua experiência',
		CANCELLATION_ANYTIME:
			'Cancelamento gratuito a qualquer momento antes do início da sua experiência',
	},
	LOGIN_MODAL: {
		TITLE: 'Bem-vindo(a)',
		SUBTITLE:
			'Faça login para obter Cashback em créditos, ofertas únicas e descontos exclusivos',
		CONTINUE_BROWSING: 'Continue navegando',
	},
	EMAIL_LOGIN: {
		PLACEHOLDER: 'Endereço de e-mail',
		INPUT_ERROR: 'Por favor, insira um endereço de e-mail válido',
		INVALID: 'Endereço de e-mail inválido',
		FIELD_DESC:
			'Enviaremos um link ao seu e-mail para inscrevê-lo(a) imediatamente',
		SEND_LINK: 'Enviar link',
		CHECK: 'Verifique seu e-mail!',
		EMAIL_SENT: 'Email enviado',
		INSTRUCTIONS:
			'Para completar o login, clique no botão de ativação do e-mail que enviamos para {0}',
	},
	ATTRACTION_TRACKER_PAGE: {
		HEADING: 'Status ao vivo: maiores atrações pelo mundo',
		CONTENT: {
			TOP: 'No meio da pandemia da COVID-19, estamos mantendo uma lista de todas as principais atrações culturais importantes do mundo e seu status atual.',
			MIDDLE: 'A maioria destes marcos estão FECHADOS agora, porém mal podemos esperar o momento de mudança de seu status para ABERTO. Quando isso acontecer, pode apostar que a Headout estará pronta para ajudá-lo a viver as melhores experiências.',
			END: 'Até lá, cuide-se e mantenha-se saudável.',
		},
		OPEN_IN_NEW_TAB: 'Abrir em uma nova aba',
		LIVE: 'Atualizações dos status ao vivo',
		TRACK_ATTRACTION: 'Verifique o status da atração',
	},
	HEADOUT_FROM_HOME: {
		TITLE: 'Entediado dentro de casa?',
		DESC: 'Não fique mais. Nós da Headout encontramos uma maneira para você explorar o mundo do seu sofá.',
		CTA: 'VAMOS LÁ!',
	},
	FAQ: 'Perguntas frequentes',
	PURCHASE_AND_GIFT_CREDITS: {
		TOP_CITIES: 'Use seus créditos em qualquer lugar do mundo',
		HEADING:
			'Com os Créditos Headout você explora o mundo novamente da maneira mais fácil e flexível, além de fazer economia.',
		IS_GIFT_CREDITS: 'É um presente?',
		SELECT_CURRENCY: 'Selecione a moeda e o valor',
		CHAT_SECTION: {
			HEADING: 'Entre em nosso chat',
			SUB_TEXT: 'Caso tenha alguma pergunta',
		},
		CHAT_WITH_US: 'entrar em nosso chat aqui.',
		TOP_EXPERIENCES: 'Melhores Experiências',
		SLAB_TABS: {
			PRICE_GET: 'Adquira {0}',
			PRICE_PAY: 'por {0}',
			BOOSTER_TEXT: 'Mais popular',
			DISCOUNT_FIXED: 'Economize {0}%',
			DISCOUNT_CUSTOM: 'Economize até 20%',
			SELECT_AMOUNT: 'Escolha um valor',
			SELECT_AMOUNT_MODAL: 'Insira o total que gostaria de adquirir',
		},
		PITCH: {
			SAVE_MONEY: {
				HEADING: 'Economize 20% porque você merece',
				SUB_TEXT:
					'Sabemos que você mal pode esperar para sair por aí. E temos mais uma boa razão para isso. Nos próximos 7 dias, você pode adquirir nossos créditos com 20% de desconto. Vamos nessa!',
			},
			VALIDITY: {
				HEADING: 'Fácil e com flexibilidade',
				SUB_TEXT:
					'Uma vez adquiridos, seus créditos podem ser usados quando você quiser, em qualquer experiência, em qualquer lugar do mundo.',
			},
			GIFT: {
				HEADING:
					'Um presente perfeito, para você ou para quem você ama',
				SUB_TEXT:
					'Com os Créditos Headout, você pode se presentear ou presentear a quem você ama com um futuro cheio de incríveis experiências. Afinal, são motivos assim que alegram nosso futuro!',
			},
		},
		REDEEM: {
			SUNGLASSES_FACE: {
				HEADING: '1. Adquira os créditos',
				SUB_TEXT:
					'Ao finalizar a compra, você receberá um e-mail para confirmar o valor que foi adicionado a sua conta Headout.',
			},
			EXPLODING_HEAD: {
				HEADING: '2. Escolha uma experiência',
				SUB_TEXT:
					'Quando estiver pronto para planejar sua viagem, escolha uma experiência que deseja realizar. Seus créditos não têm data de validade.',
			},
			MONEY_MOUTH: {
				HEADING: '3. Economize e se divirta',
				SUB_TEXT:
					'Durante a reserva de uma experiência, seus créditos serão automaticamente adicionados na compra e você estará pronto para a aventura!',
			},
		},
		FAQ_QUESTIONS: {
			WHAT_IS_HEADOUT: {
				QUESTION: 'O que é a Headout?',
				ANSWER: 'Aventurar-se no mundo em que vivemos é fundamental para a felicidade coletiva. Headout é uma plataforma de experiências online e nossa missão é desbloquear a felicidade do mundo, conectando experiências de alta qualidade com as pessoas e dando-lhes a oportunidade de se divertirem e se inspirarem.',
			},
			REDEEM_CREDITS: {
				QUESTION: 'Como posso trocar ou usar os créditos?',
				ANSWER: 'Ao adquirir os créditos, você receberá um e-mail com instruções de como trocá-los. Os créditos serão adicionados a sua conta imediatamente e podem ser usados na compra de qualquer experiência em qualquer lugar e a qualquer momento. Sem condições determinadas.',
			},
			SEND_AS_GIFT: {
				QUESTION: 'Se quiser presentear alguém, como funciona o envio?',
				ANSWER: 'Se selecionar a opção presente, você pode adicionar o nome e o e-mail da pessoa a quem quer presentear. A pessoa receberá, então, um e-mail da Headout com os detalhes do presente e instruções sobre como usar os créditos. E você receberá um e-mail confirmando a compra e a entrega do presente.',
			},
			EXPIRY: {
				QUESTION: 'Os créditos têm data de validade?',
				ANSWER: 'Não! Você pode trocá-los quando quiser.',
			},
			TERMS_AND_CONDITION: {
				QUESTION: 'Quais são os termos e condições?',
				ANSWER: 'Não há termos e condições. A única coisa que deve considerar é que a troca dos créditos só pode ser feita após 4 semanas depois de adquirí-los.',
			},
			CHAT: {
				QUESTION: 'Onde consigo mais informações?',
				ANSWER: 'É fácil, basta',
			},
		},
		CUSTOM_AMOUNT_SECTION: {
			SELF_CREDIT: {
				HEADING: 'Insira o valor que gostaria de adquirir',
				SUB_TEXT:
					'Você receberá até 20% de desconto no valor total a pagar',
			},
			GIFT_CREDIT: {
				HEADING: 'Insira o valor que gostaria de adquirir',
				SUB_TEXT:
					'Você receberá até 20% de desconto no valor total a pagar',
			},
			CREDITS_GAINED_TEXT: {
				SELF_CREDIT: 'Você paga',
				GIFT_CREDIT: 'Você paga',
				TO_GET: 'para adquirir',
				DISCOUNT_PERCENT: '. {0}% de economia!',
			},
		},
		CTA_TEXT: {
			GET_CREDITS: 'Adquira Créditos Headout',
			BUY_NOW: 'Pagar agora',
		},
		BANNER: {
			HEADING:
				'Vamos viajar novamente! Economize hoje para explorar o mundo amanhã.',
			SUB_TEXT:
				'Receba até 20% de desconto nos Créditos Headout. Você pode usá-los para reservar qualquer experiência em qualquer lugar e a qualquer momento. Sem condições determinadas.',
			CTA: 'Adquirir Créditos Headout',
		},
	},
	DISCOUNTED_FUTURE: {
		INFO_HEADING: 'Reserve agora, viaje quando quiser e economize sempre',
		INFO_SUBHEADING:
			'Compre vouchers com desconto e faça sua visita quando preferir até {0}. Economize e apoie a indústria do turismo!',
		HEADING: 'Reserve agora, viaje quando quiser',
		KNOW_MORE: 'Saiba mais',
		CTA_TEXT: 'Reservar pra depois',
		CHECK_AVAILABILITY: 'Checar disponibilidade',
		SELECT_DATE_TIME: 'Selecione uma data específica para sua reserva',
		PITCH: {
			GO_ANYTIME: {
				HEADING: 'Escolha quando ir',
				SUB_TEXT:
					'Sabemos que é difícil planejar no momento, por isso você pode usar os vouchers em qualquer momento até {0}',
			},
			SAVE_MONEY: {
				HEADING: 'Economize dinheiro, afinal você merece',
				SUB_TEXT:
					'Oferecemos descontos incríveis que ajudam não apenas a economizar dinheiro, mas são também motivos para você querer viajar em breve',
			},
			BUCKET_LIST: {
				HEADING: 'Risque da sua lista de desejos',
				SUB_TEXT:
					'Estamos sempre planejando viajar pelo mundo e os próximos anos serão a melhor época para fazer acontecer - vamos lá!',
			},
		},
		BANNER: {
			TEXT: 'Como funciona a opção “Reservar pra depois”.',
			CTA: 'Saiba mais',
		},
		HOW_IT_WORKS: {
			HEADING: 'Como funciona?',
			INFORMATION: {
				PICK: {
					HEADING: 'Escolha a experiência que sempre quis viver',
					SUB_TEXT:
						'Estamos sempre planejando viajar pelo mundo e os próximos anos serão a melhor época para fazer acontecer - vamos lá!',
				},
				VOUCHER: {
					HEADING: 'Compre seu voucher',
					SUB_TEXT:
						"Todas as experiências sinalizadas com 'Compre agora, vá depois' podem ser adquiridas como um voucher flexível com descontos incríveis e resgatadas a qualquer momento antes de {0}.",
				},
				REDEEM: {
					HEADING: 'Resgate o valor e use sua reserva quando quiser',
					SUB_TEXT:
						'Você tem controle total e pode usar sua reserva na Headout quando confirmar seus planos.',
				},
			},
		},
		IMAGES_SECTION: {
			HEADING:
				'O mundo está esperando - vamos explorá-lo de novo em breve',
		},
		HAVE_QUESTION: 'Tem alguma pergunta?',
		CHAT_US: 'Entre no chat',
		FAQ_QUESTIONS: {
			PARAGRAPH: {
				WORKING: {
					QUESTION: 'O que é a opção "Reservar pra depois"?',
					ANSWER: 'Headout agora permite a você o conforto de reservar suas experiências favoritas, atrações, ingressos de entretenimento sem se comprometer com a data e hora. Você pode adquirir os produtos elegíveis no site Headout.com e optar por fazer a visita ou realizar a experiência em qualquer data futura até 31 de dezembro de 2021, conforme sua conveniência. Todos os produtos sob esta opção estão com descontos especiais. Quando estiver pronto para viajar e experimentar os produtos adquiridos, você pode usar a reserva escolhendo uma data e horário específicos para a mesma através do site Headout.com.',
				},
				DATE_TIME: {
					QUESTION:
						'Como posso adquirir ou usar a opção "Reservar pra depois" no site Headout.com? Quais produtos estão elegíveis para essa opção? ',
					ANSWER: 'Para produtos elegíveis no Headout.com, você pode escolher a opção de "Reservar para depois". Não é necessário selecionar a data e hora da visita imediatamente, você pode escolher qualquer hora e data de acordo com sua conveniência em uma data futura.',
				},
				USAGE: {
					QUESTION: 'Quando posso usar a reserva adquirida?',
					ANSWER: 'Você pode usar a reserva escolhendo a data e hora da sua visita a qualquer momento após 30 dias da data de compra, considerando também a data de reabertura do local.',
				},
				CANCEL: {
					QUESTION:
						'Qual é a política de cancelamento para essas reservas?',
					ANSWER: 'Não é possível alterar ou cancelar as reservas feitas com essa opção.',
				},
			},
			BULLETS_POINT: {
				LIMITS: {
					QUESTION:
						'Há restrições ou limitações na compra e uso dessas reservas? ',
					ANSWER: [
						'Descontos e cupons não podem ser utilizados para reservas com essa opção.',
						'Cashback ou créditos Headout em sua carteira Headout não podem ser usados para reservar/adquirir qualquer experiência com essa opção. ',
						'Ao usar sua reserva, escolhendo a data e hora, você não poderá alterá-la ou cancelá-la. As reservas também não poderão ser reembolsadas.',
					],
				},
				EXERCISE: {
					QUESTION: 'como usar essas reservas?',
					ANSWER: [
						'Você receberá um recibo e um comprovante de sua reserva futura para o produto selecionado após a conclusão do pagamento.',
						'Quando o local ou o produto selecionado abrir para visitas, você receberá um link da reserva por e-mail. Usando este link, você poderá selecionar a data e hora de sua preferência para a reserva, ou seja, utilizá-la. ',
						'Uma vez selecionada a data e hora preferidas, você receberá por e-mail um comprovante de confirmação e um ingresso da experiência. ',
						'Visite o local na data e horário selecionados e aproveite a experiência que você escolheu.',
					],
				},
			},
		},
		REGULAR_BOOKING: {
			HEADING: 'Comece a explorar agora',
			SUB_TEXT:
				'Selecione uma data para sua reserva. Não será possível alterar a data da reserva mais tarde.',
		},
		LEARN_MORE: 'Saiba mais',
		CONFIRMATION_PAGE: {
			BANNER: 'Enviaremos um link para o seu e-mail para selecionar uma data e hora nos próximos 30 dias ou após a abertura do local para os visitantes.',
			NEXT_STEPS: 'Próximos passos',
			PITCH: {
				LINK: {
					HEADING:
						'Você receberá um link da reserva por e-mail para selecionar data e hora nos próximos 30 dias ou quando o local abrir',
				},
				TIMING: {
					HEADING: 'Selecione a data e hora de sua preferência',
				},
				VISIT: {
					HEADING: 'Visite o local',
				},
			},
		},
	},
	WALLET_PAGE_BUY_CREDITS: {
		HEADING: 'Receba 25% de bônus em seus créditos!',
		SUB_TEXT:
			'Você também pode comprar créditos Headout e receber até 25% de bônus.',
		CTA_TEXT: 'Comprar agora',
		BASE_CURRENCY: 'Valor',
		VALIDITY: 'Seus créditos possuem validade ilimitada',
	},
	FUTURE_DISCOUNTS: {
		CONFIRMATION_PAGE: {
			HEADING: 'Pagamento confirmado',
			SUB_HEADING: 'Sua reserva realizada',
		},
	},
	TOTAL_PAID: 'Total pago',
	CBB_BOOK_NOW: 'Reserve agora',
	REFERRAL_PAGE: {
		GET_INSPIRED_SECTION: {
			TITLE: 'Inspire-se com estas incríveis experiências da Headout',
			TITLE_MOBILE: 'Inspire-se',
		},
		CITY_CARDS_SECTION: {
			TITLE: 'Encontre a Headout em 14 cidades',
		},
		BANNER: {
			BANNER_CENTER: {
				TITLE: {
					DEFAULT: 'Olá, {0} estão esperando por você.',
					OFFLINE:
						'Pedimos desculpas, nosso programa de recomendações está fora do ar. Voltaremos em breve.',
				},
				SUB_TEXT: {
					DEFAULT:
						'Você pode usar o crédito para descobrir e reservar incríveis excursões, atividades e experiências.',
					OFFLINE:
						'Porém, você ainda pode descobrir e reservar excursões incríveis, atividades e experiências.',
				},
			},
			BANNER_LEFT: {
				TITLE: 'Receba {0} em créditos da Headout',
				SUB_TEXT_1: 'Não sabe o que fazer no fim de semana?',
				SUB_TEXT_2: 'E saia para descobrir o mundo em sua volta!',
			},
			CUSTOMERS: {
				START: 'Mais de 5 milhões de pessoas',
				END: 'já usaram nossos serviços',
			},
			EXPERIENCES: {
				START: 'Mais de 15 mil',
				END: 'experiências para explorar',
			},
		},
		HEADOUT_DESCRIPTION: {
			TITLE: 'Headout é:',
			PITCH_1: {
				TEXT: 'Plataforma {0} usada por mais de {1} pessoas, todo mês',
				SPECIAL_TEXT_0: 'de confiança',
				SPECIAL_TEXT_1: '100 mil',
			},
			PITCH_2: {
				TEXT: 'A melhor forma de {0} pagando menos',
				SPECIAL_TEXT_0: 'se divertir',
			},
			PITCH_3: {
				TEXT: 'O lugar onde planos viram realidade, mesmo aqueles de {0}',
				SPECIAL_TEXT_0: 'última hora',
			},
			PITCH_4: {
				TEXT: 'A maneira de {0} mais de {1} experiências.',
				SPECIAL_TEXT_0: 'descobrir',
				SPECIAL_TEXT_1: '15 mil',
			},
		},
		HEADOUT_REVIEW: {
			SECTION_TITLE: 'Confira a opinião das pessoas',
			USER_REVIEWS: [
				{
					TITLE: 'Experiência incrível por um preço excepcional',
					CONTENT:
						'Nosso motorista para o deserto foi extremamente amigável e muito informativo. Em geral, um momento muito bom e recomendaria a todos os que estão de férias em Dubai!',
				},
				{
					TITLE: 'Ótimo atendimento ao cliente',
					CONTENT:
						'A representante da Headout estava lá prontamente às 19h30. Os assentos foram ótimos. Tudo correu perfeitamente bem do começo ao fim! Definitivamente recomendaria Headout a todos os meus amigos e familiares!',
				},
				{
					TITLE: 'Vale muito a pena!',
					CONTENT:
						'Estávamos na fila das Catacumbas em Paris por mais de uma hora e quase não nos movemos. Compramos, então, ingressos da Headout e os retiramos com um representante, entrando direto na atração depois. Isso nos poupou muito tempo.',
				},
			],
		},
		REASONS_WHY: {
			SECTION_TITLE:
				'Ainda não está convencido(a)? Aqui estão 3 razões para reservar com a Headout',
			PRICE_GUARANTEE: {
				TITLE: 'Garantia de melhor preço',
				DESCRIPTION:
					'Desfrute de acesso exclusivo aos preços mais baixos com disponibilidade de última hora.',
			},
			EXPERIENCES: {
				TITLE: 'Experiências exclusivas',
				DESCRIPTION:
					'De experiências pouco conhecidas a atrações populares, descubra o melhor da cidade.',
			},
			HELP: {
				TITLE: 'Atendimento 24x7',
				DESCRIPTION:
					'Tem alguma pergunta? Use o chat ao vivo com nossos especialistas locais em qualquer lugar, a qualquer momento.',
			},
		},
		REVIEW_CARD: {
			READ_MORE: 'Saiba mais',
		},
	},
	CITY_DROPDOWN: {
		DEFAULT_TEXT: 'Para onde?',
		SEARCH_BAR: 'Buscar experiências',
		CAROUSEL_HEADING: 'Destinos mais buscados',
	},
	CITY_SEARCH_PAGE: {
		HEADING: 'Para onde está indo?',
		HEADING_MOBILE: 'Buscar experiências',
		SEARCH_INPUT_PLACEHOLDER: 'Encontre sua próxima aventura aqui',
		CLOSE_CITIES: 'Os melhores destinos perto de você',
		ALL_LOCATION: 'Explore todas as cidades pelo mundo',
		RECENT_SEARCHES: 'Buscas recentes',
		USE_MY_LOCATION: 'Usar sua localização',
		TOP_LOCATION: 'Destinos mais buscados',
		EXPLORE_LOCATIONS: 'Explore todos os destinos',
		DIGITAL_EXPERIENCES: {
			HEADING:
				'Hmm, ainda não estamos presentes nesta cidade. Tente buscar por outra ou confira nossas Experiências Digitais.',
			CTA: 'Explorar as Experiências Digitais',
		},
		SEARCHING: 'Buscando...',
	},
	HOME_PAGE: {
		CITIES_HEADING: 'Explore os melhores destinos pelo mundo',
	},
	HEADER: {
		MORE_ELEMENTS_SECTION: {
			AFFILIATE_LOGIN: 'Login para afiliados',
			BLOG: 'Blog',
			PARTNER: 'Parceiros',
			ABOUT_US: 'Quem somos',
			DOWNLOAD_APP: 'Baixar o App',
		},
	},
	SELECT_OPTION: 'Selecionar uma opção',
	PLEASE_SELECT: 'Por favor, selecione uma opção',

	DOWNLOAD_APPS: {
		TITLE: 'O mundo a um clique de distância',
		SUB_HEADING:
			'Baixe o aplicativo da Headout e reserve ingressos em seu celular com ofertas especiais para o app. Somente vantagens para você!',
	},
	ALL_CATEGORIES: 'Todas as categorias ',

	VIEW_ALL: 'Ver tudo',
	COLLECTIONS_PAGE: {
		TOP_EXPERIENCES: 'Melhores experiências',
		COMPARISON_TABLE: {
			SELECT_DATE: 'Selecione uma data',
			DURATION: 'Duração',
			FLEXIBLE_DURATION: 'Flexível',
			INCLUSIONS: 'Inclusões',
			MORE_DETAILS: 'Mais detalhes',
			FREE_CANCELLATION: {
				HEADING: 'Cancelamento gratuito',
				NO_CANCELLATION:
					'Este ingresso não pode ser cancelado, mas pode ser reagendado mediante solicitação',
				PARTIAL_CANCELLATION:
					'Você pode cancelar com até {0} horas de antecedência da experiência para um reembolso completo.',
				FULL_CANCELLATION:
					'Cancele a qualquer momento antes do início da experiência.',
			},
			MORE_INCLUSIONS: 'Mais inclusões',
			LESS_INCLUSIONS: 'Menos inclusões',
			NEXT_AVAILABLE: 'Próxima data disponível',
		},
	},
	TOP_ATTRACTION: {
		GLOBAL: 'Melhores coisas para fazer no mundo',
		CITY: 'Melhores coisas para fazer em {0}',
		ALL: 'Todas as atrações em {0}',
	},
	THINGS_TO_DO: {
		CITY: 'Busque nas categorias',
	},
	CATEGORY_PAGE: {
		RESET: 'Remover filtros',
		ALL: 'Tudo',
		FILTER: 'Filtros',
		APPLY: 'Aplicar',
		CATEGORIES_CITY: 'Categorias em {0}',
		CATEGORIES_GLOBAL: 'Categorias pelo mundo',
		WORLDWIDE: 'pelo mundo',
		NUMBERS_OF_EXPERIENCES: '{0} experiências',
		NUMBERS_OF_EXPERIENCE: '{0} Experiência',
		NO_RESULTS_FOUND:
			'Não há produtos disponíveis. Por favor, tente ampliar sua busca.',
		ALL_CATEGORIES: 'Todas as experiências',
		MIN_PRICE: 'Preço mínimo',
		MAX_PRICE: 'Preço máximo',
	},
	SHOW_MORE: 'Ver mais',
	BREADCRUMB_HOME: 'Início',
	WORLDWIDE: 'pelo mundo',
	NEARBY_DESTINATION: 'Destinos próximos',
	IN: 'em',
	PAYMENT_METHOD: {
		CARD: 'Cartão de crédito ou débito',
		IDEAL_CHECKOUT: 'iDEAL',
	},

	// Wishlist
	MY_WISHLIST_SINGULAR: 'Minha lista de desejos',
	MY_WISHLIST_PLURAL: 'Minhas listas de desejos',
	LISTING_SINGULAR: '{0} listado',
	LISTING_PLURAL: '{0} listados',
	WISHLIST_CREATE_NEW: 'Criar nova lista de desejos',

	WISHLIST_CREATE_BUTTON: 'Criar',
	EXPLORE_MORE: 'EXPLORAR MAIS',
	WISHLIST_EMPTY_WISHLIST:
		'Ops! Parece que você esqueceu de preencher a lista de desejos.',
	// Wishlist toast notifs
	WISHLIST_TOAST_NEW_LIST: 'Nova lista de desejos criada',
	WISHLIST_TOAST_ADDED_TO_LIST: 'Adicionado à lista de desejos',
	WISHLIST_TOAST_REMOVED_FROM_LIST: 'Removido da lista de desejos',
	ADD_TO_WISHLIST: 'Adicionar à lista de desejos',
	WISHLIST_BTN_SAVED: 'Salvo',
	WISHLIST_BTN_SAVE: 'Salvar',

	// Loading spinner
	LOADING: 'Carregando...',
	// Welcome toast
	WELCOME_TOAST: 'Bem-vindo(a) {0}',
	//collection page/footer
	PLUS_MORE: '+{0} mais',

	AVAILABLE_ONLY_ON_DATE: 'A experiência está disponível apenas nesta data.',
	AVAILABLE_ONLY_ON_TIME:
		'A experiência está disponível apenas neste horário.',
	AVAILABLE_ONLY_ON_DATE_TIME:
		'A experiência está disponível apenas nesta data e horário.',
	UNAVAILABLE_ON_DATE: 'Indisponível nesta data.',
	SELECT_TICKET: 'Selecionar ingresso',
	PROCEED_TO_PAYMENT: 'Pagar',
	HERE: 'Aqui',
	ITINERARY_ID: 'Número do itinerário',
	SELECT_TICKET_TYPE: 'Selecione o tipo de ingresso',
	SELECT_PREFERRED_DATE: 'Selecione a data de sua preferência',
	SELECT_PREFERRED_TIME: 'Selecione o horário de sua preferência',
	SINGLE_TIME: 'Horário',
	SELECT_TIME: 'Selecione o horário de início',
	GROUP_PRICE_DISPLAYED: 'O preço apresentado é o total para o grupo',
	GROUP_OF: 'Grupo de {0}',
	ENTER_DETAILS: 'Insira os detalhes',
	PRIMARY_GUEST: 'Visitante principal',
	GUEST_NUMBER: 'Visitante {0}',
	NUMBER_OF_HOURS: '{0} horas',
	SHOW_ALL: 'Show all',
	SELECTED: 'Selecionada',
	NEXT_AVAILABLE: 'Próxima disponibilidade em',
	PREV_AVAILABLE: 'Próxima data disponível:',

	// Long Form Content
	LFC_FALLBACK_SUFFIX: 'Guia {0}',

	BOOSTERS: {
		COMBO: 'Combo',
		SELLING_OUT_FAST: 'Esgota rápido',
	},
	CHECKOUT_INACTIVITY_DESCRIPTION:
		'Reserva pendente, confirme nos próximos {0}',

	REQUEST_TIMEOUT_TRY_AGAIN:
		'A solicitaÁ„o levou muito tempo para ser executada. Tente novamente mais tarde.',

	// Choose Alternative Slots
	CHOOSE_ALTERNATIVE: {
		INVALID_LINK:
			'Looks like this link is invalid.\n' +
			'Please reply back to the original email with slots that work for you.',
		PLEASE_SELECT_VALID_SLOT: 'Selecione um hor·rio v·lido.',
		SLOT_UPDATED_SUCCESS:
			'O hor·rio foi remarcado com sucesso. VocÍ receber· seus ingressos em breve.',
	},

	PAGE_NO_UI: ' — Página {0}',
	PAGE_NO_META: ' (Página {0})',

	BANNER: {
		HEADING: 'As melhores experiências do mundo esperam por você.',
		SUBHEADING:
			'Encontre experiências incríveis selecionadas por especialistas. Consiga descontos de última hora, economize com cashback e muito mais.',
	},
	BANNER_CITY: {
		HEADING: 'As melhores coisas para fazer em {0}.',
		SUB_HEADING:
			'Encontre o que de melhor {0} tem para oferecer em uma seleção feita por especialistas. Ofertas de última hora, ingressos imediatos, cashback e muito mais.',
	},

	COMBO_OF: 'Combo de {0} experiências',
	PLAN_YOUR_COMBO: 'Planeje seu combo',
	WHO_ALL: 'Quantos participantes?',
	WHAT_TIME: 'Qual é o horário de preferência?',
	COMBO_SUMMARY: 'Your Combo Summary',
	PAYMENT_VERIFICATION_FAILED: 'Falha na verificação do pagamento.',

	// Cancellation page
	CANCELLATION_CONFIRMATION_TEXT:
		'Confirme se deseja cancelar e receber um reembolso.',
	CANCELLATION_BUTTON_TEXT: 'Cancelar reserva',
	CANCELLATION_CONFIRMED_TEXT:
		'Sua reserva foi cancelada. Você receberá um e-mail confirmando o reembolso dentro de 30 minutos.',

	EARLIER_DATE_UNAVAILABLE: 'A data selecionada não está disponível',
	THINGS_TO_DO_IN_CITY: 'Coisas para fazer em {0}',
	CITY_TOURIST_ATTRACTIONS: 'Principais atrações em {0}',
	TOP_EXPERIENCES_IN_CITY: 'As melhores experiências em {0}',
	TOURIST_ATTRACTIONS: 'Principais atrações',
	IMPORTANT_INFORMATION: 'Informações importantes',
	POPULAR_THINGS_TO_DO: 'Experiências mais populares',

	PAYMENT_FAILURE_ERROR_MESSAGES: {
		'PAY-0700': 'Ocorreu um erro desconhecido com o gateway de pagamento.',
		'PAY-0701':
			'Cartão não encontrado, por favor tente um cartão diferente.',
		'PAY-0740':
			'Seu banco declinou esta transação. Isso pode ocorrer quando você está viajando ou realiza transações com valores mais altos do que o normal. Por favor, entre em contato com o seu banco para autorizar a transação ou use um cartão diferente.',
		'PAY-0741':
			'O seu cartão não está configurado para este tipo de transação. Por favor, ligue para seu banco para autorizar a transação ou use um cartão diferente.',
		'PAY-0742':
			'O seu cartão não tem fundos suficientes. Por favor, use um cartão diferente.',
		'PAY-0743':
			'O número do seu CVV estava incorreto. Por favor, tente novamente com o número correto.',
		'PAY-0744':
			'Os detalhes do seu cartão são inválidos. Por favor, tente novamente ou use um cartão diferente.',
		'PAY-0745':
			'Você excedeu o limite de retirada para este cartão de acordo com o seu banco. Por favor, tente com um cartão diferente.',
		'PAY-0746':
			'O seu banco recusou esta transação. Isso pode acontecer quando você viaja ou gasta valores mais altos do que o normal. Por favor, ligue para seu banco para autorizar a transação ou use um cartão diferente.',
		'PAY-0752':
			'Você está usando uma versão mais antiga do aplicativo. Por favor, atualize o aplicativo ou visite www.headout.com para reservar seus ingressos.',
		'PAY-0753':
			'Falha no pagamento: o e-mail de identificação usado para esta reserva pode ter sido colocado na lista negra pelo nosso gateway de pagamento. Por favor, tente novamente com um ID de e-mail diferente.',
		'PAY-0300': '',
	},

	INVALID_CARD_DETAILS: 'Os dados do cartão são inválidos',
	TRANSACTION_PROCESSING: 'Estamos processando sua transação!',
	DO_NOT_REFRESH: 'Não feche ou atualize esta página.',
	TRANSACTION_FAILED: 'Falha na transação',
	RETRY_PAYMENT: 'Tentar realizar o pagamento novamente',

	MUST_DO_THINGS_IN_CITY: 'Atrações imperdíveis em {0}',
	SEE_TICKETS: 'Ver ingressos',
	PARTNERS_SECTION_HEADING: 'Colaboramos com os melhores parceiros',
	CANCELLATION_POLICY_HEADING: 'Política de cancelamento',
	CANCELLATION_POLICY: {
		HEADING: 'Política de alteração',
		NON_CANCELLABLE_NON_RESCHEDULABLE:
			'Estes ingressos não podem ser cancelados ou alterados.',
		VALID_UNTIL_DATE:
			'Estes ingressos não podem ser cancelados. No entanto, você pode utilizá-los a qualquer momento até {0}.',
		VALID_WITHIN_NEXT_DAYS:
			'Estes ingressos não podem ser cancelados. No entanto, você pode utilizá-los a qualquer momento dentro dos próximos {0} dias.',
		VALID_WITHIN_NEXT_MONTHS:
			'Estes ingressos não podem ser cancelados. No entanto, você pode utilizá-los a qualquer momento dentro dos próximos {0} meses.',
		EXTENDED_BUT_UNKNOWN_VALIDITY:
			'Estes ingressos não podem ser cancelados. No entanto, eles são válidos por um período estendido.',
		NON_CANCELLABLE_BUT_RESCHEDULABLE:
			'Estes ingressos não podem ser cancelados. No entanto, eles podem ser alterados até {0} horas antes do início da experiência.',
		CANCELLABLE_HOURS:
			'Você pode cancelar estes ingressos até {0} horas antes do início da experiência para obter um reembolso total.',
		CANCELLABLE_DAYS:
			'Você pode cancelar estes ingressos até {0} dias antes do começo da experiência e receber um reembolso completo.',
		CANCELLABLE_UNTIL_DATE:
			'Você pode cancelar gratuitamente até as {0} do dia {1}.',
		NON_REFUNDABLE_TICKETS: 'Cancelamento Rigoroso',
		NON_CANCELLABLE_BUT_RESCHEDULABLE_BEFORE_TIME:
			'Estes ingressos não podem ser cancelados. No entanto, eles podem ser alterados até as {0} do dia {1}.',
		CANCELLABLE_UNTIL_TIME:
			'Você pode cancelar gratuitamente ente ingresso até as {0} do dia {1}.',
	},
	VALIDITY: {
		HEADING: 'Validade do ingresso',
		UNTIL_DATE: 'Estes ingressos são válidos até o dia {0}.',
		UNTIL_DAYS_FROM_PURCHASE:
			'Estes ingressos são válidos por {0} dias a partir da data da compra.',
		UNTIL_MONTHS_FROM_PURCHASE:
			'Estes ingressos são válidos por {0} meses a partir da data da compra.',
		EXTENDED_BUT_UNKNOWN_VALIDITY:
			'Estes ingressos são válidos por uma duração estendida. Os detalhes exatos serão informados no ingresso.',
		NO_EXTENDED_VALIDITY:
			'Estes ingressos são válidos somente para a data e hora selecionadas.',
		VALID_UNTIL: 'Válido até: {0}',
		VALID_FOR_MONTHS: 'Válido por: {0} meses',
		VALID_FOR_DAYS: 'Válido por: {0} dias',
	},
	NEARBY_CITIES_TO_EXPLORE: 'Cidades próximas',
	PAYPAL: {
		PAY_WITH: 'Pagar com',
	},
	SIMILAR_EXPERIENCES: 'Outras experiências que você pode gostar',
	SELECT_PAYMENT_METHOD: 'Selecione um meio de pagamento para prosseguir.',
	NUMBER_OF_PAYMENT_METHODS: '{0} opções disponíveis',

	RESCHEDULE_PAGE: {
		RESCHEDULE_IN_PROGRESS: 'Alteração em andamento',
		RESCHEDULE_IN_PROGRESS_PARAGRAPH:
			'Nossa equipe de reservas está trabalhando nisso. Você receberá uma atualização dentro de uma hora. Estas são as alterações solicitadas:',
		RESCHEDULE_SHEET_CTA: 'Confirmar',
	},
	BROWSE_BY_THEMES: {
		CATEGORY_SUB_IN_CITY: '{0} em {1}',
		VIEW_ALL_CATEGORY: 'Ver todas as experiências',
		VIEW_ALL_CATEGORY_SUB_IN_CITY: 'Ver {0} em {1}',
	},
	// ****************** Vox Audio Guide Help Page ************************
	HOW_TO_ACCESS_AUDIO_GUIDE: `Como acessar o audioguia?`,
	WE_HAVE_LISTED_DOWN_STEP_BY_STEP: `Montamos um passo a passo com as etapas para você`,
	STEP: `Etapa`,
	NUMERIC_ONE: `1`,
	DOWNLOAD_HEADOUT_APP: `Baixe o aplicativo da Headout no seu celular.`,
	NUMERIC_TWO: `2`,
	TAP_ON_ACCOUNT_ICON: `Clique no ícone da conta na barra de navegação.`,
	NUMERIC_THREE: `3`,
	SING_IN_WITH_EMAIL: `Entre com o e-mail utilizado para a reserva.`,
	NUMERIC_FOUR: `4`,
	FROM_THE_LIST_TAP_MY_BOOKING: `Na lista, clique em Minhas reservas.`,
	NUMERIC_FIVE: `5`,
	FIND_EXPERIENCE_AND_PLAY_AUDIO_GUIDE: `Encontre a experiência desejada e clique em audioguia.`,
	HAPPY_HEADOUTING: `Tenha uma ótima visita com a Headout!💜`,
	WE_HOPE_YOU_ENJOY_EXPERIENCE: `Esperamos que você aproveite a experiência. Não vemos a hora de te ter aqui de novo!`,
	WANDERFEST: {
		B1G1: 'Buy 1 Get 1 Free',
		B1G1_FREE: {
			HEADING: 'Buy 1 Get 1 free!',
			SUB_TEXT:
				'Grab this limited-time exclusive Buy 1 Get 1 ticket free offer as part of Wanderfest. ' +
				'The offer will be auto-applied on checkout.',
		},
		B1G1_FREE_EXTENDED: {
			HEADING: 'Buy 1 Get 1 free with extended validity!',
			SUB_TEXT:
				'Grab this limited-time exclusive Buy 1 Get 1 ticket free offer as part of Wanderfest. ' +
				'The offer will be auto-applied on checkout. Lock this deal now and go anytime with extended validity.',
		},
		FLAT_DISCOUNT: {
			HEADING: 'Flat discount!',
			SUB_TEXT:
				'Grab this limited time exclusive discount as part of Wanderfest. ' +
				'The offer will be auto-applied on checkout.',
		},
		FLAT_DISCOUNT_EXTENDED: {
			HEADING: 'Flat discount with extended validity!',
			SUB_TEXT:
				'Grab this limited time exclusive discount as part of Wanderfest. ' +
				'The offer will be auto-applied on checkout. ' +
				'Lock this great deal now and go anytime with extended validity.',
		},
		FLASH_SALE: 'Flash Sale',
		EXPLORE_MORE_OFFERS: 'Explore more offers',
		UAE_EXP_ON_SALE: 'As melhores experiências dos EAU com DESCONTO',
		UNBELIEVABLE_DISCOUNTS: `Descontos inacreditáveis e ofertas imperdíveis nas melhores atrações, atividades e experiências dos Emirados Árabes Unidos`,
		SEE_THE_DEALS: 'Aproveitar as ofertas',
	},
	BOOK_NOW_GO_LATER_BANNER: {
		HEADER: 'We love flexibility',
		DESCRIPTION: {
			WITHOUT_VALIDITY:
				'Enjoy the freedom to book without having to pick a date',
			WITH_VALIDITY: 'Enjoy the freedom to go anytime on or before',
		},
	},
};
