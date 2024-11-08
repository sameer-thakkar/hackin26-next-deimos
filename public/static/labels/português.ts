import { PT as PT_AQUA } from '@headout/aqua/src/constants/labels/português';

export const PT = {
	...PT_AQUA,
	OR: 'ou',
	AT: 'às',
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
		title: 'Melhores experiências em {0}',
		description: 'Atividades escolhidas a dedo só para você',
	},
	CITY_PAGE_TOP_EXP: 'As melhores experiências',
	CITY_PAGE_TOP_ATTR: 'As melhores atrações',
	ONE_EXP_TO_EXPLORE: '{0} experiência para explorar',
	TOTAL_EXPS_TO_EXPLORE: '{0} experiências para explorar',
	BROWSE_BY_CATEGORIES: 'Buscar por categorias',
	CTP_CFP_THIS_WEEK_ONLY: 'Apenas Esta Semana',
	CTP_CFP_RECENTLY_CHECKED: 'Vistos recentemente',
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
	CP_SORT_POPULARITY: 'Mais populares',
	CP_PICKED_FOR_YOU: 'Selecionados para você',
	CP_PRICE_LOW_HIGH: 'Preço (do menor ao maior)',
	CP_PRICE_HIGH_LOW: 'Preço (do maior ao menor)',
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
			GETHELP: 'ASSISTÊNCIA 24 H',
			COMPANY: 'Empresa',
			ACCEPTED_PAYMENTS: 'Métodos de pagamento',
		},
	},
	CFP_OUR_COLLECTIONS: 'Nossas Coleções',
	CT_HEADER: 'Cidades mais Populares',

	/* ************* Product Page *************** */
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
	LAST_ENTRY: 'Último acesso:',
	CLOSED: 'Fechado',
	OPERATING_HOURS: 'Horário de funcionamento',
	SELECT_SCHEDULE: 'Selecione o período',
	OPEN_TODAY: 'Aberto hoje: {0} - {1}',
	OPENS_ON: 'Abre {0} às {1}',

	//productCard.jsx
	//Newly Arrived
	PRODUCT_CARD: {
		CASHBACK: '{0} em Cashback',
		SAVE: 'Economize {0}%',
		YOUR_PICK: 'Sua escolha',
	},

	// contentBookButton.jsx
	CBB_CHECK_AVAIL: 'Verificar disponibilidade',
	CBB_CTA: 'Vamos lá',

	// supportcard.jsx, PPSC , pp-> Product page
	PPSC_CONTACT_TITLE: 'Tem alguma dúvida?',
	PPSC_CONTACT_DESC: 'Entre em contato com nosso atendimento 24h',

	PPHP_PITCH_1: 'Plataforma utilizada por mais de 100 mil pessoas todo mês',
	PPHP_PITCH_2: 'Os menores preços e disponibilidades de última hora',
	PPHP_PITCH_3: 'Descubra e aproveite mais de 20 mil experiências',
	PPHP_PITCH_4: 'Confira as avaliações e fotos profissionais',

	// productRating.jsx, PPPR,
	PPPR_SEE_TOP: 'Ver melhores comentários',
	RATINGS: { singular: 'avaliação', plural: 'avaliações' },

	// productPageDescriptors.jsx, PPD
	PPD_MOBILE_TICKET: 'Ingressos eletrônicos',
	PPD_HOTEL_PICKUP: 'Traslado do hotel',
	PPD_INSTANT_CONFIRMATION: 'Confirmação instantânea',
	PPD_SKIP_LINE: 'Sem filas',
	PPD_FLEXI_DATE: 'Datas flexíveis',
	FLEXIBLE_DURATION: 'Duração flexível',
	PPD_FLEXIBLE_DURATION: 'Explore no seu ritmo',
	PPD_FLEXIBLE_DURATION_SUBTEXT:
		'Escolha a hora de entrada, fique o tempo que quiser',
	PPD_FREE_CANCEL: 'Cancelamento gratuito',
	PPD_AUDIO_GUIDE: 'Audioguia',
	PPD_AUDIO_GUIDE_SUBTEXT:
		'Melhore sua experiência com um audioguia multilíngue',
	PPD_GUIDED_TOUR: 'Tour guiado',
	PPD_RETURN_TRANSFERS: 'Inclui translado',
	PPD_MEALS_INCLUDED: 'Refeição incluída',
	PPD_MEALS_INCLUDED_SUBTEXT:
		'Aproveite uma deliciosa refeição como parte de sua experiência',
	PPD_VALIDITY: 'Validade prolongada',
	PPD_GROUP_SIZE: 'Tamanho do grupo: {0}',
	PPD_VIEW_TIMINGS: 'Ver horários',
	PPD_OPEN_TODAY: 'Aberto hoje',
	PPD_OPENS_TODAY: 'Abre hoje: {0} - {1}',
	PPD_OPENS_TOMORROW: 'Abre amanhã',
	PPD_OPENS_ON: 'Abre {0}',
	PPD_CLOSES_AT: 'Fecha às {0}',
	PPD_EXTENDED_VALIDITY:
		'Visite a qualquer momento até {0} sem se preocupar com a escolha da data hoje',
	GET_CASHBACK: 'Receba {0} em cashback',
	GET_CASHBACK_HEADER: 'Ganhe {0} de cashback em créditos Headout',
	GET_CASHBACK_INFO: 'Use-os para economizar mais na sua próxima reserva',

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
	PP_MACHINE_TRANSLATED_CALLOUT_HEADING_TRANSLATED:
		'Algumas informações desta página foram automaticamente traduzidas.',
	PP_MACHINE_TRANSLATED_CALLOUT_HEADING_ORIGINAL:
		'O conteúdo desta página está no idioma original.',
	PP_MACHINE_TRANSLATED_CALLOUT_CTA_TEXT_ORIGINAL:
		'Veja o conteúdo original em inglês',
	PP_MACHINE_TRANSLATED_CALLOUT_CTA_TEXT_TRANSLATED:
		'Veja o conteúdo traduzido em {0}',
	PP_SCROLL_TO_TOP: 'Voltar ao topo',
	// readMoreBox.jsx, PPRM
	PPRM_READ_MORE: '+ Leia mais',

	// reviewSection.jsx, image - https://imgur.com/bQPs06G.jpg
	PPRS_RATINGS_AND_REVIEWS: 'Avaliações e comentários',
	PPRS_REVIEWS_WITH_COUNT: 'Avaliações e comentários ({0})',
	PPRS_AGGREGATED_COUNTRIES:
		'Visitantes de <strong>mais de {1} países, incluindo {0}</strong>, amaram esta experiência',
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
	REVIEW_COUNT: '{0} avaliações',
	COLLECTIONS_IN: 'Coleções em {0}',
	EXPERIENCES_IN: '{0} Experiências em {1}',
	TOP_COLLECTIONS_IN: 'Melhores coleções em {0}',
	TOP_COLLECTIONS: 'Melhores Coleções',
	FILTER: 'Filtrar',
	SORT_BY: 'Ordenar por',
	MOST_RELEVANT: 'Mais relevante',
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
	VIEW_ALL_IMAGES: 'Ver todas imagens',
	COOKIE_CONSENT: {
		BASIC_DESCRIPTION:
			'Utilizamos cookies e tecnologias semelhantes para muitas finalidades, inclusive para melhorar sua experiência em nosso site e para anúncios.',
		MANAGE_PREFERENCES: 'Configurações',
		PREFERNCES_SAVED: 'Suas preferências foram salvas',
		ACCEPT: 'Ok',
		ALLOW_ALL: 'Permitir tudo',
		DENY_ALL: 'Rejeitar tudo',
		COOKIES: 'Cookies:',
		HEADING: 'Valorizamos sempre a sua privacidade',
		DESCRIPTION: `*   Os cookies são pequenos ficheiros colocados no seu computador, dispositivo móvel ou qualquer outro dispositivo pelo Website/Plataforma, que contêm os detalhes do seu histórico de navegação entre as suas muitas utilizações.
*   Utilizamos diferentes tipos de cookies para controlar a sua utilização da nossa Plataforma e armazenar determinadas informações que nos ajudam a fornecer-lhe serviços mais personalizados. Certos cookies podem ser colocados no seu Dispositivo devido à sua utilização de quaisquer serviços disponíveis na nossa Plataforma.
*   Em termos gerais, utilizamos dois conjuntos diferentes de tecnologias neste âmbito:
    *   **Cookies ou Cookies de Navegador.** É um pequeno ficheiro que é automaticamente colocado no Seu Dispositivo quando acede à Nossa Plataforma. Pode dar instruções ao seu navegador para recusar todos os Cookies. No caso de não aceitar os nossos Cookies, poderá não conseguir utilizar algumas partes da nossa Plataforma.
    *   **Web Beacons.** Também designados por "clear gifs", "pixel tags" e "single-pixel gifs" que são anexados em várias secções da nossa Plataforma e dos nossos e-mails e que nos permitem monitorizar e compreender a atividade dos Utilizadores.
*   Estes cookies armazenados no seu dispositivo podem ser cookies "persistentes" ou de "sessão". Os Cookies persistentes são os que permanecem no seu Dispositivo mesmo quando está offline, enquanto que os Cookies de sessão são automaticamente eliminados assim que fecha o seu browser.
*   Utilizamos cookies de sessão e persistentes para os fins abaixo indicados:
    *   Cookies necessários / essenciais
        *   _Tipo:_ Cookies de sessão
        *   _Objetivo:_ Estes cookies são essenciais para que o Utilizador aceda a diferentes secções da Plataforma e, se não forem permitidos, poderá não conseguir aceder aos serviços disponíveis na Plataforma. Estes cookies ajudam-nos ainda a autenticar os Utilizadores e a prevenir qualquer tipo de atividade fraudulenta na Plataforma.
    *   Política de Cookies / Aviso Aceitação de Cookies
        *   _Tipo:_ Cookies persistentes
        *   _Objetivo:_ Estes cookies identificam se os utilizadores aceitaram a utilização de cookies.
    *   Cookies de funcionalidade
        *   _Tipo:_ Cookies persistentes
        *   _Objetivo:_ Estes Cookies permitem-nos recordar as escolhas que faz quando utiliza a Plataforma, tais como recordar os seus detalhes de início de sessão ou preferência de idioma. O objetivo principal destes Cookies é proporcionar ao Utilizador uma experiência mais personalizada sempre que utiliza a Plataforma.

_Todos os termos em maiúsculas utilizados acima estão definidos na Política de Privacidade. Para uma compreensão pormenorizada, consulte_ [_a Política de Privacidade_](https://www.headout.com/privacy-policy/)`,
	},

	// productBottomTrustInfo.jsx PBTI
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
		FOOTNOTE: 'Preços exibidos em {0}',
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

	// FromPrice.jsx
	SAVE_PERCENT: 'Economize {0}%',
	SAVE_UPTO_PERCENT: 'Economize até {0}%',

	// bottomBar.jsx
	NEXT: 'Continuar',
	PREVIOUS: 'Anterior',

	ITINERARY: {
		TAB: 'Itinerário',
		HEADING: 'Itinerário da experiência',
		VIEW_ITINERARY: 'Ver itinerário',
		VIEW_DETAILS: 'Ver detalhes',
		PASSES_BY_SECTION_HEADING: 'Passa por',
		SUB_SECTION_HEADING: {
			HIGHLIGHTS: 'Destaques',
			NEARBY_THINGS_TO_DO: 'O que fazer nas proximidades',
			THINGS_TO_DO: 'O que fazer',
		},
		STOP_CARD: {
			TITLE: {
				START: 'PONTO DE PARTIDA',
				END: 'PONTO FINAL',
				STARTING_POINT: 'PONTO DE PARTIDA',
				STOP: 'PARADA',
				ENDING_POINT: 'PONTO FINAL',
				PASSING_BY: 'PASSA POR',
			},
			MULTI_POINTS_AVAILABLE: {
				START: '{0} pontos de partida disponíveis',
				END: '{0} pontos finais disponíveis',
			},
		},
		GET_DIRECTION: 'Como chegar',
		DESCRIPTORS: {
			DURATION: {
				FULL: '{0} horas e {1} minutos',
				WITHOUT_HOURS: '{0} minutos',
				WITHOUT_MINS: '{0} horas',
			},
			ATTRACTIONS_COUNT: '{0} atrações',
			ACTIVITIES_COUNT: '{0} atividades',
			TOTAL_DURATION: 'Duração total',
			FREQUENCY: 'Frequência',
			FIRST_DEPARTURE: 'Primeira partida',
			LAST_DEPARTURE: 'Última partida',
			FIRST_DEPARTURE_TIME: 'Hora da primeira partida',
			LAST_DEPARTURE_TIME: 'Hora da última partida',
			MODE_OF_TRANSPORT: 'Meio de transporte',
			FOOD_AND_DRINKS: 'Alimentos e bebidas',
		},
		WALK_DURATION: '{0} a pé',
		MORE: 'mais {0}',
		TIMELINE_VIEW: 'Cronograma',
		MAP_VIEW: 'Mapa',
		MAP_OVERLAY: 'Use CTRL/⌘ + cursor para mover o mapa',
		VIEW_EXPERIENCE_MAPPED_OUT: 'Confira sua experiência mapeada.',
		OPEN_MAP_VIEW: 'Abrir o mapa',
		START_POINT_SAME_AS_END_POINT: 'O ponto final será o ponto de partida',
		ROUTES: 'Rotas',
	},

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
		GENERAL: { singular: 'Participante', plural: 'Participantes' },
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
		CASHBACK_UNDERLINED: {
			GUEST: '<u>Faça login</u> e receba {0} de cashback!',
			LOGGED_IN: 'Você vai receber <u>{0} de cashback!</u>',
		},
		CASHBACK_BLOCK_HEADING: 'Recibirás {0} en créditos Headout',
		CASHBACK_BLOCK_SUBHEADING:
			'Use o seu cashback para reservar experiências em mais de 80 cidades ao redor do mundo.',
		COUPON_DISCOUNT: 'Cupom de Desconto',
		DISCOUNT: 'Desconto',
		WALLET: 'Créditos na Carteira',
		FEES: 'Taxas',
		FEES_FOR: 'Preços por {0}',
		HEADOUT_PRO_DISCOUNT: 'Desconto Headout Pro',
	},
	CP_FEES_DESC: 'Some Dummy Text Here',
	CP_SELECT_NUMBER_OF_TIX: 'Selecione a quantidade de ingressos',
	SELECT_SCREEN_PROMOCODE_NOTE:
		'Você pode usar o código promocional na página de pagamento.',
	MIN_PAX_MESSAGE: 'Selecione uma quantidade mínima de {0} ingressos.',
	CP_ANY_AGE: 'Qualquer idade',
	CP_PAX_RATIO_VALIDATION_TEXT:
		'Você precisa de no mínimo {0} participantes para esta experiência.',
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
	COPY: 'COPIAR',
	COPIED: 'COPIADO',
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
	CPUD_ENTER_DETAILS: 'Dados do visitante',
	LEAD_GUEST_DETAILS: 'Dados do visitante principal',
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
	CPUD_ERROR_EMAIL_INVALID_CHARACTERS:
		'O endereço de e-mail contém caracteres inválidos',
	CPUD_DROPDOWN_HELP: 'Procure ou selecione sua opção',
	CPUD_NAME_HELPER_TEXT: 'Igual ao do documento',
	USER_FIELDS_NAME_DESCRIPTION: 'Como no documento de identidade',
	USER_FIELDS_UNQIUE_NAME: 'Os nomes dos visitantes não podem ser idênticos.',
	PMPCMN_ADD_PMPCMN_FULL_NAME: 'Insira o nome e sobrenome completo',
	CPUD_ERROR_WEIGHT: 'Insira um peso válido',
	CPUD_ERROR_MAX_PAX: 'Máximo de {0} pessoas permitidas nesta experiência',
	CARD_HOLDER_NAME_ERROR: 'Insira o nome como consta no cartão',
	CPUD_ENTER_VALID_CARD: 'Adicione um cartão válido',
	CPUD_MIN_CVV_ERROR: 'Pelo menos 3 caracteres devem ser inseridos',
	CPUD_EXPIRED_CARD_ERROR:
		'Este cartão está expirado, por favor, tente outro',

	PHONE_INPUT_FIELD: {
		displayname: 'Número de telefone',
		prompt: 'Insira o código do país',
		COUNTRY_CODE_PLACEHOLDER: 'Digite o nome ou o código do país',
		SEARCH_COUNTRY_CODE: `Buscar código do país`,
	},
	CPCF_FIRST_NAME: { displayname: 'Nome', prompt: '' },
	CPCF_LAST_NAME: { displayname: 'Sobrenome', prompt: '' },

	CPUD_ERROR_VALUE: 'Insira um valor válido', // text input
	ERROR_IS_REQUIRED: 'Este campo é obrigatório',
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
	PMPCMN_CONFIRM_EMAIL: 'Confirmar endereço de e-mail',
	PMPCMN_VERIFY_EMAIL_ERROR: `Ops! E-mails inseridos não correspondem`,
	PMPCMN_PHONE_NO_ERROR: 'Insira um número de celular válido',
	PMPCMN_NUMBER_ERROR: 'Insira um número válido',
	PMPCMN_FULL_NAME: 'Nome completo',
	PMPCMN_CARD_SECURE_TEXT:
		'Os detalhes do seu cartão estão protegidos com criptografia SSL de 2048 bits.',
	CPUD_CONFIRM_EMAIL_HELPER_TEXT: 'Só para garantir que está correto',
	CPUD_EMAIL_HELPER_TEXT: 'Enviaremos seus ingressos aqui',
	PHONE_HELPER_TEXT: {
		DEFAULT: 'Podemos entrar em contato para atualizações por aqui',
		WHATSAPP: 'Podemos enviar atualizações por SMS/WhatsApp',
	},
	CPUD_ERROR: 'Erro : ',
	CPUD_ERROR_PHONE: 'Insira um número de telefone válido',
	CP_CONFIRM_NAVIGATION:
		'Sua reserva está em andamento e pode ser afetada se você sair da página.',

	PMPCMN_PAYMENT_DETAILS: 'Adicione detalhes do pagamento',
	PMPCMN_LIKELY_TO_SELL_OUT: 'Deve esgotar em breve',
	TERMS_AND_CONDITION: 'Ao continuar, você concorda com os {0} e com a {1}.',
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
	CONFIRMATION_PAGE_TITLE: 'Headout: Página de confirmação',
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
		'Já servimos mais de 32 milhões de viajantes e estamos aqui para ajudar',
	GWHS_TITLE_MOBILE: 'Por que confiar na Headout?',
	GWHS_ITEMS_DESKTOP: [
		{
			title: 'Mais de 32 milhões',
			description:
				'de clientes satisfeitos com mais de 20 mil experiências',
		},
		{
			title: '',
			description:
				'Mais de 5 mil comentários verificados e 90% consideram nosso serviço excelente',
		},
		{
			title: 'Na mídia',
			description: 'Destaque e recomendação nos melhores veículos',
		},
		{
			title: 'Atendimento ao cliente 24 h',
			description:
				'Tem alguma dúvida? Chat ao vivo com nosso atendimento em qualquer lugar a qualquer hora',
		},
	],
	GWHS_ITEMS_MOBILE: [
		{
			title: 'Mais de 31 milhões',
			description:
				'de clientes satisfeitos com mais de 20 mil experiências',
		},
		{
			title: '',
			description:
				'Mais de 28 mil comentários verificados e 90% consideram nosso serviço excelente',
		},
		{
			title: 'Na mídia',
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
				MESSAGE:
					'Seus créditos são válidos por 1 ano a partir da data de emissão.',
			},
			EXPLORE: 'Explore as cidades mais populares',
			BROWSE: 'Navegue pelas Seleções da Headout',
		},
		NO_RESERVATIONS: 'Você ainda não fez nenhuma reserva',
		EXPLORE_NEW: 'Explore novas atividades',
		CITY: 'Cidade',
	},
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
		displayname: 'Endereço de e-mail',
		prompt: 'Os detalhes do pedido serão enviados por aqui',
		confirmationPrompt: 'Por favor, confirme seu e-mail',
		confirmationLabel: 'Confirmar e-mail',
		confirmationError: 'NÃO CONFERE',
	},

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
	FT_PRIVACY_POLICY: 'Política de privacidade',
	FT_TERMS_USE: 'Termos de uso',
	FT_HUB: 'Hub dos parceiros provedores',
	FT_JOIN_HEADOUT: 'Seja parceiro da Headout',
	FT_MADE_WITH_LOVE_IN_HEADOUT: 'Feito com ❤️\u00A0para todo o 🌎',
	FT_BLOG: 'Blog de Viagens',
	FT_SP_SUPPORT: 'Suporte aos parceiros',
	FT_STUDENT_GRADUATE_DISCOUNT: 'Student Beans',
	/* Section-1 */
	FT_HELP_CENTER: 'Central de suporte',
	FT_CHAT: 'Fale conosco',
	FT_CALL: 'Ligue para +13478970100',
	FT_SUPPORT_MAIL: 'support@headout.com',
	/* Section-3 */
	FT_ABOUT_US: 'Sobre nós',
	FT_OUR_STORY: 'Nossa história',
	FT_CAREERS: 'Carreiras',
	FT_PRESS_MEDIA: 'Imprensa e mídia',
	FT_NEWSROOM: 'Notícias',
	FT_COMPANY_BLOG: 'Nosso blog',
	FT_TRAVEL_BLOG: 'Blog de viagem',
	/* Section-4 */
	FT_HUB_SUPPLY: 'Hub | Parceiro de vendas',
	FT_EXP_PARTNERS: 'Nossos parceiros',
	FT_EXP_PROVIDERS: 'Provedores de experiências',
	CREATOR_PARTNERSHIPS: 'Parcerias com influenciadores',
	CREATORS_AND_INFLUENCERS: 'Criadores de conteúdo e influenciadores',
	FT_AFFILIATES_PORTAL: 'Portal dos afiliados',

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
	CART_DISCOUNT: '10% de desconto no carrinho',
	CMN_HEADOUT_WALLET: 'Carteira Headout',
	CMN_FB_SIGN_IN: 'Faça login para reservar mais rápido',
	CMN_LIVE_CHAT: 'Tem uma dúvida? Chat ao vivo com nosso atendimento 24h',
	CMN_NEED_HELP: 'PRECISA DE AJUDA?',
	CMN_NEWLY_ARRIVED: 'Adicionados recentemente',
	CMN_HEADOUT_CREDITS: 'Créditos Headout',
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
	CMN_DOWNLOAD_HEADOUT: 'Baixe o aplicativo da Headout',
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

	COLLECTIONS_SITEMAP_META_TITLE_BASE:
		'As melhores coisas para fazer na Headout',
	COLLECTIONS_SITEMAP_META_TITLE_FILTER_PAGE:
		'As melhores coisas para fazer na Headout | {0} | pág. {1}',
	COLLECTIONS_SITEMAP_META_DESCRIPTION:
		'Descubra e reserve as melhores coisas para fazer em todo o mundo na Headout: de atrações populares e experiências fora do comum às últimas novidades e espetáculos.',
	CITIES_SITEMAP_META_TITLE_WORLD_BASE:
		'As melhores cidades do mundo - Headout',
	CITIES_SITEMAP_META_TITLE_FILTER_PAGE:
		'As principais cidades na {0} – Headout – pág. {1}',
	CITIES_SITEMAP_META_DESCRIPTION:
		'Confira nossa lista de cidades incríveis para visitar. De pontos turísticos icônicos a experiências inesquecíveis, esses destinos são perfeitos para a sua próxima aventura.',

	TICKETS: 'Ingressos',
	TOURS: 'Tours',
	CATEGORIES: 'Categorias',
	DEALS: 'Ofertas',
	REVIEWS: { singular: 'Comentário', plural: 'Comentários' },
	SIGHTSEEING: 'Passeios turísticos',
	BEST_PRICE: 'Melhor preço',
	CPGNP_GROUP_SIZE: 'Tamanho do grupo',
	INVENTORY_UNAVAILABLE: {
		HEADING: 'Opa! Parece que temos um problema',
		MESSAGE: `Que pena! Todas as experiências estão esgotadas ou indisponíveis nesta data. Mas há muitas outras datas para escolher, confira!`,
		CTA: 'Ver datas disponíveis',
	},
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

	LANGUAGE: 'Idiomas',
	CURRENCY: 'Moeda',
	POPULAR_CURRENCIES: 'Moedas populares',
	MORE_CURRENCIES: 'Outras moedas',
	SELECT_LANGUAGE: 'Selecionar idioma',
	SELECT_CURRENCY: 'Selecionar moeda',

	// Search Bar
	SEARCH_BAR: {
		CTA: 'Vamos lá',
		PLACEHOLDER: 'Buscar experiências',
		SELECT: 'Selecionar cidade',
	},
	WHERE_HEADING: 'Para onde você vai?',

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
	//variantCardList.jsx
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
				'Não desejo receber ofertas e recomendações por e-mail e atualizações pelo WhatsApp',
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
		NON_CONTINUOUS_SELECTED:
			'Selecione assentos adjacentes para prosseguir com a reserva.',
		INVALID_QUANTITY_SELECTED:
			'Os assentos escolhidos não estão disponíveis no momento. Por favor, selecione outros assentos.',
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
			TOOLTIP_MESSAGE:
				'As taxas incluem taxas de processamento de pagamento e custos relacionados a suprimentos.',
			INCL: 'inclui {0} de taxas de serviço',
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
		CANCELLATION_BEFORE_X_DAYS:
			'Cancelamento gratuito até {0} dias antes do início da experiência',
		CANCELLATION_ANYTIME:
			'Cancelamento gratuito a qualquer momento antes do início da sua experiência',
	},
	LOGIN_MODAL: {
		TITLE: 'Bem-vindo(a) à Headout',
		SUBTITLE:
			'Acesse sua conta ou cadastre-se para acessar ofertas exclusivas para membros, recomendações personalizadas e muito mais',
		CONTINUE_BROWSING: 'Continue navegando',
	},
	EMAIL_LOGIN: {
		PLACEHOLDER: 'Endereço de e-mail',
		INPUT_ERROR: 'Insira um endereço de e-mail válido',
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
	FAQ: 'Perguntas frequentes',
	WALLET_PAGE_BUY_CREDITS: {
		HEADING: 'Receba 25% de bônus em seus créditos!',
		SUB_TEXT:
			'Você também pode comprar créditos Headout e receber até 25% de bônus.',
		CTA_TEXT: 'Comprar agora',
		BASE_CURRENCY: 'Valor',
		VALIDITY:
			'Seus créditos são válidos por 1 ano a partir da data de emissão.',
	},
	NON_EXPERIENCE: {
		CONFIRMATION_PAGE: {
			HEADING: 'Pagamento confirmado',
			SUB_HEADING: 'Sua reserva realizada',
		},
	},
	TOTAL_PAID: 'Total pago',
	CBB_BOOK_NOW: 'Reserve agora',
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
		PINNED_CARD_READ_MORE: 'Saiba mais sobre a experiência',
	},
	TOP_ATTRACTION: {
		GLOBAL: 'Melhores coisas para fazer no mundo',
		CITY: 'Melhores coisas para fazer em {0}',
		NO_CITY: 'Melhores coisas para fazer',
	},
	PLACES_TO_VISIT: {
		NAME: 'Lugares para visitar',
		TITLE: 'Lugares para visitar em {0}',
		SLUG: 'lugares-para-visitar',
	},
	THINGS_TO_DO: {
		CITY: 'Buscar por categoria',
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
	COLLAPSE_ALL: 'Ocultar tudo',
	BREADCRUMB_HOME: 'Início',
	WORLDWIDE: 'pelo mundo',
	NEARBY_DESTINATION: 'Destinos próximos',
	IN: 'em',
	PAYMENT_METHOD: {
		CARD: 'Cartão de crédito ou débito',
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
	WISHLIST_BTN_SAVED: 'de desconto',
	WISHLIST_BTN_SAVE: 'Salvar',

	// Loading spinner
	LOADING: 'Carregando...',
	// Welcome toast
	WELCOME_TOAST: 'Bem-vindo(a) {0}',
	//collection page/footer
	PLUS_MORE: '+{0} mais',
	MORE: 'mais',

	ALL_DATES: 'Todas as datas',
	TODAY: 'Hoje',
	TOMORROW: 'Amanhã',

	AVAILABLE_ONLY_ON_DATE: 'A experiência está disponível apenas nesta data.',
	AVAILABLE_ONLY_ON_TIME:
		'A experiência está disponível apenas neste horário.',
	AVAILABLE_ONLY_IN_LANGUAGE: 'Este tour guiado está disponível apenas em',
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
	SELECT_PREFERRED_LANGUAGE: 'Escolha o idioma',

	CHOOSE_LANGUAGE: 'Escolher idioma',
	CHOOSE_OPTION: 'Choose option',
	SINGLE_TIME: 'Horário',
	SELECT_TIME: 'Selecione o horário de início',
	GROUP_PRICE_DISPLAYED: 'O preço apresentado é o total para o grupo',
	GROUP_OF: 'Grupo de {0}',
	ENTER_DETAILS: 'Insira os detalhes',
	PRIMARY_GUEST: 'Visitante principal',
	LEAD_GUEST: 'Participante principal',
	GUEST_NUMBER: 'Visitante {0}',
	NUMBER_OF_HOURS: '{0} horas',
	SHOW_ALL: 'Show all',
	SELECTED: 'Selecionada',
	NEXT_AVAILABLE: 'Próxima disponibilidade em',
	PREV_AVAILABLE: 'Próxima data disponível:',
	SHOW_TIMINGS: 'HORÁRIOS DO SHOW',
	PART_ONE: 'Parte 1',
	PART_TWO: 'Parte 2',
	DURATION: 'Duração',
	TWO_PART_SHOW: {
		SELECTED_SEATS_DESCRIPTION:
			'Os assentos selecionados são para ambas as partes do show.',
		PLAY_INFO: 'Este espetáculo é apresentado em duas partes.',
	},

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
		VIDEO_HEADING: 'Descubra as melhores coisas para fazer em {0}',
		SUB_HEADING:
			'Encontre o que de melhor {0} tem para oferecer em uma seleção feita por especialistas. Ofertas de última hora, ingressos imediatos, cashback e muito mais.',
	},

	COMBO_OF: 'Combo de {0} experiências',
	PLAN_YOUR_COMBO: 'Planeje seu combo',
	WHO_ALL: 'Quantos participantes?',
	WHAT_TIME: 'Qual é o horário de preferência?',
	COMBO_SUMMARY: 'Your Combo Summary',
	PAYMENT_VERIFICATION_FAILED: 'Falha na verificação do pagamento.',
	SELECT_DATE_TO_PROCEED: 'Selecione uma data para continuar',
	SELECT_DATE: 'Selecionar uma data',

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
	RETRY: 'Tentar novamente',
	FAILED_PAYMENT_RETRY:
		'Tente novamente ou escolha uma outra forma de pagamento para concluir a reserva',
	PAYMENT_FAILED_RETRY:
		'O pagamento falhou, por favor tente novamente ou utilize outro método.',
	THREE_DS_FAILURE:
		'Tente novamente ou escolha uma outra forma de pagamento para concluir a reserva',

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
	// ****************** Voucher Page ************************
	VOUCHER: {
		DUMMY_CALLOUT_COPY:
			'Este ingresso foi gerado apenas para testes internos e não é válido para uso.',
		BOOKING_ID: 'Número da reserva',
		DOWNLOAD_AND_SHOW: 'Baixe e apresente o ingresso',
		YOUR_TICKET: 'Seu(s) ingresso(s)',
		CONFIRMATION_NUMBER: 'Show Confirmation Number',
		SCAN_TICKETS: 'Código para leitura',
		DOWNLOAD_TICKETS: 'Baixar ingressos',
		ACCESS_TRACKING_LINK: 'Acessar o link de rastreamento',
		TRACKING_LINK: 'Link de Rastreamento',
		CLAIM_TICKETS: 'Obter ingressos',
		ACCESS_DRIVER_AND_RIDE_DETAILS:
			'Acesse os detalhes do motorista e as informações do ponto de encontro aqui.',
		DOWNLOAD_AND_SHOW_PARAGRAPH:
			'Baixe estes ingressos e apresente-os no local.',
		ESCORTED_ENTRY_CALLOUT: {
			TITLE: 'Atenção!',
			PARAGRAPH:
				'Quando chegar, dirija-se ao ponto de encontro, não ao local da experiência. Nosso representante te acompanhará a partir de lá! Abaixo estão os dados do ponto de encontro.',
		},
		EXCHANGE_TICKET_NOTE:
			'Troque este voucher no local do evento para obter bilhetes físicos.',
		BOOKING_DETAILS: 'Dados da reserva',
		IMPORTANT_INSTRUCTIONS: 'Instruções importantes',
		CANCELLATION_POLICY: 'Política de cancelamento',
		NEED_HELP: 'Precisa de ajuda?',
		VISIT_HELP_PAGE: 'Visite a nossa página de ajuda.',
		URGENT_CALLS: 'Contato 24 horas para questões urgentes',
		SCAN_CODES: 'Faça a leitura do código',
		GRID: {
			PURCHASED_BY: 'Nome',
			GUEST: 'N° de visitantes',
			SEATS: 'Assentos',
			EXPERIENCE_DATE: 'Data da experiência',
			DURATION: 'Duração',
			START_TIME: 'Horário de início',
			TIME: 'Horário',
			CLOSING_TIME: 'Horário de fechamento',
			OPENING_TIME: 'Horário de abertura',
			END_TIME: 'Horário de encerramento',
			VALID_UNTIL: 'Válido até',
			LOCATION_REACH_HERE: 'Ponto de encontro',
			PICKUP_LOCATION: 'Local de retirada',
			DIRECTIONS: 'Como chegar',
			LOCAL_PARTNER_DETAILS: 'Dados do representante local',
			PARTNER_REF_NUMBER: 'Código do representante',
		},
		COMMON_HELP_NOTE:
			'Note que: se você tiver qualquer dúvida sobre esta atividade ou perguntas relacionadas a sua reserva, por favor, visite nossa',
		COMMON_HELP_CENTER: 'central de atendimento.',
		PENDING: {
			EVENT_DETAILS: 'Detalhes da reserva',
			STATUS_PENDING: 'Status: pendente',
			RESERVATION_UNDER_PROGRESS:
				'A reserva está sendo processada. Seus ingressos serão enviados por e-mail em instantes.',
			KINDLY_REFRESH:
				'Por favor, atualize esta página para ver seus ingressos.',
		},
		PSEUDO_OPEN_DATED: {
			HEADING: 'Agende um horário para sua visita',
			RESERVE_MESSAGE: {
				FIRST_HALF: 'para reservar seu horário preferido pelo menos',
				HOURS_BEFORE: 'horas antes de',
				SECOND_HALF: 'você planeja visitar.',
			},
			CHECK_SLOT_MESSAGE: 'para verificar os horários disponíveis.',
			CLICK_HERE: 'Clique aqui',
		},
		CANCEL_RESERVATION_PENDING: 'Sua reserva está cancelada',
		TICKET_PAX_COUNT: 'Ingresso {0} de {1}',
		PURCHASE_DATE: 'Data de compra',
		DISCLAIMER_HEADING: 'Aviso legal',
		PRICE: 'Preço',
		DISCLAIMER_PARAGRAPH: `Este ingresso permite a entrada de uma pessoa no(s) parque(s) ou no evento indicado acima. Ele é válido somente para a(s) data(s) indicada(s).
		Um ingresso sem data não garante o acesso ao(s) parque(s) no caso dele(s) estar(em) lotado(s) naquele dia.
		A pessoa se responsabiliza pelo cumprimento das Regras de Procedimento de cada zona afixadas na entrada.
		É proibido revender o ingresso, a menos que autorizado.
		Além disso, salvo acordo em contrário, os ingressos não devem ser oferecidos ou usados para fins publicitários ou promocionais, como por exemplo, uso em loteria.
		Um ingresso que não tenha um número de série da Disneyland® Paris será inválido.
		EURO DISNEY ASSOCIÉS S.A.S. - SIREN 397471822 - RCS MEAUX - €2.875.978.999,40 - Licenças L-D-2019-335, L-R-2022-678, 681, 684, 686, 689, 695,696, 700, 702, 707, 712, 725, 730, 731 e 4484, L-D-2022-3405, 3420, 3421, 3422 e 3454.`,
	},
	BROWSE_BY_THEMES: {
		CATEGORY_SUB_IN_CITY: '{0} em {1}',
		VIEW_ALL_CATEGORY: 'Ver todas as experiências',
		VIEW_ALL_CATEGORY_SUB_IN_CITY: 'Ver {0} em {1}',
	},
	// ****************** Vox Audio Guide Help Page ************************
	HOW_TO_ACCESS_AUDIO_GUIDE: `Como acessar o audioguia?`,
	FOLLOW_INSTRUCTIONS: 'Siga essas instruções para ter acesso aos audioguias',
	STEP: `Etapa`,
	NUMERIC_ONE: '1',
	INSTALL_OUR_APP: 'Instale nosso aplicativo',
	INSTALL_OUR_APP_DESC:
		'Baixe e instale o aplicativo da Headout no seu smartphone.',
	NUMERIC_TWO: '2',
	GO_TO_ACCOUNT_PAGE: 'Vá até a sua conta',
	GO_TO_ACCOUNT_PAGE_DESC:
		'Clique no ícone "Conta" na barra de navegação do aplicativo.',
	NUMERIC_THREE: '3',
	LOGIN_TO_ACCOUNT: 'Acesse a sua conta',
	LOGIN_TO_ACCOUNT_DESC:
		'Use o endereço de e-mail associado à sua reserva para fazer o login.',
	NUMERIC_FOUR: '4',
	GO_TO_AUDIO_GUIDE: 'Vá até a página de audioguias',
	GO_TO_AUDIO_GUIDE_DESC: `Na tela da sua conta, procure e selecione "Audioguias" no menu.`,
	NUMERIC_FIVE: '5',
	START_THE_GUIDE: 'Reproduza o audioguia',
	START_THE_GUIDE_DESC:
		'Encontre a experiência desejada e clique em "Reproduzir audioguia',
	HAPPY_HEADOUTING: `Tenha uma ótima visita com a Headout!💜`,
	WE_HOPE_YOU_ENJOY_EXPERIENCE: `Esperamos que você aproveite a experiência. Não vemos a hora de te ter aqui de novo!`,
	BOOK_NOW_GO_LATER_BANNER: {
		HEADER: 'Nós adoramos flexibilidade',
		DESCRIPTION: {
			WITHOUT_VALIDITY:
				'Sinta-se livre para reservar sem precisar escolher uma data',
			WITH_VALIDITY:
				'Sinta-se livre para visitar a qualquer momento nesta data ou antes',
			TRAVEL_BEFORE: 'Riscattabile entro:',
		},
	},
	B1G1: 'Buy 1 Get 1 Free',

	LESS_IS_MORE_TITLE: 'Somente as melhores experiências',
	LESS_IS_MORE_TEXT:
		'Na Headout, você só encontra o melhor. Nós trabalhamos duro para que você possa relaxar.',
	GREED_IS_GOOD_TITLE: 'Toda a conveniência para você',
	GREED_IS_GOOD_TEXT:
		'Experiências de qualidade com o menor preço, disponibilidade de última hora e assistência 24/7.',
	WE_DONT_JUDGE_TITLE: 'A maior variedade',
	WE_DONT_JUDGE_TEXT:
		'Seja uma excursão ou um espetáculo, um jogo ou um museu, temos de tudo!',
	NO_PAIN_ONLY_GAIN_TITLE: 'Você sai ganhando',
	NO_PAIN_ONLY_GAIN_TEXT:
		'Não amou? Devolvemos o seu dinheiro. Simples assim.',
	HOME_PAGE_BANNER_HEADING:
		'As melhores experiências do mundo selecionadas especialmente para você',
	SEARCH_RESULTS: 'Resultados da busca',
	SEE_MORE_RESULTS_FOR: 'Ver mais resultados para',
	SPECIAL_OFFER: 'Oferta especial',
	REVIEW_LOC: {
		VIEW_ORIGINAL: 'Ver a avaliação original em {0}',
		VIEW_ORIGINAL_NO_LANG:
			'Esta avaliação foi traduzida. Ver a avaliação original.',
		TRANSLATE: 'Traduzir a avaliação para {0}',
		LANGUAGES: {
			EN: 'inglês',
			ES: 'espanhol',
			FR: 'francês',
			IT: 'italiano',
			DE: 'alemão',
			PT: 'português',
			NL: 'holandês',
		},
	},
	CONTINUE: 'Continuar',
	PICK_ANOTHER_DATE: 'Escolher outra data',
	LIVE_PRICE: {
		PRICE_DECREASE: {
			TITLE: 'Parabéns, você acaba de economizar {0}! 🎉',
			SUB_TEXT:
				'O preço desta experiência baixou. Aproveite o desconto e obrigada por sua reserva.',
		},
		PRICE_INCREASE: {
			TITLE: 'Importante! O preço da experiência foi atualizado.',
			SUB_TEXT:
				'O preço da experiência aumentou {0}. Isso às vezes ocorre devido a mudanças de última hora no preço feitas pelo fornecedor local. No entanto, tenha certeza de que este é o preço mais baixo para o intervalo de tempo que você selecionou.',
		},
		DISCLAIMER: {
			TITLE: 'Preço dinâmico',
			DESCRIPTION:
				'Os preços desta experiência podem mudar na hora da reserva devido a alterações de última hora por parte do fornecedor local.',
		},
	},
	COMBO_UPSELL: {
		SCREEN_TITLE: 'Reserve junto e ganhe',
		SCREEN_TITLE_OFF_PERCENT: '{0}%',
		SCREEN_SUBTEXT:
			'Explorando {0}? Escolha entre as opções abaixo para criar mais memórias e aproveitar descontos incríveis.',
		PRODUCT_MORE_DETAILS: 'Ver detalhes',
		SELECT_A_DATE: 'Selecionar data',
		SELECT_A_TIME: 'Selecionar horário',
		SELECT_PAX: 'Selecionar número de pessoas',
		OFF_WITH_PERCENT: 'Garanta {0}% de desconto',
		RATINGS_TEXT: '{0} avaliações',
		UPGRADE: 'Fazer um upgrade',
		CTA: {
			PROCEED_TO_CHECKOUT: 'Seguir para o checkout',
			SKIP: 'Prosseguir sem upgrade',
			SELECT_PRODUCT: 'Selecione um produto',
			OKAY: 'Confirmar',
			CONFIRM_TIME: 'Confirmar horário',
			CONFIRM_PAX: 'Confirmar participantes',
		},
		FARE_BREAKUP: 'Detalhes da tarifa',
		MORE_DETAILS: 'Mais detalhes',
		PROCEED_TO_CHECKOUT: 'Confirmar e pagar',
		FAILED_TO_LOAD: 'Falha no carregamento da página',
		TRY_AGAIN: 'Tente novamente ou entre em contato com o nosso suporte.',
		UH_OH: 'Opa!',
		INTERNET_DISCONNECTED: 'Parece que você não está conectado à internet.',
		TRY_AGAIN_CTA: 'Tente novamente',
		CONFIRM_SELECTION: 'Confirme a seleção',
		TOTAL: 'Total',
		ERROR_MSGS: {
			ALL_MISSING:
				'Por favor, selecione a data, horário e o número de visitantes antes de continuar',
			DATE_AND_PAX_MISSING:
				'Por favor, selecione a data e o número de visitantes antes de continuar',
			TIME_AND_PAX_MISSING:
				'Por favor, selecione o horário e o número de visitantes antes de continuar',
			PAX_MISSING:
				'Por favor, selecione o número de visitantes antes de continuar',
		},
		SELECT_PRODUCT: 'Selecione a experiência',
		OKAY: 'Tudo certo',
		WHO_COMING: 'Selecione o número de visitantes',
		PRICE_BREAKUP: 'Detalhes do preço',
	},
	SEAT_SELECTION: 'Selecionar assentos',
	TRAVELER_MEDIA: 'Fotos para os nossos clientes',
	LTT: {
		SELECT_TIME: 'Selecionar um horário',
		AVAILABLE_TIME: 'Horário disponível',
		EXPERIENCE_AVAILABLE_ONLY_AT:
			'Esta experiência somente está disponível no seguinte horário',
		TWO_PART_SHOW: 'Espetáculo em duas partes',
		INTERVAL: 'Intervalo',
		EDIT: 'Alterar',
		CLEAR_ALL: 'Cancelar',
		SELECTION_CLEARED: 'Seleção cancelada',
		UNDO: 'Desfazer',
		TOTAL: 'Total a pagar',
		VIEW_SELECTED_SEATS: 'Ver assentos selecionados',
		BACK_TO_SEATMAP: 'Voltar para o mapa de assentos',
		SEATS_SELECTED: {
			SINGLE: '{0} assento selecionado',
			PLURAL: '{0} assentos selecionados',
		},
		SESSION_EXPIRED: {
			HEADING: 'Ops! A sessão expirou.',
			SUBTEXT:
				'Parece que você precisa de mais tempo para confirmar sua escolha. Por favor, selecione os assentos novamente para continuar com a reserva.',
			CTA: 'Selecionar assentos',
		},
	},
	REVIEW_SECTION: {
		HEADING: 'Milhões de pessoas adoram viajar com a gente',
	},
	PERSONA_AFFINITY: {
		SECTION_HEADING: '{0}: do seu jeito',
	},
	USE_COUPON_CODE: 'USE O CÓDIGO DO CUPOM',
	MINIMUM_10_OFF:
		'Mínimo de 10% de desconto quando você reserva pelo app da Headout',
	SCAN_ME: 'Escaneie',
	BOOK_IN_APP: 'Reservar no app',
	APP_PAGE: {
		CITY_LINE: 'Os ingressos para a sua experiência em {0} te esperam',
		DOWNLOAD_APP_TO_ACCESS_TICKETS:
			'Baixe o app e acesse seus ingressos agora!',
		ACCESS_TICKET_OFFLINE: 'Acesse seu ingresso offline',
		SCAN_TO_DOWNLOAD: 'Digitalizar para baixar',
		GET_REAL_TIME_INFO: 'Veja atualizações em tempo real',
		GET_APP_ONLY_DEALS: 'Tenha descontos exclusivos pelo app',
		AVAILABLE_ON: 'Disponível em',
	},
	// select page revamp
	SELECT_PAGE_REVAMP: {
		SELECT_DATE: 'Seleção',
		MORE_DETAILS: 'Mais detalhes',
		PHOTO_GALLERY: 'Galeria de fotos',
		GOT_IT: 'Entendido',
		HEADOUT_GALLERY: 'Galeria da Headout',
		GUEST_SNAPSHOTS: 'Fotos de visitantes',
	},
	LIVE_INVENTORY: {
		SLOT_UNAVAILABLE: 'Este horário não está mais disponível.',
		DIFFERENT_SLOT: 'Selecione um horário diferente.',
		CTA: 'Reservar outro horário',
	},
	GUIDED_TOUR_POPUP: {
		LEVEL_UP_ALT: 'Poupe {0} e leve um guia consigo',
		LEVEL_UP: 'Adicione uma visita guiada por mais {0}',
		DETAIL: 'Viva esta experiência única na vida. Nossos guias locais especializados ajudam a torná-la ainda mais inesquecível, imersiva e conveniente. Ótimas histórias, dicas, fácil acesso e muito mais.',
		CTA: {
			SKIP: 'Vou pular',
			PROCEED: 'Prosseguir',
			INCLUSIONS_CTA: 'Veja o que está incluso',
		},
		ERROR: {
			VARIANT_NOT_SELECTED: 'Selecione um idioma para continuar',
			TIME_NOT_SELECTED: 'Selecione uma hora de início para continuar',
			DATE_CHANGED_AUTOMATICALLY: 'A data foi actualizada para {0}',
		},
		HEAR_FROM_OUR_GUESTS: 'Opinião dos visitantes',
		GUIDED_TOUR_REVIEWS: [
			'A nossa guia Angela era óptima e conhecia muito bem o local',
			'O guia teve todo o gosto em responder a perguntas sobre a visita',
			'A organização e o nosso guia tornaram a experiência muito agradável',
			'A excursão foi bem organizada e com a duração certa',
			'Bom guia e boa organização! Recomendo!!!',
			'A excursão decorreu a um bom ritmo e não nos sentimos apressados',
			'',
			'',
			'',
			'',
			'',
			'',
			'',
			'',
		],
	},
	COOKIE_BANNER: {
		DESKTOP:
			'A Headout usa cookies para aprimorar sua navegação no site, com um byte por vez.',
		MOBILE: 'O trabalho dos cookies.',
		LEARN_MORE: 'Saiba mais',
	},
	SEARCHBAR_TEXTS: {
		SEARCH_FOR: 'Pesquisar',
		EXPERIENCES_AND_CITIES: 'experiências e cidades',
		BURJ_KHALIFA: 'Burj Khalifa',
		DUBAI: 'Dubai',
		VATICAN_MUSEUMS: 'Museus do Vaticano',
		ROME: 'Roma',
		EIFFEl_TOWER: 'Torre Eiffel',
		PARIS: 'Paris',
	},
	TOP_100: 'Top 100',
	ASIA: 'Ásia',
	AFRICA: 'África',
	EUROPE: 'Europa',
	NORTH_AMERICA: 'América do Norte',
	SOUTH_AMERICA: 'América do Sul',
	OCEANIA: 'Oceania',
	DISCOVER_ALL_CITIES_WORLDWIDE: 'Descubra todas as cidades do mundo ',
	DISCOVER_TOP_THINGS_WORLDWIDE:
		'Descubra as melhores coisas para fazer no mundo',
	BROADWAY_SELECT: {
		HEADERS: {
			DATE_SELECTION_HEADER: 'Quando você deseja ir?',
			TIME_SELECTION_HEADER: 'Que hora você prefere?',
			PAX_SELECTION_HEADER: 'Quantos ingressos?',
			SEAT_SELECTION_HEADER: 'Onde gostaria de se sentar?',
		},
		BUTTON_CONFIRM: 'Confirmar',
		BUTTON_PROCEED_TO_PAYMENT: 'Prosseguir para o pagamento',
		BUTTON_GET_SEATS: 'Escolher assentos',
		BUTTON_CANCEL: 'Cancelar',
		BEST_AVAILABLE: 'Melhores disponíveis',
		PROCEED_WITH_SELECTION:
			'Você gostaria de prosseguir com a sua escolha?',
		SLOT_UNAVAILABLE: 'Indisponível',
		BEST_SEAT_DISCLAIMER:
			'Você receberá os melhores assentos disponíveis para a seção e o preço selecionados nesta etapa. Ingressos comprados juntos serão acomodados juntos.',
		COUNTDOWN_TIMER_TEXT: 'Estamos guardando seus assentos por',
		YOUR_SEATS: 'Seus assentos',
		RELEASE_SEATS_CONFIRMATION_HEADING: 'Liberar assentos?',
		RELEASE_SEATS_CONFIRMATION_TEXT:
			'Se você modificar seu pedido, os assentos que foram guardados para você serão liberados para outros clientes.',
		RELEASE_SEATS_CONFIRM_CTA_TEXT: 'Liberar',
		RELEASE_SEATS_DENY_CTA_TEXT: 'Manter',
		TIMEOUT_HEADING: 'O tempo de reserva acabou!',
		TIMEOUT_TEXT:
			'Não podemos guardar seus assentos por mais tempo. Escolha um novo horário antes que seus assentos preferidos se esgotem.',
		TIMEOUT_CTA_TEXT: 'Escolher ingressos',
		SOLDOUT_HEADING: 'Esgotado',
		SOLDOUT_TEXT:
			'A seção escolhida está esgotada, selecione outra data ou seção para continuar. ',
		SOLDOUT_CTA_TEXT: 'Ok',
		LOADER_HEADING:
			'Aguarde um pouquinho, estamos buscando os melhores assentos para você!',
		LOADER_TEXT: 'Por favor, não feche nem atualize esta página.',
	},
	SELECT_GUESTS: 'Selecionar participantes',
	ROW: 'Fileira',
	SECTION: 'Setor',
	SELECTION_LABEL: 'Os melhores assentos neste setor',
	SELECTION_LABEL_SINGULAR: 'O melhor assento disponível neste setor',
	TICKET: 'Ingresso',
	CLICK_ON_SEATMAP: 'Clique abaixo para ver seus assentos',
	EXTERNAL_SEATMAP: {
		RESERVATION_FAILED:
			'Os assentos selecionados não estão mais disponíveis. Selecione outros assentos.',
		FETCH_FAILED:
			'Não foi possível selecionar os assentos. Selecione novamente a hora desejada do espetáculo.',
		LOADING_TEXT: 'Confirmando seus assentos',
	},

	SHARED_AIRPORT_TRANSFER: {
		ONE_WAY: 'Somente ida',
		ROUND_TRIP: 'Ida e volta',
		FROM: 'Partida',
		TO: 'Chegada',
		STANDARD_TICKET: 'Bilhete padrão',
		FIRST_CLASS: 'Primeira classe',
		SECOND_CLASS: 'Segunda classe',
		BUSINESS_FIRST_CLASS_TICKET: 'Bilhete de 1ª classe executiva',
		TRAVEL_ANY_TIME:
			'Viaje a qualquer momento dentro do horário de funcionamento',
		ONE_WAY_TRANSFER: 'Traslado de ida',
		ROUND_TRIP_TRANSFER: 'Traslado de ida e volta',
		DAY_TRANSFER: 'Traslado diurno',
		NIGHT_TRANSFER: 'Traslado noturno',
		WHERE_FROM: 'De onde?',
		WHERE_TO: 'Para onde?',
		TICKET_TYPE_UNAVAILABLE: 'Indisponível',
		NO_TRIPS_FOUND: 'Nenhum traslado encontrado',
		TRY_RESETTING_FILTERS:
			'Tente redefinir os filtros para ver os resultados',
		RESET_FILTERS: 'Redefinir filtros',
		READ_LESS: 'Leia menos',
		SELECT_YOUR_TICKET: 'Selecione o bilhete',
		ONLY_ONE_TICKET_TYPE_AVAILABLE: 'Apenas um tipo de bilhete disponível',
		ONLY_ONE_DESTINATION_AVAILABLE: 'Apenas um destino disponível',
		ONLY_ONE_AIRPORT_AVAILABLE: 'Apenas um aeroporto disponível',
	},

	PRIVATE_AIRPORT_TRANSFER: {
		SEARCH: 'Pesquisar',

		FROM: 'Partida',
		TO: 'Chegada',
		SELECT_PICKUP: 'Selecionar ponto de partida',
		SELECT_DROPOFF: 'Selecionar destino',
		ENTER_DESTINATION: 'Insira o seu destino',
		ENTER_PICKUP: 'Introduzir o local de recolha',
		PICKUP_DATE: 'Data de partida',
		SELECT_DATE: 'Escolher data',
		PICKUP_TIME: 'Hora de partida',
		SELECT_TIME: 'Escolher hora',
		GUESTS: 'Hóspedes',
		GUEST: 'Hóspede',
		ADULT_CHILD: 'Adulto(s)/Criança(s)',
		ADD_GUESTS: 'Somar hóspedes',

		SHOWING_TRANSFERS_FOR: 'Traslados para',
		BEST_VALUE: 'Melhor oferta',

		ALL_TRANSFERS_INCLUDE: 'Todos nossos traslados incluem',
		AIRCON_VEHICLES: 'Veículos com ar condicionado',
		FREE_HOUR_WAITING: 'Espera de 1 h grátis',
		ENG_SPEAKING_DRIVER: 'Motoristas falantes de inglês',
		HOW_THIS_WORKS: 'Como funciona',
		BOOK_ONLINE: 'Reserve online',
		RECIEVE_CONFIRMATION: 'Receba a confirmação e detalhes do motorista',
		MEET_DRIVER: 'Encontre seu motorista',
		ENJOY_RIDE: 'Aproveite a viagem',
	},

	CREDITS_PAGE_LOGIN_SECTION: {
		ACCESS_CREDITS:
			'Acesse os seus créditos na carteira digital da Headout',
		CREDITS_SECURE_WITH_EMAIL:
			'Seus créditos estão seguros em sua carteira da Headout. Para verificar seu saldo, faça login com: ',
		CREDITS_SECURE:
			'Seus créditos estão guardados de forma segura na sua carteira digital da Headout. Faça o login para visualizar o saldo disponível.',
	},

	PAYABLE_PER_PERSON: 'Preço por pessoa',
	// City SiteMap
	UPCOMING_DESTINATIONS: 'Destinos futuros',

	// SELECT_PAGE_EXPERIMENT
	NEW_SELECT_PAGE: {
		SELECT_OPTIONS: 'Suas opções',
		READ_MORE: 'Mais detalhes',
		READ_LESS: 'Menos detalhes',
		STAY_INFORMED: 'É bom saber',
		SINGLE_TIME: 'Horário disponível',
		VISIT_ANYTIME: 'Entrada possível a qualquer momento',
		UNAVAILABLE_DATE: 'Esta data não está disponível',
		SELECT_PAX: 'Selecionar hóspedes',
		GUEST: 'hóspede',
		GUESTS: 'hóspedes',
		HIDE_INCLUSIONS: 'Ocultar o que inclui',
		VIEW_INCLUSIONS: 'Ver o que inclui',
	},

	MWEB_CHECKOUT_PAGE: {
		REVIEW_AND_PAY: 'Conferir e pagar',
		AMOUNT_SAVED: 'Você economizou {0}!',
		ORDER_DETAILS: 'Detalhes do pedido',
		BILLABLE_CURRENCY_WARNING:
			'O valor será pago em {0} no total de {1}. O valor total pago pode diferir um pouco dependendo das taxas de câmbio do seu banco.',
		VIEW_MORE: 'Ver mais',
		VIEW_LESS: 'Ver menos',
		EMAIL_DESTINATION: 'Seus ingressos serão enviados para {0}',
		UNAVAILABLE_OPTION: 'Nenhuma opção disponível',
		COUPON_APPLIED_SUCCESS: '{0} aplicado com sucesso',
		YAY: 'Oba!',
		WITH: 'com',
		PAY_WITH_CARD_TYPE: 'Pagar com cartão de crédito ou débito',
		GOT_A_PROMO_CODE: 'Tem um código promocional?',
		ENTER_PROMO_CODE: 'Inserir código promocional',
		PROMO_CODE: 'Código promocional',
	},
	RECOMMENDED_DURATION: 'Duração recomendada',
	ADDRESS: 'Endereço',
	ALSO_KNOWN_AS: 'Também conhecido como',
	YEAR_OPENED: 'Ano de inauguração',
	FOUNDED_BY: 'Fundado por',
	VISITORS_PER_YEAR: 'Visitantes por ano',
	EXPECTED_WAIT_TIME_STANDARD: 'Tempo de espera previsto',
	UNESCO_STATUS: 'Classificação da UNESCO',
	ARCHITECTURE_STYLE: 'Estilo arquitetônico',
	PEAK_OFF_PEAK_WAIT_TIME: '{0} (alta temporada), {1} (baixa temporada)',
	GREAT_FOR: 'Ideal para',
	ABOUT_POI_NAME: 'Informações sobre: {0}',
	WHY_VISIT_POI_NAME: '{0}: por que visitar?',
	HIGHLIGHTS: 'Destaques',
	SEE_MORE_DESCRIPTION: 'Ver mais',
	FUN_FACTS_ABOUT_POI: '{0}: curiosidades',
	PRO_TIPS_TO_PICK: 'Dicas para fazer a melhor escolha',
	PLAN_YOUR_VISIT: 'Planeje a sua visita',
	GETTING_THERE: 'Como chegar',
	LOCATION: 'Local',
	ENTRANCES: 'Entradas',
	TIMINGS: 'Horários',
	AMENITIES: 'Comodidades',
	ACCESSIBILITY: 'Acessibilidade',
	RESCTRICTED_ITEMS: 'Restrições',
	DRESS_CODE: 'Código de vestimenta',
	GUEST_RESTRICTIONS: 'Restrições aos visitantes',
	NEAREST_MODE: '{0} mais perto',
	NEAREST_BUS_STOP: 'Ponto de ônibus mais próximo',
	NEAREST_METRO_STATION: 'Estação de metrô mais próxima',
	NEAREST_TRAIN_STATION: 'Estação de trem mais próxima',
	NEAREST_PARKING: 'Estacionamento mais próximo',
	NEAREST_AIRPORT: 'Aeroporto mais próximo',
	NOT_ALLOWED: 'Não é permitido',
	DID_YOU_KNOW: 'Você sabia?',
	GUEST_GUIDELINES: 'Orientações aos visitantes',
	NEAREST_TRAM_STATION: 'Ponto de bonde mais próximo',
	HOHO: {
		STOPS_AND_ATTRACTIONS: 'Paradas e atrações ao redor',
		HOP_ON_OFF_AT: 'Embarque e desembarque em {0} paradas',
		TIMINGS_FREQUENCY: 'Horários e frequência',
		TOUR_DURATION: 'Duração do tour',
		EVERY_X_MINS: 'Every {0}',
		VIEW_LOCATION: 'Ver a localização',
		TOP_ATTRACTIONS: 'Atrações principais',
		ROUTES_SCHEDULES: 'Routes & Schedule',

		SELECT_PREFFERED_TOUR: 'Escolha o tour de sua preferência',
		SELECT_A_TOUR: 'Escolher um tour',
		SELECT_TOUR_TO_CONTINUE: 'Escolha um tour para continuar',
		HOP_ON_OFF_ANYTIME: 'Embarque e desembarque livre entre',
		SELECT_PREFFERED_TIME: 'Escolha seu horário preferido',
		SELECT_TIMESLOT: 'Escolher um horário',
		SELECT_TIMESLOT_TO_CONTINUE: 'Escolha um horário para continuar',
		SHOW_ALL_PHOTOS: 'Show all photos',
		NEXT_ON: 'Next on',
		OFF_PERCENT: '{0}% zniżki',

		CONTENT_TABS: {
			Inclusions: 'O que inclui',
			Routes: 'Rotas',
			Details: 'Detalhes',
			Reviews: 'Avaliações',
		},
	},

	BROADWAY_FEE: 'O preço inclui uma taxa de serviço de {0}',

	FEE_TYPES: {
		CANCELLATION_INSURANCE_FEE: 'Taxa do seguro de cancelamento',
		CONVENIENCE_FEE: 'Taxa de conveniência',
		HELIPORT_FEE: 'Taxa do heliporto',
		PRIORITY_BOARDING: 'Embarque prioritário',
		SERVICE_CHARGE: 'Taxa de serviço',
		SERVICE_TAX: 'Imposto de serviço',
		TAX: 'Impostos',
		VAT: 'IVA',
		VENDOR_SERVICE_FEE: 'Taxa do prestador de serviços',
		INTREPID_MEUSEUM: 'Museu Intrepid',
		SEAT_RESERVATION_FEE: 'Taxa de reserva de assento',
		FEE: 'Taxa',
	},
	CITY_BANNER_SUBTEXT: {
		PARIS: 'Caminhe por ruas charmosas, saboreie macarons à beira do Sena e maravilhe-se com a Torre Eiffel.',
		DUBAI: 'Suba nas alturas do Burj Khalifa, atravesse desertos, compre nos souks e relaxe nas praias.',
		ROME: 'Jogue uma moeda na Fonte de Trevi, explore o Coliseu e delicie-se com um gelato.',
		SINGAPORE:
			'Passeie pela Marina Bay, saboreie a comida dos hawker centers e visite os jardins futuristas.',
		BARCELONA:
			'Passeie pelas Ramblas, maravilhe-se com a Sagrada Família e experimente deliciosas tapas.',
	},
	COMMON_PAX_AVAILABILITY:
		'Desculpe, você só pode reservar até {0} ingressos para esta experiência.',
	PAX_AVAILABILITY:
		'Desculpe, você só pode reservar até {0} {1} ingressos para esta experiência.',

	RECOMMENDATIONS_PAGE: {
		REMOVE_FROM_ORDER: 'Remove item from order?',
		ORDER: 'ORDER',
		DISCOUNT_REMOVAL_WARNING:
			'Tem certeza? Você vai perder {0}% de desconto extra.',
		MISS_OUT_WARNING: 'Você vai perder o melhor dessa cidade!',
		SKIP_TO_PAYMENT: 'Ir para o pagamento',
		UNLOCK_DISCOUNT: 'Adicione +1 experiência para {0}% de desconto',
		DISCOUNT_UNLOCKED_SUCCESSFULLY: 'Você acabou de economizar mais {0}%!',
		SAVED_BANNER: 'Economia de $ {0} no total do pedido',
		ADD_BESTSELLER:
			'Adicione um best-seller e economize muito no seu pedido',
		POWERED_BY: 'operado por',
		ADD_MORE_EXPERIENCES: 'Adicione mais experiências',
		SELECT_PREFERENCE: 'Selecionar preferência',
		EXPERIENCE_ADDED: 'Experiência adicionada',
		ADD: 'Adicionar',
		ADD_GUESTS: 'Adicionar visitantes',
		ADD_TO_ORDER: 'Adicionar ao pedido',
		COULD_NOT_ADD_EXP: 'Não foi possível adicionar. Tente novamente.',
		REMOVE_EXPERIENCE: 'Remover experiência',
		EXPERIENCE_REMOVED: 'Experiência removida',
		REVIEW_PAY: 'Falta só uma etapa: conferir e pagar.',
		YOU_ARE_SAVING_X: 'Você economizou {0} na Headout',
		ALL_DONE: 'Tudo pronto para visitar {0}',
		VIEW_DETAILS: 'Ver detalhes',
		HIDE_DETAILS: 'Ocultar detalhes',
		SELECT: 'Selecionar',
		ORDER_DETAILS: 'Detalhes do pedido',
		REMOVE_ADD_ON: 'Remover complemento?',
		NO_LONGER_A_PART: 'O complemento não fará mais parte do seu pedido',
		ELEVATE_YOUR_EXP_WITH: 'Eleve sua experiência com',
		ADD_ONS: 'complementos',
		ADD_ONS_HEADING: 'Complementos',
		ORDER_SUMMARY: 'RESUMO DO PEDIDO',
		ADD_NOW_SAVE_BIG:
			'Aproveite muito mais em {0}. Adicione agora para economizar.',
		LIMITED_OFFER: 'Oferta válida somente hoje',
		OFFER_DISCOUNT: 'Desconto da oferta',
	},
	TOTAL_PAX_BROADWAY: {
		SINGULAR: 'Total para {0} ingresso',
		PLURAL: 'Total para {0} ingressos',
	},
	CHALLENGE_MODAL_HEADER: 'Verificação do pagamento',
	DISCOUNT: {
		CREDITS: 'Créditos da Headout',
		PROMO: 'Código de desconto',
	},
	GOOGLE_AUTH_ERRORS: {
		SIGNIN_CANCELLED:
			'Acesso cancelado. A janela de login foi fechada. Tente novamente.',
		ACCOUNT_DISABLED:
			'Sua conta do Google está desativada ou restrita. Verifique o status da sua conta ou tente acessar novamente com uma conta diferente.',
		PERMISSION_DENIED:
			'Você recusou as permissões solicitadas. Aceite as permissões ao fazer login para continuar.',
	},
	USER_FIELDS: {
		SUB_HEADING_PRIMARY:
			'A reserva é para um amigo? Insira os dados do visitante.',
		SUB_HEADING_REMAINING:
			'Adicione o nome de cada visitante para facilitar o acesso.',
	},
	DAY_TRIPS: {
		BANNER: {
			TITLE_PREFIX: 'De',
			TITLE: '{0} a {1}',
			TITLE_POSTFIX: 'do jeito mais simples',
			SUBTEXT: `Esqueça o estresse antes de viajar. Nós cuidamos de todos os detalhes: itinerário, traslados confortáveis e guias. É a melhor forma de fazer turismo sem complicar sua vida.`,
		},
		WHY_WITH_HO: {
			TITLE: 'Faça sua reserva sem estresse com a Headout',
			CURATED_EXPERIENCES: {
				TITLE: 'É mais fácil de decidir com experiências escolhidas a dedo.',
				DESCRIPTION:
					'Cuidamos de todos os detalhes para que você faça uma viagem inesquecível.',
			},
			EXPERT_GUIDES: {
				TITLE: 'Viva a viagem pelos olhos de um especialista local.',
				DESCRIPTION:
					'Nossos guias trazem ricas informações e histórias memoráveis para cada viagem.',
			},
			FLEXI_CANCELLATION: {
				TITLE: 'Aproveite com tranquilidade e o máximo de flexibilidade',
				DESCRIPTION:
					'Imprevistos acontecem, mas oferecemos cancelamento e reagendamento gratuito.',
			},
			GUEST_SUPPORT: {
				TITLE: 'Atendimento 24 h à sua disposição sempre',
				DESCRIPTION:
					'Nossa equipe está disponível para te ajudar por telefone ou e-mail.',
			},
		},
		JUMP_LINK_ITEMS: {
			TESTIMONIALS: {
				TITLE: 'Mais de 32M de viajantes satisfeitos',
				SUBTITLE_WITH_REVIEWS:
					'Leia as avaliações dos nossos viajantes',
				SUBTITLE_WITHOUT_REVIEWS: 'Oferecemos a melhor experiência',
			},
			HEADOUT_VERIFIED: {
				TITLE: 'Por que fazer sua reserva conosco?',
				SUBTITLE: 'Viajar ficou mais fácil. Descubra mais.',
			},
		},
		NEAR_BY_DESTINATIONS_TITLE: 'Descubra mais destinos saindo de {0}',
	},
	MANAGE_BOOKING_TITLE: 'Headout: Página de gerenciamento de reservas',
	CROSS_SELL_DISCOUNT: {
		PREFIX: 'Você economizou {0}',
		SUFFIX: 'com os {0}% de desconto!',
	},
};
