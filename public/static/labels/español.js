export const ES = {
	OR: 'o',
	/* ************* City Page *************** */
	CTP_CFP_NOT_IN_YOUR_CITY: '¿No es la ciudad que estás buscando?',
	CTP_CFP_FRET_NOT: 'No te preocupes, tenemos otras opciones para ti',
	CTP_CFP_BESTSELLERS: {
		title: 'Lo Más Vendido',
		description: 'Explora nuestras experiencias más populares',
	},
	CTP_CFP_COLLECTIONS: {
		title: 'Colecciones',
		description: 'Descubre experiencias únicas en los mejores destinos',
	},
	CTP_CFP_TOP_TEN_EXP: 'Las Mejores Experiencias',
	CTP_CFP_TOP_EXP_IN_CITY: {
		title: 'Las Mejores Experiencias en {0}',
		description: 'Actividades elegidas especialmente para ti',
	},
	CTP_CFP_THIS_WEEK_ONLY: 'Sólo esta semana',
	CTP_CFP_HEADOUT_PICKS: {
		title: 'Seleccionados por Headout',
		description: 'Actividades recomendadas sólo para ti',
	},
	CTP_STAY_AT_HOME_GIFT: {
		title: 'The Perfect Stay-At-Home Gift',
		description:
			'Looking for a perfect gift for your loved ones that is equal part awesome, easy to buy and safe? You are welcome.',
		CTA: "Let's Go",
	},

	/* ************* Tourlist Page *************** */
	// mobile categoryPage.jsx, image - https://imgur.com/MKkLkKK.jpg
	CP_SORT_POPULARITY: 'Populares',
	CP_OUR_RECOMMENDATION: 'Nuestras Recomendaciones',
	CP_PRICE_LOW_HIGH: 'Menor Precio',
	CP_PRICE_HIGH_LOW: 'Mayor Precio',
	CP_TOP_CARD_DESC: '{0} Experencias en {1}',

	// mobile expandedCategoryPage.jsx
	CPEX_TITLE: '¿Aún no te decides? Elige de nuestra lista',
	CPEX_VIEW_ALL: 'Ver todas las Experiencias',
	// filters.jsx , image - https://imgur.com/YOtHkS2.jpg
	CPF_TITLE: 'Filtros',
	CPF_SORT_BY: 'Ordenar por',
	CPF_PRICE_RANGE: 'Rango de Precios',
	CPF_EVENT_DATE: 'Fecha',
	CPF_EVENT_TIME: 'Horario',
	CPF_CTA: 'Aplicar Ahora',
	CPF_RESET: 'Quitar Filtros',

	// timeFilters.jsx, image - https://imgur.com/eMd94jf.jpg
	CPTF_MORNING: 'Mañana',
	CPTF_NOON: 'Mediodía',
	CPTF_EVE: 'Tarde',
	CPTF_NIGHT: 'Noche',
	CFP_OUR_COLLECTIONS: 'Nuestras Colecciones',
	CT_HEADER: 'Ciudades Top',

	// Mobile Sticky Footer, image - https://imgur.com/jgvZWiO.jpg
	STICKY_FOOTER: {
		HEADING: {
			PROFILE: 'Perfil',
			CITIES: 'Ciudades',
			EXPLORE: 'Explorar',
			COLLECTIONS: 'Colecciones',
			SEARCH: 'Buscar',
			HELP: 'Ayuda',
			MORE: 'Más',
			ACCOUNT: 'Cuenta',
		},
	},

	/* ************* Product Page *************** */
	// bookButtonCard.jsx
	BBC_FROM: 'desde',
	BBC_BEST_DISCOUNT: 'Hasta {0}% de descuento',
	BBC_CTA_PICK_DATE: 'Elige una fecha',
	BBC_CTA_SELECT_DATE: 'Selecciona una fecha',
	BBC_BEST_PRICE: 'El mejor precio garantizado',
	BBC_CASHBACK_INFO:
		'Recibirás {0} en créditos al reservar esta experencia.' +
		' Los créditos se agregarán automáticamente a tu cuenta de Headout y los podrás usar para futuras reservas con nosotros.',
	BBC_LOGIN_INFO:
		'Regístrate y obtén {0} en Cashback como créditos Headout. ' +
		'Los puedes utilizar para reservar tu próxima experiencia. Validez ilimitada. ',
	ONLINE: 'Online',

	//productCard.jsx
	//Newly Arrived
	PRODUCT_CARD: {
		PREVIEW_COUNT: '{0} Reseñas',
		SAVE: 'Ahorra {0}%',
	},

	// contentBookButton.jsx
	CBB_CHECK_AVAIL: 'VER DISPONIBILIDAD',
	CBB_CTA: 'Comprar',

	// suppoertcard.jsx, PPSC , pp-> Product page
	PPSC_CONTACT_TITLE: '¿Tienes alguna pregunta?',
	PPSC_CONTACT_DESC:
		'Por favor, no dudes en contactar a nuestro equipo de atención al cliente, disponible 24x7',

	// headoutPitch.jsx, PPHP
	PPHP_PITCH_1:
		'Somos una plataforma confiable, con reservas de más de 100,000 usuarios al mes',
	PPHP_PITCH_2:
		'Obtienes los mejores precios y la mejor disponibilidad en todo momento',
	PPHP_PITCH_3:
		'Descubre y experimenta con más de diez mil nuevas experiencias',
	PPHP_PITCH_4:
		'Revisa las reseñas de nuestros destinos y enamórate de las fotografías',

	// productRating.jsx, PPPR,
	PPPR_SEE_TOP: 'Ver las mejores reseñas',
	PPPR_RATINGS: { singular: 'Puntuación', plural: 'Puntuaciones' },

	// productPageDescriptors.jsx, PPD
	PPD_SHOW_TICKETS: 'Muestra las entradas en tu dispositivo móvil',
	PPD_HOTEL_PICKUP: 'Traslados de Hotel',
	PPD_INSTANT_CONFIRMATION: 'Confirmación Instantánea',
	PPD_SKIP_LINE: 'Sáltate las filas y ahorra tiempo',
	PPD_FLEXI_DATE: 'Fechas Flexibles',
	PPD_FLEXI_HOURS: 'Horarios Flexibles',
	PPD_FREE_CANCEL: 'Cancelación Gratuita',
	PPD_CASHBACK: 'Hasta {0} en créditos',

	// productPage.jsx, PP
	PP_HEADING_HIGHLIGHTS: 'Lo más Destacado',
	PP_HEADING_INCLUSIONS: 'Incluye',
	PP_HEADING_EXCLUSIONS: 'No Incluye',
	PP_HEADING_ADD_INFO: 'Información Adicional',
	PP_HEADING_SIMILAR_PROD: 'Experiencias similares a {0}',
	PP_HEADING_MY_TICKETS: 'Mis Entradas',
	PP_HEADING_WHERE: '¿Dónde?',
	PP_LABEL_VIEW_GMAP: 'Ver en Google Maps',
	PP_TRENDING: 'Tendencias',

	// readMoreBox.jsx, PPRM
	PPRM_READ_MORE: 'Leer más',

	// reviewSection.jsx, image - https://imgur.com/bQPs06G.jpg
	PPRS_RATINGS_AND_REVIEWS: 'Puntuación y Reseñas',
	PPRS_REVIEWS_WITH_COUNT: 'Puntuación y Reseñas ({0})',
	PPPR_REVIEWS: 'Puntuación',
	PPPR_SHOW_MORE_CTA: 'Mostrar más Reseñas',
	PPPR_OUT_OF_5: 'De 5',
	RATING_LEVEL: {
		5: 'Excelente',
		4: 'Muy Bueno',
		3: 'Bueno',
		2: 'Regular',
		1: 'Malo',
	},
	PPPR_LOAD_MORE: 'Cargar {0} más reseñas',

	// productBottomTrsutInfo.jsx PBTI
	PBTI_TITLE_1: 'PAGO 100% SEGURO',
	PBTI_TITLE_2: 'TRUSTPAY',
	PBTI_TITLE_3: '¿TIENES ALGUNA PREGUNTA?',
	PBTI_TITLE_4: 'RESERVA MIENTRAS VIAJAS',
	PBTI_DESC_1:
		'Se aceptan todas las principales tarjetas de crédito y débito',
	PBTI_DESC_2:
		'El mejor precio garantizado en una plataforma de pago 100% segura',
	PBTI_DESC_3:
		'Chatea en vivo con nuestro equipo de atención al cliente 24/7 o consulta nuestra sección de Preguntas Frecuentes',
	PBTI_DESC_4:
		'Descarga la App y consigue ofertas exclusivas al alcance de tus manos',

	// missingAnyInfo.jsx
	YES: 'Sí',
	NO: 'No',
	PPMI_MISSING_ANY_INFO: '¿Falta alguna información?',
	PPMO_LET_US_KNOW: 'Por favor, comunícate con nosotros y lo resolveremos',

	/* ********************** variant page **************** */
	// common
	VP_SEAT: { singular: 'Asiento', plural: 'Asientos' },
	VP_UNDO: 'DESHACER',
	VP_SEAT_REMOVED: 'El asiento ha sido removido',
	// image - https://imgur.com/AFMdJpF.jpg
	// selectScreen.jsx
	VP_TITLE_DATE: 'Fecha del evento',
	VP_TITLE_SELECT_DATE: 'Selecciona una fecha',
	VP_TITLE_TIME: 'Hora de inicio',
	VP_TITLE_SHOWTIME: 'Selecciona una función',
	VP_TITLE_SELECT_TIME: 'Selecciona una hora de inicio',
	VP_TITLE_SELECT_VARIANT: 'Selecciona la opción deseada',
	VP_YOUR_STARTING_TIME: 'Hora de inicio',
	VP_HAVE_QUESTIONS: '¿Tienes alguna pregunta?',
	//productMainSelect.jsx
	VP_TICKET_UNAVAILABLE: {
		normal: 'No hay disponibilidad',
		withDate: 'No hay disponibilidad para el {0}',
	},
	// dateButton.jsx
	VPDB_TODAY: 'Hoy',
	VPDB_TOM: 'Mañana',
	// timeSelector.jsx
	VPTS_SHOW_TIME: 'Hora de la función:',
	// seatmapSeatsColumn.jsx
	VPSM_SEATS: 'Asientos',
	VPSM_YOUR_SEATS: 'Selecciona tu(s) asiento(s)',
	VPSM_SEATS_SELECTED: {
		SINGLE: '{0} asiento seleccionado',
		PLURAL: '{0} asientos seleccionados',
	},
	VPSM_LOADING_SEATS: 'cargando mapa de asientos...',
	VPSM_SELECT_SEATS:
		'¡Elige tus asientos en el mapa de asientos para continuar!',
	VPSM_SEAT_ADDED: 'El asiento ha sido añadido',
	VPSM_SEAT_REMOVED: 'El asiento ha sido removido',
	VPSM_SEAT_SOLD_OUT:
		'No hay asientos disponibles. Por favor elige otra fecha/hora',
	VPSM_ISI:
		'Nuestro sistema seleccionará automáticamente los mejores asientos disponibles en la sección que hayas elegido.',
	// horizontalDateList.jsx
	HORIZONTAL_DATE_LIST: {
		MORE_DATES: 'Más fechas',
		FOOTNOTE: '*Todos los precios están en {0}',
		WHICH_DAY: '¿Qué fecha deseas elegir?',
	},

	// timeListItem.jsx
	VPTLI_ENTER_INFO:
		'Puedes entrar en cualquier momento dentro del horario de operación',
	VPTLI_ONLY_AVAIL_GIVEN_TIME:
		'El evento está disponible únicamente en este horario',

	// priceInfo.jsx
	VPPI_DISCOUNT: '{0}% de descuento',

	// variantItem.jsx
	VPVI_TICKETS_LEFT: 'Sólo quedan {0} entradas',
	VPVI_TICKET_LEFT: 'Sólo queda 1 entrada',
	VPVI_SELLING_FAST: '¡Date prisa, las entradas se están agotando!',
	VPVI_NEXT_AVAIL: 'Disponible para',
	VPVI_FLEX_ENTRY: 'Entrada flexible',

	// variantUtils.js
	VPVD_FIXED: 'Duración: {0}',
	VPVD_FIX_FLEXI: 'Duración: horario flexible',
	VPVD_FLEXI_FLEXI: 'Duración: todo el tiempo que desees',
	VPVS_STARTS: 'Hora de apertura: {0}',
	VPVS_CLOSES: 'Hora de cierre: {0}',
	VPVS_CLOSES_AT: 'Cierra a las: {0}',
	VPVS_OPERATING_HOURS: 'Horario de operación:\n{0} - {1}',

	// fromPrice.jsx
	SAVE_PERCENT: 'Ahorra {0}%',
	SAVE_UPTO_PERCENT: 'Ahorra hasta un {0}%',

	// bottomBar.jsx
	NEXT: 'Continuar',
	/* ************** Booking Page ******************* */
	// orderCard.jsx
	BPOC_STATUS: {
		PENDING: {
			bookingProcessStatus: 'Tu reserva está en proceso...',
			statusText:
				'¡Te hemos enviado las entradas a tu correo electrónico!',
		},
		COMPLETED: {
			bookingProcessStatus: 'Tu reserva ha sido procesada',
			statusText:
				'Te hemos enviado las entradas a tu correo electrónico.',
		},
		CANCELLED: {
			bookingProcessStatus: 'Tu reserva ha sido reembolsada',
			statusText: '¡Tu reserva ha sido cancelada!',
		},
	},
	BPOC_VIEW_RESERVATION: 'Ver Reserva',
	// orderStatusSection.jsx
	BPOS_PAYMENT_CONFIRMED: 'El pago ha sido confirmado',
	BPOS_PAYMENT_UNCAPTURED: {
		STATUS: 'Confirmación de pago pendiente',
		DESCRIPTION: 'Tu pago aún no ha sido confirmado',
	},

	/* ************** Previous Reservation Details ******************* */
	// orderCardPopup.jsx
	ORDER_DETAILS_HEADERS: {
		DATE: 'FECHA DE RESERVA',
		CONTACT: 'DATOS DE CONTACTO',
		SENT: 'ENTRADAS ENVIADAS A',
		WILL_BE_SENT: 'LAS ENTRADAS SERÁN ENVIADAS A',
		LOCATION: 'LUGAR DE LA EXPERIENCIA',
		PAYMENT: 'MÉTODO DE PAGO',
	},

	/* ************** Checkout Page ******************* */
	CP_PERSON_TYPES: {
		ADULT: { singular: 'Adulto', plural: 'Adultos' },
		CHILD: { singular: 'Niño', plural: 'Niños' },
		YOUTH: { singular: 'Joven', plural: 'Jóvenes' },
		INFANT: { singular: 'Bebé', plural: 'Bebés' },
		SENIOR: { singular: 'Adulto Mayor', plural: 'Adultos Mayores' },
		STUDENT: { singular: 'Estudiante', plural: 'Estudiantes' },
		MILITARY: { singular: 'Militar', plural: 'Militares' },
		MALE: { singular: 'Hombre', plural: 'Hombres' },
		FEMALE: { singular: 'Mujer', plural: 'Mujeres' },
		COUPLE: { singular: 'Pareja', plural: 'Parejas' },
		GENERAL: { singular: 'General', plural: 'Generales' },
		EUR_STUDENT: { singular: 'Estudiante-UE', plural: 'Estudiantes-UE' },
		NON_EUR_STUDENT: {
			singular: 'Estudiante No-UE',
			plural: 'Estudiantes No-UE',
		},
		EUR_CHILD: { singular: 'Niño-UE', plural: 'Niños-UE' },
		EUR_ADULT: { singular: 'Adulto-UE', plural: 'Adultos-UE' },
		NON_EUR_CHILD: { singular: 'Niño No-UE', plural: 'No UE-Niños' },
		NON_EUR_ADULT: { singular: 'Adulto No-UE', plural: 'Adultos No-UE' },
		FAMILY: { singular: 'Familia', plural: 'Familias' },
	},
	CP_ABOVE_X_YEAR: 'Mayor a {0} años',
	CP_X_TO_Y_YEAR: 'De {0} a {1} años',
	CP_UNDER_X_YEAR: 'Menor a {0} años',
	CP_BREAKUP_SECTION_TYPES: {
		COUPON_DISCOUNT: 'Cupón de Descuento',
		DISCOUNT: 'Descuento',
		WALLET: 'Créditos en tu cuenta Headout',
		EXTRA_CHARGES: 'Cargos',
		GET: 'Obtén {0} en créditos',
	},
	CP_ADD_DETAILS: 'AGREGAR DETALLES',
	CP_CONFIRM_BOOKING: 'CONFIRMAR MI RESERVA',

	CP_EXTRA_CHARGE_TYPES: {
		CONVENIENCE_FEE: 'Cargos adicionales',
		HELIPORT_FEE: 'Cargo del Helipuerto',
		INTREPID: 'Intrépido',
		SERVICE_CHARGE: 'Cargo por Servicios',
		SERVICE_TAX: 'Impuesto por Servicios',
		TAX: 'Impuestos',
		VAT: 'Impuesto al Valor Agregado (IVA)',
		VENDOR_SERVICE_FEE: 'Tarifa de Servicio del Proveedor',
	},
	CP_FEES_DESC: 'Some Dummy Text Here',
	CP_SELECT_NUMBER_OF_TIX: 'Selecciona el número de entradas',
	CP_ANY_AGE: 'Todas las edades',
	CP_GUEST_DETAILS: 'Participantes',
	CP_VALIDATION_TEXT: {
		SINGULAR: 'Por favor, selecciona al menos una entrada para continuar',
		PLURAL: 'Por favor, elige un mínimo de {0} {1} entradas para continuar',
	},
	CP_USER_DETAILS_FORM: 'Datos de contacto',
	CP_SUBTEXT_DETAILS_FORM:
		'Si estás reservando para otra persona, por favor escribe sus datos.',
	CP_CTA: 'Pagar',
	CP_TOTAL: 'Coste Total',
	CP_TOTAL_IN_CURRENCY: 'Coste Total (en {0})',
	// trustIcons.jsx, image- https://imgur.com/K0tyAht.jpg

	// bookingSummaryCard.jsx
	CP_RECEIVE_CASHBACK: 'Recibirás {0} en créditos',
	CP_CASHBACK_DESCRIPTION: {
		line1:
			'Al reservar esta experiencia, se te abonarán créditos a tu cuenta Headout con valor de',
		line2:
			'Los créditos serán agregados automáticamente a tu cuenta Headout y podrán ser utilizados para cualquier reserva futura con nosotros.',
		line3: 'Debes iniciar sesión para hacer válida esta oferta.',
	},
	CP_BILLABLE: {
		CURRENCY: 'El cargo a tu tarjeta se realizará en {0}',
		DESCRIPTION:
			'El precio que se muestra aquí está en {0} conforme al tipo de cambio vigente. El cargo a tu tarjeta se realizará en {1}.',
	},
	CP_TOTAL_PAYABLE: 'Total a pagar',
	CPTI_ENCRYPTION: 'Encriptación de 256 bits',

	CPTI_BEST_PRICE: 'Mejor Precio Garantizado',
	CPTI_SUPPORT: 'Soporte 24/7',
	CPTI_GENUINE: 'Experiencias Únicas',

	//checkoutDetailsComponent.jx
	CPCD_PROMO_CODE_APPLIED: 'Código de Promoción Aplicado',

	// press.jsx , image- https://imgur.com/K0tyAht.jpg
	CPPT_ENTRIES: [
		{
			title: 'Apple',
			description: '"Una de las mejores aplicaciones de viaje en 2016"',
		},
		{
			title: 'CNN Money',
			description:
				'"La mejor aplicación para actividades de último minuto."',
		},
		{
			title: 'TechCrunch',
			description:
				'"La aplicación de viajes que pone un concierge al alcance de tus manos."',
		},
	],

	// interMiles.jsx
	INTERMILES: {
		title:
			'Para miembros de InterMiles, ahora pueden ganar InterMiles con Headout',
		bonusDesc:
			'Gana 200 bonos InterMiles en tu primera reserva con Headout, y mucho más.',
		earnNow: 'Reserva Ahora',
	},

	// promoCode.jsx
	CPPC_HAVE_COUPON: '¿Tienes un código promocional?',
	CPPC_ENTER_PROMO: 'Introduce el código promocional',
	CPPC_COUPON_CODE_COPIES: '¡Se ha copiado el código!',
	CPPC_COPY_CODE: 'COPIAR CÓDIGO',
	CPPC_COPY_DISCOUNT_CODE: 'COPIAR CÓDIGO PROMOCIONAL',
	CPPC_TAP_TO_CODE: 'HAZ CLIC PARA COPIAR',
	CPPC_USE_CODE: {
		withTitle: '{0} Utiliza el código {1} al finalizar tu reserva',
		withoutTitle: 'Utiliza el código {0} al finalizar tu reserva',
	},
	CPPC_APPLY: 'Aplicar',
	CPPC_HURRY_OFFER_ENDS_IN: 'Date prisa, la oferta termina en',
	CPPC_HURRY_LIMITED_TIME:
		'Date prisa, ¡esta es una oferta por tiempo limitado!',
	CPPC_LOGIN_BUTTON: 'Inicia sesión con Facebook para aplicar el descuento',
	CPPC_DISCOUNT_CASHBACK_APPLIED:
		'Se ha aplicado {0}. Has ahorrado {1} y recibirás {2} en créditos',
	CPPC_DISCOUNT_APPLIED: 'Se ha aplicado {0}. Has ahorrado {1}',
	CPPC_CASHBACK_APPLIED: 'Se ha aplicado {0}. Recibirás {1} en créditos',

	// userDetails.jsx
	CPUD_ENTER_DETAILS: 'Introduce tus datos de contacto',
	CPUD_EMAIL: {
		description: 'Los detalles de tu reserva serán enviados aquí',
		confirmationLabel: 'Confirmar correo electrónico',
		confirmationError: 'Las direcciones de correo electrónico no coinciden',
	},
	CPUD_YOUR_TICKETS_SENT_HERE:
		'Los detalles de tu reserva serán enviados aquí',
	CPUD_MENTION_COUNTRY: 'Por favor introduce el código de tu país',
	CPUD_ERROR_NAME: 'Por favor introduce un nombre válido',
	CPUD_ERROR_EMAIL: 'Por favor introduce un correo electrónico válido',
	CPUD_DROPDOWN_HELP: 'Busca o elige la opción más adecuada para ti',
	CPUD_NAME_HELPER_TEXT:
		'Introduce el nombre tal y como aparece en tu identificación',
	PMPCMN_ADD_PMPCMN_FULL_NAME: 'Por favor introduce el nombre completo',
	CPUD_ERROR_WEIGHT: 'Por favor introduce un peso válido',
	CPUD_ERROR_MAX_PAX:
		'Sólo se permite hasta un máximo de {0} personas en este tour',
	CPUD_ENTER_CREDIT_CARD_EROR:
		'Por favor introduce el nombre tal y como aparece en la tarjeta',
	CPUD_ENTER_VALID_CARD: 'Por favor introduce un número de tarjeta válido',
	CPUD_MIN_CVV_ERROR: 'Se requiere un mínimo de 3 caracteres',
	CPUD_EXPIRED_CARD_ERROR:
		'Esta tarjeta está vencida, por favor introduce otra tarjeta.',

	CPCF_PHONE: {
		displayname: 'Teléfono',
		prompt: 'Por favor introduce el código de tu país',
	},
	CPCF_FIRST_NAME: { displayname: 'Nombre(s)', prompt: '' },
	CPCF_LAST_NAME: { displayname: 'Apellido(s)', prompt: '' },

	//checkoutScreen.jsx
	CPPM_CONTEXT_ERROR_BOARD: {
		title: 'Lo sentimos, este horario/precio ya no está disponible',
		description:
			'Parece que esta experiencia tiene mucha demanda. ¿Quieres intentarlo de nuevo?',
		ctxtext: 'RESERVAR DE NUEVO',
	},

	// bookingPaymentDetails.jsx
	CPPD_PAY_SECURE: 'Pagar de forma segura con',
	CPPD_CARD_DETAILS: 'Introduce los detalles de la tarjeta',
	CPPD_CARD_HOLDER_NAME: 'Nombre tal y como aparece en la tarjeta',
	CPPD_CARD_EXPIRY_MONTH: 'Mes de Caducidad',
	CPPD_CARD_EXPIRY_YEAR: 'Año de Caducidad',
	CPPD_PAYMENT_FAILURE: 'Lo sentimos, ¡Tu pago no pudo ser procesado!',
	CPPD_PAYMENT_FAILURE_DESCRIPTION:
		'Por favor, verifica nuevamente el número de tarjeta, fecha de caducidad, CVV, nombre impreso en la tarjeta, e inténtalo nuevamente. También puedes probar con otra tarjeta. ',
	CPPD_CHAT_NOW: 'CHATEA CON NOSOTROS',

	CPPD_CARD_ENCRYPTION:
		'Los detalles de tu tarjeta están cifrados con Cifrado SSL de 2048 bits antes de su transmisión a nuestro proveedor de servicios de pago seguro.',
	CPPD_AGREEMENT: {
		line1: 'Al hacer esta reserva,',
		line2: 'estás aceptando nuestros',
		line3: 'términos generales y',
		line4: 'política de privacidad',
	},

	/* ***************** Checkout Page ************** */
	PMPCMN_RATING: 'Valorado en {0} por {1} clientes',
	PMPCMN_FREE_CANCELLATION:
		'Cancelación gratuita hasta 24 horas antes del inicio de tu experiencia',
	PMPCMN_ENTER_PAYMENT_DETAILS: 'Introduce los datos de tu tarjeta',
	PMPCMN_BOOK_TEXT:
		'¿La reserva es para alguien más? Por favor introduce sus datos',
	PMPCMN_GUESTS: 'Participantes',
	PMPCMN_WALLET_USED: 'Créditos Headout utilizados',
	PMPCMN_ENTER_DETAILS: 'Introduce tus datos',
	PMPCMN_NO_TICKETS_ERROR:
		'Por favor, selecciona al menos un tipo de entrada para continuar.',
	PMPCMN_NO_TICKETS_MESSAGE: 'No has seleccionado ninguna entrada',
	PMPCMN_CONFIRM_EMAIL: 'Confirmar correo electrónico',
	PMPCMN_VERIFY_EMAIL_ERROR:
		'¡Lo sentimos! la dirección de correo electrónico no coincide',
	PMPCMN_PHONE_NO_ERROR: 'Por favor introduce un número de teléfono válido',
	PMPCMN_FULL_NAME: 'Nombre completo',
	PMPCMN_CARD_SECURE_TEXT:
		'Los datos de tu tarjeta están protegidos con cifrado SSL de 2048 bits.',
	CPUD_EMAIL_HELPER_TEXT: 'Enviaremos tus entradas a este correo',
	CPUD_PHONE_HELPER_TEXT:
		'Es posible que te enviemos actualizaciones por este medio',
	CPUD_ERROR_PHONE: 'Por favor introduce un número de teléfono válido',

	PMPCMN_PAYMENT_DETAILS: 'Introduce los datos de tu tarjeta',
	PMPCMN_LIKELY_TO_SELL_OUT:
		'Es probable que las entradas se agoten rápidamente',
	PMPCMN_TERMS_1: "Al hacer clic en '{0}' aceptas nuestros ",
	PMPCMN_TERMS_2: 'términos generales',
	PMPCMN_TERMS_3: 'y',
	PMPCMN_TERMS_4: 'política de privacidad',
	PMPCMN_PAY_PRICE: 'Pagar {0}',
	PMP_TRUST_ENCRYPTION:
		'Los detalles de tu tarjeta están encriptados con Cifrado SSL antes de ser transferidos a nuestro proveedor de servicios de pago.',
	PMP_HEADOUT_PROMISE: {
		title: 'Garantía de Headout',
		description:
			'En Headout, garantizamos experiencias de alta calidad, a los mejores precios y con una excelente atención al cliente.',
	},
	PMP_CTA_CONFIRM: '{0} | Confirmar',

	// paymentCardComponent.jsx
	PMP_CARD_NUMBER: {
		title: 'Número de tarjeta',
		hint: 'Introduce el número de tarjeta',
	},
	PMP_CARD_EXPIRY: { title: 'Fecha de caducidad', hint: 'MM/AA' },
	PMP_CARD_CVV: { title: 'Código de seguridad', hint: '' },
	PMP_HOLDER_NAME: {
		title: 'Nombre del titular de la tarjeta',
		hint: 'Introduce el nombre del titular de la tarjeta',
	},
	PAYMENT_CARD: {
		ERROR: {
			INCOMPLETE: 'Información incompleta',
			EXPIRED: 'La tarjeta está vencida',
		},
	},

	/* ********** Confirmation Page ******************* */
	// common
	CNFCM_RESERVATION: 'NÚMERO DE RESERVA',
	CNFCM_THIS_IS_NOT_FINAL_TICKET:
		'Estas no son tus entradas. Recibirás una confirmación por correo electrónico a',
	CNFCM_SHARE_EXPERIENCE: 'Compartir esta experiencia',
	CNFCM_SHARE: {
		FB: 'Compartir en Facebook',
		TWITTER: 'Compartir en Twitter',
		EMAIL: 'Compartir por correo electrónico',
	},
	// addTocalender.jsx
	CNF_ADD_TO_CALENDER: 'Agregar a Calendario',
	CNF_ADD_TO_GOOGLE_CALENDER: 'Agregar a Google Calendar',
	CNF_ADD_TO_I_CALENDER: 'Agregar a iCalendar',
	CNF_CONTINUE: {
		TITLE: {
			FACEBOOK: 'Continuar con Facebook',
			GOOGLE: 'Continuar con Google',
			EMAIL: 'Continuar con Email',
		},
		DESCRIPTION:
			'Introduce a tu cuenta para ver el estado de tu reserva, tu lista de favoritos y tus Créditos Headout',
	},
	// headerLoginBox.jsx
	HEADER_LOGIN_BOX: {
		WHY_JOIN_HEADOUT: '¿Por qué registrarse en Headout?',
		LOGIN_PITCH_1:
			'Obtén ofertas y descuentos exclusivos disponibles sólo para nuestros usuarios',
		LOGIN_PITCH_2:
			'Crea tus propias alertas y lista de favoritos para que nunca te pierdas una sóla experiencia',
		LOGIN_PITCH_3: 'Obtén recomendaciones personalizadas y paga más rápido',
	},
	// seatmapConfirmation.jsx
	CNFSM_YOU_GOT_CASHBACK: '¡Muy bien! Has recibido {0} en créditos.',
	// cashbackMissed.jsx
	CNF_MISSED_CASHBACK: '¡Te perderás {0} en créditos!',
	CNF_CLAIM_NOW: 'Reclamar ahora',
	CNF_CASHBACK_SIGN_IN:
		'Inicia sesión ahora y podrás obtener créditos por un valor de {0}',
	CNF_CASHBACK_SIGN_IN_AND_BOOK_FASTER:
		'Inicia sesión para reservar más rápido y obtener créditos por {0}',
	// cashbackEligible.jsx
	CNF_CASHBACK_CONGRATS: '¡Felicidades {0}!',
	CNF_CASHBACK_ELIGIBLE:
		'Eres elegible para obtener créditos por un valor de {0}',
	/* ********** Generic ******************* */
	// whyHeadoutStrip.jsx
	GMHS_WHY_HEADOUT: '¿Por qué Headout?',
	GWHS_TITLE_DESKTOP:
		'Hemos atendido a más de 5 millones de usuarios y ahora queremos estar ahí para ti',
	GWHS_TITLE_MOBILE: '¿Por qué confiar en Headout?',
	GWHS_ITEMS_DESKTOP: [
		{
			title: 'Más de 5 millones',
			description:
				'de clientes satisfechos, que han disfrutado más de 10,000 experiencias únicas',
		},
		{
			title: '',
			description:
				'Más de 50,000 reseñas con una puntuación excelente del 90% de nuestros usuarios',
		},
		{
			title: 'Opinión en medios',
			description: 'Recomendado por las mejores marcas del mercado.',
		},
		{
			title: 'Centro de atención al cliente 24/7',
			description:
				'¿Tienes alguna pregunta? Chatea en vivo con expertos locales, donde sea, cuando sea',
		},
	],
	GWHS_ITEMS_MOBILE: [
		{
			title: 'Más de 5 millones',
			description:
				'de clientes satisfechos, que han disfrutado más de 10,000 experiencias únicas',
		},
		{
			title: '',
			description:
				'Más de 50,000 reseñas con una puntuación excelente del 90% de nuestros usuarios',
		},
		{
			title: 'En los medios',
			description: 'Recomendado por las mejores marcas del mercado',
		},
	],

	//* ---------Desktop--------- *//
	/* ********** Category Page ******************* */
	// ProductNotFound.jsx
	DPCP_PRODUCT_NOT_FOUND: {
		withFilter: 'No hemos encontrado productos con estos filtros.',
		withoutFilter: 'No existen productos disponibles',
	},
	DPCP_SIDE_BAR_ALL_EXP: 'Todas las experiencias',
	DPCP_SIDE_BAR_BEST_SELLING: 'Experiencias más vendidas',
	DPCP_SIDE_BAR_TRENDING_NOW: 'Tendencias',
	/* ********** Profile Page ******************* */
	PROFILE_PAGE: {
		MARKUP_SECTION: {
			TITLE: 'Tipo de margen de beneficio',
			UPDATE_DESC: 'Actualizar valor/tipo de margen de beneficio',
			PERCENTAGE: 'Porcentaje del margen',
			AMOUNT: 'Monto del margen',
			TYPES: {
				ABSOLUT: 'Absoluto',
				PERCENTAGE: 'Porcentaje',
			},
		},
	},
	INVITE_SECTION: {
		TITLE: '¡Comparte e invita a tus amigos!',
		TEXT:
			'Al invitar a un amigo le regalas $10 de descuento en Headout y tú obtienes $10 de descuento cuando reserves con nosotros.',
		INVITE_FRIENDS: 'Invitar amigos',
	},
	HELP_SECTION: {
		DESC:
			'Sólo haz clic aquí y te ayudaremos en seguida. ' +
			'También puedes buscar la respuesta a tu pregunta en nuestra sección de ayuda.',
		LINK: 'Obtener ayuda',
	},
	CREDITS_SECTION: {
		EMPTY_CREDITS: {
			TITLE: 'Total de Créditos Headout',
			NOTE:
				'Tienes cero créditos. Empieza a comprar experiencias en Headout y consigue créditos. Así de simple.',
		},
		TOTAL_CREDITS: {
			TITLE: 'Tus créditos son válidos hasta el 31 de diciembre de 2021',
			NOTE:
				'Los créditos pueden incluir una bonificación del 25% debido a las nuevas políticas de cancelación relacionada con COVID-19',
		},
		INFO: {
			TITLE: '¿Cómo funcionan los Créditos Headout?',
			DESC:
				'Puedes usar tus Créditos Headout para comprar cualquier experiencia con nosotros, en cualquier parte del mundo y ahorrar dinero. ' +
				'Se aplicarán automáticamente en el último paso de tu reserva. Así de simple, ¿qué estás esperando?',
		},
		EXPLORE: 'Explora los mejores destinos',
		BROWSE: 'Consulta la mejor selección de Headout',
		OPT_OUT:
			'Gracias por apoyarnos en estos tiempos difíciles. ' +
			'Tus créditos han sido bonificados con éxito.',
		REFUND: {
			INFO: {
				TITLE:
					'¿Prefieres un reembolso a tu tarjeta sin la bonificación del 25%?',
				DESC:
					'Si eliges un reembolso en Créditos Headout, este incluye una bonificación del 25% además del monto de tu reembolso. ' +
					'Puedes utilizar estos créditos para reservar cualquier experiencia, en cualquier lugar del mundo, cuando tú quieras. ' +
					'Si eliges un reembolso a tu tarjeta, perderás esta bonificación. ' +
					'Asimismo, el reembolso tardará más de 28 días hábiles dependiendo de tu tarjeta o banco emisor. ',
				BUTTON: 'Reembolsar a tarjeta',
			},
			PROMPT: {
				TITLE: '¿Estás seguro?',
				CONFIRM_BUTTON: 'Sí',
				CANCEL_BUTTON: 'Cancelar',
				DUPLICATE_ERROR:
					'Hemos iniciado el proceso de reembolso a tu tarjeta.',
			},
			CONFIRMED: {
				TITLE: 'El reembolso a tu tarjeta ha sido confirmado.',
				DESC:
					'Hemos iniciado el proceso de reembolso a tu tarjeta. Esto tomará de 18 a 20 días hábiles dependiendo del proceso de tu tarjeta y del banco emisor.',
				BUTTON: 'Reembolso confirmado',
			},
		},
	},
	//wishListModal.jsx
	DPWL_DESCRIPTION: 'Esta experiencia ha  sido añadida a tu lista de deseos.',
	DPWL_LOVE_THIS:
		'¿Te gusta esta experiencia?  Todo lo que tienes que hacer ahora es iniciar sesión con Facebook, y tendremos tu lista de favoritos preparada en unos momentos.',
	DPWL_PERSONALISE:
		'Puedes crear una lista personalizada de tus experiencias favoritas aquí.',
	/* ************** Booking Page ******************* */
	DPBPOC_STATUS: {
		PENDING: {
			subStatusText: 'Te hemos enviado una confirmación a {0}',
			statusText: '¡Reserva confirmada!',
		},
		COMPLETED: {
			subStatusText: 'Te hemos enviado una confirmación a {0}',
			statusText: '¡Reserva confirmada!',
		},
		CANCELLED: {
			subStatusText: '¡Reserva cancelada!',
			statusText: '¡Reserva cancelada!',
		},
	},
	DPBPOC_TEXT: {
		PENDING:
			'Los detalles de tu reserva serán enviados por correo electrónico una vez efectuada la compra.',
		CANCELLED:
			'La cantidad será recibida dentro de 2 a 7 días dependiendo de tu banco.',
	},
	DBPOC_OPEN_UNTIL: 'Abierto hasta las {0}',
	/* ************** Confirmation Page ******************* */
	//productMainConfirmation.jsx

	DPCP_ALL_SET: '{0}, ¡todo listo!',
	DPCP_HOW_IT_WORKS: 'Así es como funciona',
	DPCP_HANDPICK_ACTIVIY: {
		title: 'Otras experiencias seleccionadas especialmente para ti',
		description: 'Porque una sóla experiencia nunca es suficiente.',
	},

	/* ************** Variant Page ******************* */
	// timesHeader.jsx
	VPTP_CHOOSE_ONE_OF_THE_BELOW: 'Elige alguna de las siguientes opciones',

	/* ************** Checkout Page ******************* */
	// checkoutBookButton.jsx
	CPCB_ON_REQUEST: 'POR PEDIDO',
	CPCB_PENDING: 'RESERVACIÓN PENDIENTE',
	CPCB_CONFIRM_N_PAY: 'Confirmar y pagar',
	CPCB_COMPLETE_MY_BOOKING: 'COMPLETAR MI RESERVA',
	// conceirgeOnRequest.jsx
	CPCOR_LIMITED_AVAILABILITY: {
		header: 'Las entradas para esta fecha están a punto de agotarse.',
		content: {
			line1:
				'Debido a la alta demanda del evento, te ofrecemos ponerte en contacto con nuestro centro de reservas exclusivo utilizando las siguientes opciones',
			line2:
				'Nuestro equipo podrá confirmarte qué entradas se encuentran disponibles todavía y reservarlas para ti',
			line3: 'No hay tiempo de espera si nos contactas por teléfono',
		},
	},

	// customFields.jsx
	CPCF_EMAIL: {
		displayname: 'Correo electrónico',
		prompt: 'Te enviaremos por correo los detalles de tu reserva',
		confirmationPrompt: 'Por favor confirma tu correo electrónico',
		confirmationLabel: 'Confirmar correo',
		confirmationError: 'EL CORREO NO COINCIDE',
	},

	// paymentCardComponent.jsx
	DCPPD_CARD_EXPIRY: 'Fecha de vencimiento (MM/AA)',
	// groupNumberPicker.jsx
	/* ************** Review Page ******************* */
	RP_REVIEWED_IN: 'Reseñas del {0}',
	RP_SHOW_ALL_REVIEWS: 'Mostrar todas las reseñas',
	RP_REVIEWS_FOR: 'Reseñas para',
	BROWSE_PRODUCT: 'Mostrar Producto',
	RP_OUT_OF_FIVE: 'De 5',
	CPGNP_TICKETS: 'Entradas',

	/* ************** Header ******************* */
	HD_CHANGE_PLANS: '¿Cambio de planes? No hay problema.',
	HD_FREE_CANCELLATION:
		'Cancelación GRATUITA hasta {0} antes del inicio de tu experiencia',
	HD_BEST_SELLERS: 'Lo más Vendido',
	HD_BROWSE_BY: 'Ordenar por',
	HD_HEADOUT_PICKS: 'Seleccionados por Headout',

	/* ************** Footer ******************* */
	FT_HEADOUT_EXPERIENCE:
		'Headout está construyendo una nueva forma de descubrir las ciudades.',
	FT_CONTACT_EMAIL: 'No dudes en ponerte en contacto vía correo electrónico',
	FT_CAREERS: 'Trabaja con Nosotros',
	FT_PRIVACY_POLICY: 'Políticas de Privacidad',
	FT_TERMS_USE: 'Términos de Uso',
	FT_HUB: 'Hub para socios proveedores',
	FT_JOIN_HEADOUT: 'Regístrate en Headout',
	FT_MADE_WITH_LOVE_IN_HEADOUT: 'Hecho con ❤️ desde todo el 🌎',
	FT_ABOUT_US: 'Conócenos',
	FT_BLOG: 'Blog de viajes',
	FT_COMPANY_BLOG: 'Blog de empresa',
	FT_AFFILIATES_PORTAL: 'Portal de afiliados',
	FT_SP_SUPPORT: 'Soporte a colaboradores',
	//* ---------Common--------- *//
	CMN_GO_HOME: 'Ir a Inicio',
	CMN_ABOUT_US: 'Empresa',
	CMN_SIGN_IN: 'Regístrate',
	CMN_DOWNLOAD_APP: 'Descarga la App',
	CMN_BACK: 'ATRÁS',
	CMN_AWESOME: '¡Genial!',
	CMN_NOTIFY_YOU:
		'Te notificaremos cuando la experiencia esté disponible de nuevo.',
	CMN_SEE_ALL: 'Ver Todos',
	CMN_EDIT: 'EDITAR',
	CMN_MODIFY: 'Modificar',
	CMN_PROMO_CODE: 'Código Promocional',
	CMN_HEADOUT_DISCOUNT: 'Descuento de Headout',
	CMN_HEADOUT_WALLET: 'Billetera Headout',
	CMN_FB_SIGN_IN: 'Inicia sesión para reservar más rápido',
	CMN_CONTIUE_AS_GUEST: 'o continúa como invitado',
	CMN_LIVE_CHAT:
		'¿Tienes alguna pregunta? Chatea en vivo con nuestro equipo de atención al cliente 24/7',
	CMN_NEED_HELP: '¿NECESITAS AYUDA?',
	CMN_NEWLY_ARRIVED: 'Novedades',
	CMN_LOADING: 'Cargando ... ',
	CMN_UNAVAILABLE: 'No disponible',
	CMN_FROM: 'Desde',
	CMN_SAVE_UPTO_PERCENT: 'Ahorra hasta un {0}%',
	CMN_MORE: 'Más',
	CMN_NOW: 'Ahora',
	CMN_NOTE: 'TEN EN CUENTA:',
	CMN_PROCESSING: 'Tu reserva está en proceso...',
	CMN_NEXT: 'CONTINUAR',
	CMN_SELECT: 'SELECCIONAR',
	CMN_SOLD_OUT: 'AGOTADO',
	CMN_BOOK: 'RESERVAR AHORA',
	CMN_DETAILS: { view: 'Ver Detalles', hide: 'Ocultar Detalles' },
	CMN_COPY_LINK: 'Copia este enlace',
	CMN_PARTNERS: 'Socios',
	CMN_CONTACT: {
		help: 'Ayuda',
		text: 'Contacto',
		chat: 'Chatea con nosotros',
		liveChat: 'Chat en vivo',
		call: 'Por teléfono {0}',
		callUs: 'Llámanos al {0}',
		email: 'Por correo electrónico',
		emailUs: 'Escríbenos a',
		facebookMessanger: 'Facebook Messenger',
	},
	CMN_HELP: 'AYUDA',
	CMN_CLOSE: 'Cerrar',
	PRODUCT_META_DESCRIPTION:
		'Reserva tus entradas para {0} en {1} ahora! Los mejores precios y ofertas para {0}. Encuentra más información, horarios, reseñas y fotos aquí.',
	TICKETS: 'Entradas',
	TOURS: 'Tours',
	CATEGORIES: 'Categorías',
	DEALS: 'Ofertas',
	REVIEWS: 'Reseñas',
	SIGHTSEEING: 'Atracciones',
	BEST_PRICE: 'Mejor Precio',
	CPGNP_GROUP_SIZE: 'Tamaño del Grupo',
	INVENTORY_ALERT: {
		ALERT_HEADER: 'Recibir una alerta cuando esté disponible',
		ALERT_CONTENT:
			'¡Lo sentimos! Te informaremos tan pronto las entradas estén disponibles.',
		BUTTON_TEXT: 'CREAR UNA ALERTA',
		INPUT_PLACEHOLDER: 'Introduce tu correo electrónico',
	},

	// Download Section
	DOWNLOAD_SECTION: {
		DS_TITLE: 'Headout está siempre contigo',
		DS_SUBTITLE:
			'Descarga nuestra aplicación móvil para una compra más fácil y rápida.\n¡Podemos enviarte el enlace de descarga para empezar de inmediato!',
	},

	LANGUAGE: 'Idioma',
	CURRENCY: 'Monedas',

	// Search Bar
	SEARCH_BAR: {
		CTA: 'Buscar',
		PLACEHOLDER: 'Encuentra tu experiencia',
		SELECT: 'Selecciona una ciudad',
	},

	// User Profile Page
	UPP_TABS: {
		RESERVATIONS: 'Mis Reservas',
		CREDITS: 'Créditos Headout',
		LOGOUT: 'Cerrar Sesión',
		UPCOMING_RESERVATIONS: 'Próximas Reservas',
		PREV_RESERVATIONS: 'Reservas Anteriores',
		UPCOMING: 'Próximo',
		PREV: 'Anterior',
		MANAGE: 'Gestiona los detalles de todas tus reservas',
	},
	//CVR Boosters
	CVRB: {
		TRUST_ELEMENT:
			'¡Realiza tu pedido de forma segura y reserva al mejor precio ahora!',
		ONLY: 'Sólo',
		SEATS_LEFT: '¡Asiento disponible!',
		SEAT_LEFT: '¡Asientos disponibles!',
		SELL_OUT_SOON: 'Es probable que las entradas se agoten rápidamente',
		NO_ADDITIONAL_FEE: 'Sin cargos adicionales ',
		FREE_CANCELLATION: 'Cancelación gratuita hasta el {0}',
		PAPER_LESS:
			'¡Sin necesidad de imprimir! Recibe tu entrada electrónica directamente en tu móvil',
		PEOPLE_WATCHING:
			'En este momento, otras personas están mirando este producto',
		GET_TICKETS: 'COMPRAR ENTRADAS',
	},
	RESET_PASSWORD: {
		OLD_PASSWORD: 'CONTRASEÑA ANTERIOR',
		NEW_PASSWORD: 'NUEVA CONTRASEÑA',
		CONFIRM_NEW_PASSWORD: 'CONFIRMAR CONTRASEÑA',
		ERROR_TEXT: 'LAS CONTRASEÑAS NO COINCIDEN',
	},
	// CONFIRMATION PAGE
	CNF_PAGE: {
		VIEW_TICKETS: 'VER ENTRADAS',
	},

	// SEATMAP_SELECT_PAGE
	SEATMAP_SELECT_PAGE: {
		CONFIRM_PAY: 'CONFIRMAR Y PAGAR',
		SEATS: 'ASIENTOS',
		SELECT_DATE: 'SELECCIONA UNA FECHA',
		SELECT_SEATS: 'SELECCIONA TUS ASIENTOS',
		TIME: 'Horario',
		DATE: 'Fecha',
	},

	//MICROAUTH_PAGE
	MICROAUTH_PAGE: {
		VERIFY_OWNERSHIP: {
			HEADING: 'Verificar titularidad de la tarjeta',
			TEXT:
				'Nuestro sistema de procesamiento de pagos ha identificado que esta transacción requiere de verificación adicional.' +
				'Esto se hace para proteger al titular de la tarjeta y asegurar que esta tarjeta haya sido utilizada legítimamente para la reserva.\n',
			CHARGE_TEXT:
				'\nHemos hecho un pequeño cargo de verificación a tu tarjeta que se reembolsará automáticamente.' +
				'Es posible que hayas recibido una notificación sobre de este cargo, ya sea a través de mensaje de texto, SMS o correo electrónico y podrás verlo en línea en el estado de cuenta de tu tarjeta.' +
				'Para confirmar que eres el titular de la tarjeta, tienes que introducir el importe exacto del cargo en el campo "Introducir Monto" a continuación.',
		},
		VERIFY_MICROAUTH: {
			HEADING: 'Verifica el cargo adicional',
			FAIL_HEADING:
				'Ups, ¡el monto de verificación introducedo es incorrecto!',
			TEXT:
				'Por favor, introduce el monto exacto que se ha cargado en tu tarjeta.',
			NOTE_TEXT:
				'Tienes que proporcionar el cargo adicional que se ha realizado en tu tarjeta para la verificación y no el pago original que has realizado para la experiencia',
			FAIL_TEXT:
				'Ya que el monto introducedo es incorrecto, no pudimos verificar la legitimidad de esta transacción. ' +
				'Tu reservación ha sido cancelada y el monto total ha sido reembolsado. ' +
				'La cantidad se reflejará en tu cuenta en las próximas 24 horas.',
			INVALID: 'Por favor, introduce un monto válido',
			SUCCESS: 'Verificación exitosa',
			FAIL: 'Error de verificación',
		},
		VERIFY_EMAIL: {
			HEADING: {
				OR: 'O verifica por correo electrónico',
				FAIL: 'Verificar por correo electrónico',
			},
			TEXT:
				'Si no puedes acceder al estado de cuenta o si no puedes ver el cargo en el estado de cuenta,' +
				'tienes la opción de verificar el cargo en cualquier momento dentro de las próximas 24 horas. ' +
				'Alternativamente, también puedes proporcionarnos algunos documentos adicionales que nos permitirán confirmar tu identidad como titular de la tarjeta. ' +
				'Te hemos enviado un correo electrónico con un enlace para verificar la cantidad cobrada,' +
				'así como los documentos necesarios para verificar manualmente que eres el titular de la tarjeta, si prefieres utilizar esta forma ' +
				'También puedes ponerte en contacto con nuestro equipo de soporte si necesitas ayuda adicional.',
			FAIL_TEXT:
				'Te hemos enviado un correo electrónico con información sobre los documentos necesarios para verificar manualmente la titularidad de tu tarjeta. ' +
				'Por favor, sigue los pasos mencionados en el correo electrónico para completar el proceso de verificación de la tarjeta.',
		},
		WHATS_THIS: {
			HEADING: '¿Qué significa esto?',
			TEXT:
				'Estamos comprometidos a mantener la seguridad de operación en cada pago realizado en nuestra plataforma. ' +
				'Esta transacción en particular fue identificada por nuestro sistema de procesamiento de pagos para verificación adicional. ' +
				'El paso de seguridad adicional nos ayudará a proteger al titular de la tarjeta y a asegurarnos de que esta tarjeta ha sido utilizada legítimamente para esta reserva.',
		},
		MONEY: {
			HEADING: '¿Qué pasó con mi dinero?',
			TEXT:
				'Ten en cuenta que tus entradas aún no están confirmadas y están pendientes de verificación. ' +
				'Una vez que la verificación esté completa, tu pago y tus entradas serán procesadas.' +
				'Sin embargo, si la verificación falla o no puedes completarla en las próximas 48 horas, te reembolsaremos el monto total.',
		},
		FIND_CHARGE: {
			HEADING: '¿Dónde puedo encontrar este cargo?',
			TEXT:
				'Para encontrar el cargo de verificación:\n' +
				'Tienes que acceder al sitio web del emisor de tu tarjeta y buscar una autorización temporal en tu tarjeta.\n' +
				'O bien\n' +
				'Es posible que hayas recibido una notificación de texto o correo electrónico con el importe del cargo\n\n',
		},
		INPUT_SECTION: {
			FIELD_TEXT: 'Introducir Monto',
			BUTTON_TEXT: 'Verificar',
			BUTTON_PROCESSING: 'Verificando',
			INVALID: 'INVÁLIDO',
		},
		RETRY: {
			ATTEMPTS_REMAINING_TEXT: 'Quedan {0} de {1} intentos restantes',
		},
	},

	// HELP PAGE
	HELP_PAGE: {
		HELP: 'Ayuda',
	},

	// Free Tours
	FREE_TOUR_CONTENT: {
		HEADING:
			'¡OBTÉN GRATIS UNA VISITA GUIADA A PIE! NORMALMENTE, ESTA VISITA COSTARÍA {0}.',
		INFORMATION:
			'Explora {0} con una visita guiada a pie GRATIS que normalmente costaría {1}.' +
			'Sólo elige la fecha y prepárate para descubrir los secretos de algunas de las atracciones más populares en {2}.',
		CNF_CTA: 'OBTENER AHORA',
		POPUP_COPY: 'COPIAR CÓDIGO',
		MOBILE_BANNER_TITLE: 'Obtén el tour gratis',
	},
	// Dubai Free Sim
	FREE_SIM_CONTENT: {
		HEADING: 'OBTÉN UNA TARJETA SIM GRATIS, POR VALOR DE 5 AED',
		INFORMATION:
			'¡Reclama tu tarjeta SIM gratis con crédito por 5 AED mientras aterrizas en Dubai en la Terminal 1 y 3!',
		CTA: 'OBTENER AHORA',
	},
	//friendsInvite.jsx
	FI_WAIT: 'Por favor, espera mientras procesamos la información.',
	FI_TRY: '¿Existe algún problema? Inténtalo de nuevo.',
	// World Wide Search
	SEARCH_LIST_PAGE: {
		SHOW_MORE: 'Mostrar más',
		WORLD_COLLECTION: 'Colecciones alrededor del mundo',
		WORLD_EXPERIENCES: 'Experiencias alrededor del mundo',
		SHOWING_RESULTS: 'Resultados para',
	},
	// Browser not supported popup
	NOT_SUPPORTED_POPUP: {
		TITLE: 'Lo sentimos, este navegador no es compatible',
		DESC:
			'Desafortunadamente, este navegador no es compatible con nuestro sitio.\n' +
			'Para obtener la mejor experiencia, por favor descarga la última versión de Google Chrome, Safari, Firefox o Microsoft Edge.',
	},
	//svgVariantWrapper.jsx
	SVG_FLOW_VIEW_DESC:
		'Tus asientos fueron seleccionados juntos, con vista total del escenario',
	//bookingSummaryCard.jsx, bookingSummarySeatmapCard.jsx
	YOU_SAVED: 'Has ahorrado',
	//variantWrapper.jsx
	SELECT_DATE_AND_TIME: 'Selecciona una fecha y un horario',
	//singleDate.jsx
	NOT_AVAILABLE: 'No está disponible',

	//svgVariantScreen.jsx
	SCREEN_TITLE: {
		DATE: 'FECHA',
		SHOWTIME: 'FUNCIÓN',
		PREFERENCE: 'TU PREFERENCIA',
	},
	//bookingCardBooking.jsx
	CARD_BOOKING_TITLE: {
		BOOKING_DETAILS: 'Detalles de la reserva',
		DATE: 'Fecha',
		TIME: 'Horario',
		SEATS: 'Asientos',
	},
	// Selector Modal
	SELECTOR_MODAL: {
		CURRENCY_CHANGE: 'La moneda ha sido cambiada a {0}',
		LANGUAGE_CHANGE: 'El idioma ha sido cambiado a {0}',
	},
	// Checkout Page
	CHECKOUT_PAGE: {
		SUBSCRIBE_CHECKBOX:
			'Obtén acceso a descuentos exclusivos, ofertas especiales y las últimas novedades de {0}. Cancela tu suscripción en cualquier momento.',
		SELECT_PAYMENT_OPTION: 'Selecciona tu opción de pago',
	},
	// Don't change the keyNames as API provides that
	SEATMAP_SEATS_SELECTION: {
		UNAVAILABLE: 'Estos asientos ya no está disponibles.',
		SIDE_SEAT_LEFT_NOT_SELECTED:
			'Los asientos que has elegido dejan un asiento vacío del lado izquierdo. Por favor, elige otros asientos.',
		SIDE_SEAT_RIGHT_NOT_SELECTED:
			'Los asientos que has elegido dejan un asiento vacío del lado derecho. Por favor, elige otros asientos.',
		ERROR_MESSAGE:
			'Estos asientos no están disponibles. Por favor, elige otros asientos.',
	},
	PRICE_MARKUP: {
		BUTTON_STATE: {
			APPLYING: 'Aplicar',
			APPLY: 'Aplicar',
		},
		SUCCESS_MESSAGE: 'Se aplicó el descuento de forma exitosa',
		ERROR_MESSAGE: 'El aumento de precio no puede ser inferior a 0',
	},
	EXTRA_CHARGES: {
		SERVICE_FEE: {
			TEXT: 'Cargo por servicio',
			TOOLTIP_TEXT:
				'El cargo por servicio incluye los gastos de tramitación de pagos y los gastos relacionados con proveedores. El cargo por servicio nos ayuda a ofrecer un servicio de atención al cliente 24 horas al día, 7 días a la semana y a operar una plataforma en línea, segura y global.',
		},
	},
	// COVID-19 SANITARY ALERT
	SANITARY_ALERT: {
		TITLE: 'Tu seguridad es nuestra prioridad',
		DESCRIPTION:
			'Hemos tomado las medidas necesarias para aumentar el nivel de limpieza, utilizando frecuentemente productos desinfectantes para una limpieza exhaustiva de las superficies. Asimismo, se están controlando las multitudes para prevenir aglomeraciones.',
		READ_MORE: 'Leer Más',
	},
	EMERGENCY_BANNER: {
		MAIN_HEADING: 'Información actualizada sobre COVID-19',
		SUB_HEADING:
			'Tú eres nuestra prioridad. Por favor, consulta nuestra página de ayuda para conocer las últimas actualizaciones en nuestras políticas de cancelación.',
		READ_MORE: 'Leer más',
	},
	FREE_CANCELLATION_BANNER: {
		CANCELLATION_BEFORE_X_HOURS:
			'Cancelación gratuita hasta {0} horas antes del comienzo de tu experiencia',
		CANCELLATION_ANYTIME:
			'Cancelación gratuita en cualquier momento antes del comienzo de tu experiencia',
		CANCELLATION_UNTIL_X_DATE_Y_TIME:
			'Puedes cancelar gratis hasta las {0} del {1} de {2} de {3}',
	},
	LOGIN_MODAL: {
		TITLE: 'Bienvenido',
		SUBTITLE:
			'Por favor inicia sesión para conocer nuestras promociones, obtener créditos y aprovechar nuestras ofertas exclusivas',
		CONTINUE_BROWSING: 'Continuar navegando',
	},
	EMAIL_LOGIN: {
		PLACEHOLDER: 'Correo electrónico',
		INPUT_ERROR: 'Por favor, introduce un correo electrónico válido',
		INVALID: 'Correo electrónico inválido',
		FIELD_DESC:
			'Te enviaremos un enlace a tu correo electrónico que te dará acceso inmediato',
		SEND_LINK: 'Enviar enlace',
		CHECK: 'Por favor, revisa tu correo',
		EMAIL_SENT: 'Correo electrónico enviado',
		INSTRUCTIONS:
			'Para iniciar sesión, haz clic el enlace enviado por correo electrónico a {0}',
	},
	ATTRACTION_TRACKER_PAGE: {
		HEADING: 'Actualización: atracciones más populares alrededor del mundo',
		CONTENT: {
			TOP:
				'En medio de la pandemia de COVID-19, hemos creado una lista de todos los destinos más populares alrededor del mundo y su situación actual.',
			MIDDLE:
				'La mayoría de estas atracciones están actualmente CERRADAS, pero esperamos con ansias el día en que vuelvan a ABRIR sus puertas. Y cuando esto suceda, ¡Headout estará aquí para ayudarte a descubrir cada rincón mágico en el mundo!',
			END: 'Por ahora, quédate en casa.',
		},
		OPEN_IN_NEW_TAB: 'Abrir en una nueva pestaña',
		LIVE: 'Actualización del estatus actual',
		TRACK_ATTRACTION: 'Verifica el estatus de las atracciones',
	},
	HEADOUT_FROM_HOME: {
		TITLE: '¿Aburrido en casa? ¡Te tenemos la solución!',
		DESC:
			'Hemos encontrado una manera de salir y explorar el mundo desde la comodidad de tu sofá.',
		CTA: '¡VÁMONOS!',
	},
	PURCHASE_AND_GIFT_CREDITS: {
		HEADING:
			'Adquirir Créditos Headout es la forma más fácil de experimentar el mundo de nuevo, con la flexibilidad y el ahorro que estás buscando.',
		IS_GIFT_CREDITS: '¿Es para regalo?',
		SELECT_CURRENCY: 'Selecciona la divisa y el monto',
		FAQ: 'Preguntas Frecuentes',
		CHAT_SECTION: {
			HEADING: 'Chatea con nosotros',
			SUB_TEXT: 'Si tienes alguna otra pregunta',
		},
		CHAT_WITH_US: 'chatea con nosotros aquí.',
		TOP_EXPERIENCES: 'Las Mejores Experiencias',
		SLAB_TABS: {
			PRICE_GET: 'Obtén {0}',
			PRICE_PAY: 'por {0}',
			BOOSTER_TEXT: 'Más Popular',
			DISCOUNT_FIXED: 'Ahorra {0}%',
			DISCOUNT_CUSTOM: 'Ahorra hasta 20%',
			SELECT_AMOUNT: 'Elige un monto',
			SELECT_AMOUNT_MODAL: 'Introduce el monto que deseas comprar',
		},
		PITCH: {
			SAVE_MONEY: {
				HEADING: 'Ahorra hasta 20%, te lo mereces',
				SUB_TEXT:
					'Sabemos que esperas con ansias el día en que puedas volver a viajar y explorar el mundo. En Headout te damos otra razón para hacerlo. Durante los próximos 7 días, puedes comprar Créditos Headout con un 20% de descuento. ¡Ahorra en grande!',
			},
			VALIDITY: {
				HEADING: 'Utiliza los Créditos de una forma fácil y flexible',
				SUB_TEXT:
					'Una vez que compres tus Créditos, los podrás utilizar cuando quieras para absolutamente cualquier experiencia, en cualquier lugar del mundo.',
			},
			GIFT: {
				HEADING: 'El regalo perfecto, para ti o tus seres queridos',
				SUB_TEXT:
					'Con los Créditos Headout, puedes regalarte a ti mismo o a un ser querido un futuro lleno de experiencias increíbles. Después de todo, en estos tiempos difíciles todos necesitamos algo que nos ilusione.',
			},
		},
		REDEEM: {
			SUNGLASSES_FACE: {
				HEADING: '1. Obtén tus Créditos Headout',
				SUB_TEXT:
					'Una vez que realices tu compra, recibirás un correo electrónico de confirmación con el monto que ha sido agregado a tu cuenta Headout.',
			},
			EXPLODING_HEAD: {
				HEADING: '2. Elige cualquier experiencia',
				SUB_TEXT:
					'Cuando te sientas listo para viajar de nuevo, sólo elige cualquier experiencia que quieras hacer. Tus créditos son válidos por tiempo ilimitado.',
			},
			MONEY_MOUTH: {
				HEADING: '3. Ahorra dinero y disfruta',
				SUB_TEXT:
					'Durante el proceso de reserva, los créditos se aplicarán automáticamente a tu compra, y listo… ¡sal a descubrir el mundo!',
			},
		},
		FAQ_QUESTIONS: {
			WHAT_IS_HEADOUT: {
				QUESTION: '¿Qué es Headout?',
				ANSWER:
					'Experimentar y conocer el mundo en el que vivimos es escencial para nuestra felicidad. Headout es una plataforma que ofrece experiencias en línea alrededor del mundo y nuestra misión es conectar experiencias de alta calidad, con personas de todo el mundo que buscan una aventura y una inspiración para ser felices.',
			},
			REDEEM_CREDITS: {
				QUESTION: '¿Cómo canjear o utilizar los Créditos Headout?',
				ANSWER:
					'Cuando compres tus Créditos, recibirás un correo electrónico con instrucciones específicas para canjearlos. Los Créditos se añadirán a tu cuenta inmediatamente y podrán ser utilizados para comprar cualquier experiencia en cualquier lugar y en cualquier momento. No se aplican condiciones.',
			},
			SEND_AS_GIFT: {
				QUESTION:
					'Si quiero enviar Créditos a alguien como regalo, ¿cómo se envían?',
				ANSWER:
					'Si seleccionas la opción de regalo, puedes agregar el nombre y el correo electrónico de la persona a la que quieres regalarlo. Ellos recibirán un correo electrónico de Headout con los detalles del regalo y las instrucciones específicas para usarlo. Tú recibirás un correo electrónico confirmando la compra y la entrega del regalo.',
			},
			EXPIRY: {
				QUESTION: '¿Qué vigencia tienen los Créditos?',
				ANSWER:
					'¡Los Créditos Headout tienen una vigencia ilimitada! Los puedes redimir y usar en cualquier momento.',
			},
			TERMS_AND_CONDITION: {
				QUESTION: '¿Cuáles son los términos y condiciones?',
				ANSWER:
					'No hay ninguna condición. Lo único que debes tener en cuenta es que sólo puedes canjear tus créditos a partir de 4 semanas después de tu compra.',
			},
			CHAT: {
				QUESTION:
					'Tengo más preguntas ¿dónde puedo comunicarme con ustedes?',
				ANSWER: 'No te preocupes, simplemente ',
			},
		},
		CUSTOM_AMOUNT_SECTION: {
			SELF_CREDIT: {
				HEADING: 'Introduce el monto que deseas comprar',
				SUB_TEXT:
					'Recibirás hasta un 20% de descuento en el monto total a pagar',
			},
			GIFT_CREDIT: {
				HEADING: 'Introduce el monto que deseas comprar',
				SUB_TEXT:
					'Recibirás hasta un 20% de descuento en el monto total a pagar',
			},
			CREDITS_GAINED_TEXT: {
				SELF_CREDIT: 'Sólo tienes que pagar',
				GIFT_CREDIT: 'Sólo tienes que pagar',
				TO_GET: 'y obtendrás',
				DISCOUNT_PERCENT: '. ¡Te ahorras {0}%!',
			},
		},
		CTA_TEXT: {
			GET_CREDITS: 'Consigue Créditos Headout',
			BUY_NOW: 'Pagar ahora',
		},
		BANNER: {
			HEADING:
				'Estamos seguros que pronto podremos volver a viajar. Ahorra hoy para un futuro lleno de aventura.',
			SUB_TEXT:
				'Obtén hasta un 20% de descuento al comprar o regalar Créditos Headout, ¡y empieza a ahorrar en tus próximas vacaciones desde hoy! Puedes utilizar los créditos en cualquier momento, para cualquier experiencia con Headout.',
			CTA: 'Consigue Créditos Headout',
		},
	},
	DISCOUNTED_FUTURE: {
		INFO_HEADING:
			'Reserva ahora, viaja en cualquier momento y ahorra siempre',
		INFO_SUBHEADING:
			'Compra vales de descuento y viaja en cualquier momento hasta el {0}. ¡Ahorra dinero mientras apoyas el turismo!',
		HEADING: 'Reserva ahora, viaja en cualquier momento',
		KNOW_MORE: 'Conoce Más',
		CTA_TEXT: 'Reserva Flexible',
		CHECK_AVAILABILITY: 'Ver disponibilidad',
		SELECT_DATE_TIME: 'Selecciona una fecha específica para tu reserva',
		PITCH: {
			GO_ANYTIME: {
				HEADING: 'Viaja cuando así lo decidas',
				SUB_TEXT:
					'Sabemos que es difícil planear unas vacaciones en este momento, por esa razón hemos creado estos vales que podrás usar en cualquier momento hasta el {0}.',
			},
			SAVE_MONEY: {
				HEADING: 'Ahorra dinero, te lo mereces',
				SUB_TEXT:
					'Estos grandes descuentos han sido diseñados para ayudarte a ahorrar dinero y darte más razones para viajar pronto.',
			},
			BUCKET_LIST: {
				HEADING: 'Descubre los lugares que siempre has soñado',
				SUB_TEXT:
					'Todos tenemos un lugar al que siempre hemos soñado ir. En Headout estamos seguros que los próximos años serán el mejor momento para que esto suceda, ¡así que hagámoslo realidad!',
			},
		},
		BANNER: {
			TEXT: '¿Cómo funciona nuestra "Reserva Flexible"?',
			CTA: 'Conoce más',
		},
		FAQ: 'Preguntas Frecuentes',
		HOW_IT_WORKS: {
			HEADING: '¿Cómo funciona?',
			INFORMATION: {
				PICK: {
					HEADING: 'Elige la experiencia que siempre has deseado',
					SUB_TEXT:
						'Todos tenemos un lugar al que siempre hemos soñado ir. En Headout estamos seguros que los próximos años serán el mejor momento para que esto suceda, ¡así que hagámoslo realidad!',
				},
				VOUCHER: {
					HEADING: 'Compra tu vale',
					SUB_TEXT:
						"Todas las experiencias que incluyen la leyenda 'Reserva Flexible' pueden ser compradas mediante un vale flexible, con grandes descuentos y pueden ser canjeados en cualquier momento antes del {0}.",
				},
				REDEEM: {
					HEADING:
						'Canjea el vale y reserva la experiencia cuando estés listo',
					SUB_TEXT:
						'Con estos vales, tienes el control total y puedes reservar en Headout cuando planees tu viaje.',
				},
			},
		},
		IMAGES_SECTION: {
			HEADING: 'El mundo nos espera - salgamos a explorarlo',
		},
		HAVE_QUESTION: '¿Tienes alguna pregunta?',
		CHAT_US: 'Chatea con nosotros',
		FAQ_QUESTIONS: {
			PARAGRAPH: {
				WORKING: {
					QUESTION: '¿Qué significa la opción "Reserva Flexible"?',
					ANSWER:
						'En Headout te brindamos la posibilidad de reservar tus experiencias, atracciones y entradas para tus espectáculos favoritos sin tener que preocuparte por fijar una fecha y una hora. Ahora puedes comprar los productos elegibles en Headout.com y decidir si quieres visitar o disfrutar de la experiencia en cualquier fecha futura hasta el 31 de diciembre de 2021, según te resulte más conveniente. Además, todos los productos incluidos en esta opción tienen descuentos especiales. Una vez que estés listo para viajar y disfrutar de los productos que hayas comprado, puedes "usar" tu reserva eligiendo una fecha y hora específica a través de Headout.com.',
				},
				DATE_TIME: {
					QUESTION:
						'¿Cómo puedo comprar o usar la opción de "Reserva Flexible" en Headout.com? ¿Qué productos son elegibles para una "Reserva Flexible"? ',
					ANSWER:
						'Para aquellos productos elegibles en Headout.com, puedes seleccionar la opción de "Reserva Flexible" directamente en el sitio web. No tienes que seleccionar la fecha y hora de la visita de inmediato, puedes elegir cualquier fecha y hora según tu conveniencia.',
				},
				USAGE: {
					QUESTION:
						'¿Cuándo puedo usar la reserva que compré mediante la opción "Reserva Flexible"?',
					ANSWER:
						'Puedes usar tu reserva para cualquier fecha y hora después de 30 días contados a partir de la fecha de compra o después de la fecha de apertura del lugar, lo que suceda más tarde.',
				},
				CANCEL: {
					QUESTION:
						'¿Cuál es la política de cancelación de estas Reservas Flexibles?',
					ANSWER:
						'Las reservas realizadas mediante la opción "Reserva Flexible" no pueden ser modificadas ni canceladas.',
				},
			},
			BULLETS_POINT: {
				LIMITS: {
					QUESTION:
						'¿Hay alguna restricción o límite en la compra o uso de la opción "Reserva Flexible"? ',
					ANSWER: [
						'Cualquier cupón/código de descuento no será aplicable para las compras mediante la opción "Reserva Flexible".',
						'Los créditos Headout bonificados en tu cartera Headout no pueden ser usados para reservar/comprar ninguna experiencia mediante la opción "Reserva Flexible".',
						'Una vez que "uses" esta reserva, esto es, cuando elijas la fecha y hora para dicha reserva, no podrás modificar o cancelar la reserva. Las reservas ejercidas no serán elegibles para reembolso.',
					],
				},
				EXERCISE: {
					QUESTION: '¿Cómo puedo usar estas reservas?',
					ANSWER: [
						'Recibirás un comprobante de pago y un vale con tu reserva para la experiencia seleccionada una vez completado el pago con éxito.',
						'Una vez que el lugar o la experiencia seleccionada abra al público, recibirás un link por correo electrónico. Debes dar clic este link para seleccionar la fecha y hora preferida para tu experiencia, es decir, usar la reserva que compraste mediante la opción "Reserva Flexible". ',
						'Una vez que selecciones la fecha y la hora de tu preferencia y, por lo tanto, "uses" tu reserva, recibirás un voucher de confirmación con tus entradas por correo electrónico.',
						'Visita el lugar en la fecha y hora seleccionadas, ¡y disfruta de la experiencia que hayas elegido!',
					],
				},
			},
		},
		REGULAR_BOOKING: {
			HEADING: 'Reserva Ahora',
			SUB_TEXT:
				'Selecciona una fecha para hacer tu reserva. No podrás cambiar las fechas de tu reserva más tarde.',
		},
		LEARN_MORE: 'Conoce más',
		CONFIRMATION_PAGE: {
			BANNER:
				'Te enviaremos por correo electrónico un link para seleccionar la fecha y hora que elijas dentro de los próximos 30 días o después de que el lugar abra al público.',
			NEXT_STEPS: 'Los siguientes pasos',
			PITCH: {
				LINK: {
					HEADING:
						'Recibirás el link de tu reserva por correo electrónico, donde debes seleccionar la fecha y la hora que desees dentro de los próximos 30 días o cuando el lugar abra al público.',
				},
				TIMING: {
					HEADING: 'Selecciona la fecha y la hora que prefieras',
				},
				VISIT: {
					HEADING: 'Visita la atracción para la que hayas reservado',
				},
			},
		},
	},
	SAFE_EXPERIENCE: {
		HEADING: 'Estándares de Seguridad',
		SHORT_HEADING: 'Los mejores estándares de seguridad en vigor',
		MOBILE_HEADING: 'Experiencias Seguras en Headout',
		GENERAL_DESCRIPTION: {
			START: 'Headout ha lanzado la campaña',
			MID: 'Experiencias Seguras',
			END:
				'. Nos hemos dado a la tarea de verificar que las experiencias con esta insignia siguen los estándares de seguridad más estrictos, según las directrices de la OMS.',
		},
		CTA_TEXT: 'Estándares de Seguridad',
		EXPERIENCE_DESCRIPTION:
			'Se ha verificado que esta experiencia cumple con los estándares de seguridad más estrictos, conforme a las regulaciones locales y de la OMS.',
		FLAG_TEXT: 'Seguridad Verificada',
		MODAL: {
			HEADING_PRODUCT:
				'Los estándares de seguridad de esta experiencia han sido verificados por Headout',
			SUB_HEADING_PRODUCT:
				'Headout ha garantizado y verificado que esta experiencia cumple con los estándares sanitarios y de seguridad conforme a las directrices de la OMS. Todas las medidas adoptadas durante esta experiencia han sido verificadas, ¡y aquí te las explicamos!',
			HEADING: 'Experiencias Seguras en Headout',
			SUB_HEADING:
				'En Headout estamos trabajando de cerca con nuestros socios locales en todo el mundo para cumplir con los mejores estándares de seguridad, según las directrices de la OMS. Todas las medidas implementadas durante tu visita han sido verificadas y a continuación las podrás encontrar. Es hora de volver a disfrutar del mundo que nos rodea.',
			DETAILS: {
				SAFETY_MASK_DEFAULT: {
					HEADING:
						'Todos los participantes deben usar mascarillas por seguridad, ',
					DESCRIPTION:
						'Nuestros socios verificados con la insignia "Experiencia Segura" siguen las regulaciones locales sobre el uso de mascarillas. Si es obligatorio, todos los participantes y personal deberán llevar mascarilla. Tomarán todas las medidas posibles para asegurar tu comodidad y seguridad.',
				},
				SAFETY_MASK_STAFF: {
					HEADING:
						'Todo el personal debe usar mascarillas por seguridad',
					DESCRIPTION:
						'Todo el personal encargado de esta experiencia debe llevar mascarillas para asegurar que puedas tener toda la diversión, sin ninguna preocupación.',
				},
				SAFETY_MASK_GUEST: {
					HEADING:
						'Todos los participantes deben usar mascarillas por seguridad',
					DESCRIPTION:
						'El uso de mascarillas es obligatorio para todos los participantes en esta experiencia. Esto ayuda a que todos se diviertan con la máxima seguridad.',
				},
				SAFETY_MASK_BOTH: {
					HEADING: 'Todos deben usar mascarillas por seguridad',
					DESCRIPTION:
						'El uso de mascarillas es obligatorio tanto para los participantes como para el personal encargado de esta experiencia. Esto ayuda a que todos se diviertan, con la máxima seguridad y protección.',
				},
				SAFETY_TEMPERATURE_STAFF: {
					HEADING: 'Controles de temperatura en sitio',
					DESCRIPTION:
						'A todo el personal se les revisa la temperatura varias veces al día. Cualquier miembro de personal que supere el límite prescrito de temperatura corporal, no se le permite la entrada al sitio y se le pide que se quede en casa para recuperarse.',
				},
				SAFETY_TEMPERATURE_GUEST: {
					HEADING: 'Controles de temperatura en sitio',
					DESCRIPTION:
						'A todos los participantes se les revisará la temperatura corporal al comienzo de la experiencia para garantizar la seguridad de todos.',
				},
				SAFETY_TEMPERATURE_DEFAULT: {
					HEADING: 'Controles de temperatura en sitio',
					DESCRIPTION:
						'A todos los participantes se les revisará la temperatura corporal al comienzo de la experiencia para garantizar la seguridad de todos. A todos el personal se les revisa la temperatura varias veces al día.',
				},
				SAFETY_HANDWASH: {
					HEADING:
						'Instalaciones sanitarias y estaciones de aseo disponibles en sitio',
					DESCRIPTION:
						'Al ser verificada como Experiencia Segura, tendrás acceso a estaciones de aseo y saneamiento durante todo el tiempo de tu visita. No te preocupes, tu seguridad es primero. ',
				},
				SAFETY_CLEANED_EQUIPMENTS: {
					HEADING:
						'Todos los equipos y superficies son constantemente desinfectados',
					DESCRIPTION:
						'Todos los equipos disponibles durante tu experiencia se desinfectan minuciosamente después de cada uso. Siempre.',
				},
				SAFETY_CLEANED_VEHICLES: {
					HEADING:
						'Todos los vehículos son constantemente desinfectados',
					DESCRIPTION:
						'Todos los vehículos disponibles durante tu experiencia se desinfectan minuciosamente después de cada uso. Siempre',
				},
				SAFETY_CLEANED_DEFAULT: {
					HEADING:
						'Todos los equipos y superficies son constantemente desinfectados',
					DESCRIPTION:
						'Todos los equipos, vehículos y áreas de alto contacto se desinfectan minuciosamente después de cada uso. Sólo siéntate y disfruta de tu experiencia.',
				},
				SAFETY_TRAINED_STAFF: {
					HEADING:
						'El personal está capacitado según las directrices de la OMS',
					DESCRIPTION:
						'El personal encargado de tu experiencia está capacitado según las directrices de la OMS y equipado para hacer frente a cualquier emergencia que se presente.',
				},
				SAFETY_SOCIAL_DISTANCING_DEFAULT: {
					HEADING:
						'Las pautas de distanciamiento social se siguen en todo momento',
					DESCRIPTION:
						'Las pautas de distanciamiento social se cumplen en todo momento durante esta experiencia. Para aplicar estas reglas, puede haber restricciones de capacidad y límites de grupo en el sitio. Relájate y disfruta de tu visita.',
				},
				SAFETY_SOCIAL_DISTANCING: {
					HEADING:
						'Las pautas de distanciamiento social se siguen en todo momento',
					DESCRIPTION:
						'Las pautas de distanciamiento social se cumplen en todo momento durante esta experiencia.',
				},
				SAFETY_RESTRICTED_CAPACITY: {
					HEADING:
						'Las pautas de distanciamiento social se siguen en todo momento',
					DESCRIPTION:
						'Las pautas de distanciamiento social son aplicables en todo momento durante esta experiencia. Se han establecido restricciones de capacidad para asegurar el distanciamiento social.',
				},
				SAFETY_SOCIAL_DISTANCING_NO_GROUPS: {
					HEADING:
						'Las pautas de distanciamiento social se siguen en todo momento',
					DESCRIPTION:
						'Las pautas de distanciamiento social se cumplen en todo momento durante esta experiencia. Por lo tanto, no se permite el ingreso de grupos grandes en esta experiencia.',
				},
				SAFETY_RESTRICTED_CAPACITY_NO_GROUPS: {
					HEADING:
						'Las pautas de distanciamiento social se siguen en todo momento',
					DESCRIPTION:
						'Las pautas de distanciamiento social se cumplen en todo momento durante esta experiencia. Se han establecido restricciones de capacidad para asegurar el distanciamiento social. En el mismo sentido, no se permite el ingreso de grupos grandes en esta experiencia.',
				},
				SAFETY_CONTACTLESS: {
					HEADING:
						'Acceso sin ningún contacto y sin ningún contratiempo',
					DESCRIPTION:
						'Estamos en el 2021 y deberías poder disfrutar de tu experiencia sin tener que tocar nada ni a nadie. Con esta experiencia puedes hacerlo.',
				},
			},
			BATCH_DESCRIPTION:
				'Cualquier experiencia con esta insignia confirma que los estándares de seguridad han sido verificados por Headout.',
		},
	},
	CBB_BOOK_NOW: 'Reserva Ahora',
	REFERRAL_PAGE: {
		GET_INSPIRED_SECTION: {
			TITLE: '¡Inspírate con estas increíbles experiencias de Headout!',
			TITLE_MOBILE: 'Inspírate',
		},
		CITY_CARDS_SECTION: {
			TITLE: 'Encuentra experiencias de Headout en 14 ciudades',
		},
		BANNER: {
			BANNER_CENTER: {
				TITLE: {
					DEFAULT: 'Hola, ¡los {0} te están esperando!',
					OFFLINE:
						'Lo sentimos, nuestro programa de recomendaciones está actualmente suspendido. Volveremos pronto.',
				},
				SUB_TEXT: {
					DEFAULT:
						'Puedes usar tus Créditos para descubrir y reservar tours, actividades y experiencias increíbles.',
					OFFLINE:
						'Sin embargo, todavía puedes descubrir y reservar tours, actividades y experiencias increíbles.',
				},
			},
			BANNER_LEFT: {
				TITLE: 'Obtén {0} euros en Créditos Headout',
				SUB_TEXT_1: '¿Aún sin planes para el fin de semana?',
				SUB_TEXT_2: '¡Descubre nuevas aventuras alrededor del mundo!',
			},
			CUSTOMERS: {
				START: 'Más de 5 millones',
				END: 'de clientes',
			},
			EXPERIENCES: {
				START: 'Más de 10 mil',
				END: 'experiencias que descubrir',
			},
		},
		HEADOUT_DESCRIPTION: {
			TITLE: 'Headout es:',
			PITCH_1: {
				TEXT:
					'Una plataforma {0} utilizada por más de {1} personas al mes',
				SPECIAL_TEXT_0: 'segura y confiable',
				SPECIAL_TEXT_1: '100 mil',
			},
			PITCH_2: {
				TEXT: 'La mejor manera de {0}, pagando menos',
				SPECIAL_TEXT_0: 'divertirte',
			},
			PITCH_3: {
				TEXT:
					'El sitio donde los planes se hacen realidad, incluso en el {0}',
				SPECIAL_TEXT_0: 'último minuto',
			},
			PITCH_4: {
				TEXT: 'La forma de {0} más de {1} experiencias increíbles',
				SPECIAL_TEXT_0: 'descubrir',
				SPECIAL_TEXT_1: '10 mil',
			},
		},
		HEADOUT_REVIEW: {
			SECTION_TITLE: 'Lo que otros usuarios opinan',
			USER_REVIEWS: [
				{
					TITLE: 'Una increíble experiencia a un estupendo precio',
					CONTENT:
						'El conductor que nos llevó al desierto era extremadamente amigable y muy profesional. En general la pasamos genial, lo recomendaría a todos los que están de vacaciones en Dubai!',
				},
				{
					TITLE: 'Excelente servicio al cliente',
					CONTENT:
						'La representante de Headout estuvo ahí puntualmente a las 7:30 PM. Los asientos eran geniales. Todo salió perfecto de principio a fin! Definitivamente recomendaría Headout a todos mis amigos y familiares',
				},
				{
					TITLE: 'Vale mucho la pena!',
					CONTENT:
						'Estábamos haciendo fila en las catacumbas de París durante más de una hora y apenas se movió. Compramos las entradas de acceso sin filas con Headout mientras hacíamos fila, los recogimos en la calle y entramos. Nos ahorró mucho tiempo.',
				},
			],
		},
		REASONS_WHY: {
			SECTION_TITLE:
				'¿Aún no estás convencido? Estas son 3 razones más para que reserves con Headout',
			PRICE_GUARANTEE: {
				TITLE: 'El mejor precio garantizado',
				DESCRIPTION:
					'Disfruta de acceso exclusivo a los mejores precios, con disponibilidad de último minuto.',
			},
			EXPERIENCES: {
				TITLE: 'Experiencias exclusivas',
				DESCRIPTION:
					'Descubre los mejor de la ciudad, desde experiencias secretas hasta los sitios más populares.',
			},
			HELP: {
				TITLE: 'Centro de atención 24x7',
				DESCRIPTION:
					'¿Tiene alguna pregunta? Chatea en vivo con nuestros expertos locales en cualquier lugar, en cualquier momento.',
			},
		},
		REVIEW_CARD: {
			READ_MORE: 'Leer más',
		},
	},
	CITY_DROPDOWN: {
		DEFAULT_TEXT: '¿A dónde quieres ir?',
		SEARCH_BAR: 'Buscar experiencias',
		CAROUSEL_HEADING: 'Los mejores destinos',
	},
	CITY_SEARCH_PAGE: {
		HEADING: ' ¿A dónde quieres viajar?',
		SEARCH_INPUT_PLACEHOLDER: 'Encuentra tu próxima aventura aquí',
		CLOSE_CITIES: 'Destinos cerca de ti',
		ALL_LOCATION: 'Todos los destinos',
		RECENT_SEARCHES: 'Buscado recientemente',
		USE_MY_LOCATION: 'Utilizar tu ubicación',
		TOP_LOCATION: 'Los mejores destinos',
		EXPLORE_LOCATIONS: 'Explora todos nuestros destinos',
		DIGITAL_EXPERIENCES: {
			HEADING:
				'Lo sentimos, aún no tenemos experiencias en esta ciudad. Intenta buscar en algún otro destino o echa un vistazo a nuestras experiencias virtuales.',
			CTA: 'Descubre experiencias virtuales',
		},
		SEARCHING: 'Buscando...',
	},
	HOME_PAGE: {
		CITIES_HEADING: 'Ciudades más populares',
	},
	SELECT_OPTION: 'Selecciona una opción',
	PLEASE_SELECT: 'Por favor, selecciona una opción',
	DOWNLOAD_APPS: {
		TITLE: '¡El mundo en un solo clic!',
		SUB_HEADING:
			'Descarga la App de Headout para reservar tus entradas directamente en tu móvil y aprovechar las ofertas exclusivas. Todas las ventajas en un mismo lugar.',
	},
	ALL_CATEGORIES: 'Todas las categorías',
	META_DATA: {
		GENERIC: {
			TITLE: '',
			DESCRIPTION: `Descubre las mejores experiencias en {0}. Reserva entradas y tours para {1}. El mejor precio garantizado.`,
			CATEGORY_NAMES: `{0} y más`,
		},
		GENERIC_COLLECTIONS: {
			TITLE: ``,
			DESCRIPTION: `Explora las mejores cosas que hacer en {0} con Headout. {1}`,
		},
		CITIES_FEED: {
			TITLE: `Los 10 mejores tours, atracciones y actividades en {0} del {1} | Headout`,
			TITLE_SHORT: `Los 10 mejores tours, atracciones y actividades en {0} | Headout`,
			DESCRIPTION: `Descubre las mejores experiencias en {0} con Headout. Reserva tus entradas y tours en línea, al mejor precio garantizado, y disfruta de una experiencia sin complicaciones.`,
		},
		CATEGORY: {
			TITLE: '',
			DESCRIPTION: `Reserva en línea tus entradas y tours en {0} y ahorra tiempo y dinero. Encuentra toda la información de {0}, horarios, reseñas y fotos aquí.`,
		},
		COLLECTIONS: {
			TITLE:
				'La mejor selección en {0} | Entradas y tours con locales y entradas en Headout',
			DESCRIPTION: '',
		},
		HOMEPAGE: {
			TITLE:
				'Headout: descubre las mejores atracciones, actividades y eventos en tu ciudad',
			DESCRIPTION:
				'Explora y reserva las principales atracciones, visitas turísticas, eventos ' +
				'y cosas que hacer en tu ciudad. Consigue descuentos exclusivos y ' +
				'acceso prioritario con Headout.',
		},
	},

	FAQS: {
		PLACEHOLDERS: {
			HERE: 'aquí',
			CHAT: 'chatea',
			HOURS: 'horas',
			DAYS: 'dias',
			DUBAI_FRAME_TCKTS: 'entradas para Dubai Frame',
			IMG_FAST_TRACK: 'acceso prioritario a IMG Worlds of Adventure',
			IMG_UNLIMITED:
				'IMG Worlds of Adventure: acceso ilimitado a todas las atracciones',
			FAST_TRACK_ACCESS: 'entradas de acceso prioritario',
		},

		COMMON: {
			CANCELLATION: {
				QUESTION: '¿Puedo cancelar la reserva?',
			},
			CONFIRMATION_WHEN: {
				QUESTION: '¿Cuándo recibiré la confirmación de la reserva?',
				ANSWER: {
					INSTANT:
						'Tu reserva se confirmará instantáneamente y la tendrás en tu bandeja de entrada en un abrir y cerrar de ojos. Comprueba la bandeja de correo no deseado por si acaso.',
					NON_INSTANT:
						'Recibirás una confirmación de tu reserva por correo electrónico al instante. Las entradas se enviarán en un plazo de 2 horas sin falta. La entrega de entradas para esta experiencia todavía no es inmediata, pero estamos trabajando para mejorarlo.',
					HOURS_24_TO_48:
						'Recibirás el correo electrónico de confirmación del pago instantáneamente. Las entradas se enviarán en un plazo de 24 a 48 horas sin falta. La entrega de entradas para esta experiencia todavía no es inmediata, pero estamos trabajando para mejorarlo.',
				},
			},
			BOOKING_POLICY: {
				QUESTION: '¿Puedo realizar cambios en mi reserva a posteriori?',
				ANSWER: {
					STRICT:
						'No se pueden realizar cambios en esta reserva debido a una política de cambios estricta. Sin embargo, puedes chatear con nosotros {0} y te ayudaremos.',
					FLEXI:
						'Puedes realizar cambios en tu reserva hasta {0} {1} antes del comienzo de tu experiencia.',
				},
			},
			BOOKING_FEE: {
				QUESTION: '¿Por qué hay una tasa de reserva?',
				ANSWER:
					'La tasa incluye los costes de la reserva, las tasas de servicio y los gastos por procesamiento del pago. También cubre el servicio de atención al cliente 24x7 y todos los cargos establecidos por nuestros socios locales.',
			},
			TICKETS_CHILDREN: {
				QUESTION: '¿Hay entradas gratuitas para niños?',
				ANSWER:
					'Los niños menos de {0} no necesitan entrada y pueden entrar gratis.',
			},
			EXPERIENCE_DURATION: {
				QUESTION: '¿Cuánto dura mi experiencia?',
				ANSWER: {
					FIXED: 'Tu experiencia tiene una duración de {0} horas.',
					FLEXI: 'Puedes quedarte todo el tiempo que quieras.',
				},
			},
			CAN_BE_USED_BY_ANOTHER: {
				QUESTION:
					'¿Puede otra persona utilizar la entrada reservada a mi nombre?',
				ANSWER: {
					MAYBE:
						'La mayoría de nuestras entradas no son estrictamente nominales y pueden ser utilizadas por otra persona. Sin embargo, en algunas experiencias tendrás que mostrar una identificación válida con fotografía que coincida con el nombre en la entrada. Puedes comprobar esta información dentro de la sección "Mis entradas" en la página de la experiencia.',
					YES:
						'Sí, las entradas para {0} son tranferibles y puede utilizarlas otra persona. ', // {0} -> experience name
				},
			},
			UNABLE_TO_SELECT_MORE: {
				QUESTION: '¿Por qué no puedo seleccionar más entradas?',
				ANSWER:
					'Si no puedes seleccionar el número de entradas deseado para una franja horaria es porque no quedan plazas disponibles. Puedes intentar reservar otra franja horaria. Si quieres realizar una reserva para más de 10 personas, ponte en contacto con nosotros {0} y te ayudaremos.', // {0} -> 'here'
			},
			BOOKING_FOR_MULTIPLE: {
				QUESTION:
					'Estoy realizando una reserva para más de una persona y solo hay espacio para introducir el nombre de un viajero. ¿Habrá algún problema si todas las entradas están a mi nombre?',
				ANSWER:
					'Para la mayoría de nuestras experiencias solo son necesarios los datos del viajero principal. En el caso de que la visita requiera los datos de todos los viajeros, tendrás la opción de rellenar los datos de los demás.',
			},
			PAYMENT_MODES: {
				QUESTION:
					'¿Cuáles son las formas de pago aceptadas? ¿Es segura mi transacción?',
				ANSWER:
					'Puedes pagar con las principales tarjetas de crédito o débito o utilizando Apple Pay en la aplicación IOS. Todos los pagos son gestionados por el procesador de pagos más fiable. No tenemos acceso a los datos de su tarjeta. ¡Estás en buenas manos!',
			},
		},

		DEFAULT: {
			OPERATIONAL_HOURS: {
				QUESTION: '¿Cuál es el horario de funcionamiento del local?',
			},
			UNABLE_TO_SELECT_DATE: {
				QUESTION:
					'No puedo seleccionar la fecha deseada en el calendario. ¿Qué hago?',
				ANSWER:
					'Esto se debe a que esas fechas están agotadas o la experiencia está cerrada. Puedes elegir cualquier otra fecha disponible.',
			},
		},

		DUBAI_SAFARI_PARK: {
			CANCELLATION: {
				QUESTION: '¿Puedo cancelar la reserva?',
				ANSWER:
					'La reserva para el Dubai Safari Park no se puede cancelar, modificar ni reembolsar una vez confirmada.',
			},
			TICKETS_DIFFERENCE: {
				QUESTION:
					'¿Cuál es la diferencia entre los 4 paquetes ofertados para el parque Safari de Dubai?',
				ANSWER:
					"El paquete 'Admission' incluye la entrada a 3 pueblos diferentes, la granja infantil y el Wadi. El paquete 'Admission + Bus safari' también incluye un viaje en bus de 45 minutos y el paquete 'Admission + Live show' incluye además asientos reservados para el espectáculo en vivo. El paquete 'Admission + Bus safari + Live show' incluye todo lo anterior. ",
			},
			PERSONAL_CARS: {
				QUESTION:
					'¿Podemos conducir nuestros propios coches dentro del Safari Park? ¿Hay coches disponibles en el recinto?',
				ANSWER:
					'No, los vehículos personales no están permitidos dentro del Safari Park. En el recinto hay vehículos ecológicos y con energía solar para explorar el parque.',
			},
			FOOD_STALS: {
				QUESTION:
					'¿Hay puestos de comida en el Safari Park? ¿Podemos llevar nuestra propia comida?',
				ANSWER:
					'En el interior del parque hay varios restaurantes que ofrecen tentempiés y comidas. En el Dubai Safari Park no está permitida la comida externa, excepto la infantil.',
			},
			DATE_UNAVAILABLE: {
				QUESTION:
					'No puedo seleccionar la fecha deseada en el calendario. ¿Qué hago?',
				ANSWER:
					'Esto se debe a que esas fechas están agotadas. Puedes elegir cualquier otra fecha disponible.',
			},
			TICKETS_KIDS: {
				QUESTION: '¿Las entradas son gratis para niños?',
				ANSWER:
					'La entrada es gratuita para niños menores de 3 años. Para niños de 3 a 12 años hay entradas a precio reducido.',
			},
		},

		VATICAN_AND_CISTINE: {
			DISABLED: {
				QUESTION:
					'Soy una persona con discapacidad y tengo un acompañante. ¿Dónde puedo reservar mis entradas?',
				ANSWER:
					'Los visitantes con discapacidad no necesitan reservar entradas. Pueden entrar gratis presentando un certificado de discapacidad superior al 74%. El Vaticano permite también la entrada gratuita de un acompañante.',
			},
			SAINT_PETERS_BASILICA: {
				QUESTION:
					'¿Necesito una entrada adicional para entrar en la Basílica de San Pedro?',
				ANSWER:
					'La entrada a la Basílica de San Pedro es gratuita, pero si no quieres hacer colas, puedes comprar las entradas {0}.', // {0} -> here
			},
		},

		DUBAI_FRAME: {
			VALIDITY: {
				QUESTION: '¿Cuál es el periodo de validez de las entradas?',
				ANSWER:
					'Las {0} son válidas durante 6 meses desde la fecha de la reserva.', // {0} -> Dubai Frame Tickets
			},
			DATE_UNAVAILABLE: {
				QUESTION:
					'No puedo seleccionar la fecha deseada en el calendario. ¿Qué hago?',
				ANSWER:
					'Esto se debe probablemente a que la experiencia está agotada o cerrada en esas fechas. Puedes elegir cualquier otra fecha disponible. Si realmente necesitas una fecha específica que no está disponible, {0} con nosotros.', // {0} -> chat
			},
		},

		BURJ: {
			RESCHEDULE: {
				QUESTION:
					'¿Puedo entrar en el recinto después de la franja horaria seleccionada?',
				ANSWER:
					'Estas entradas tienen un horario estricto. Los visitantes deben llegar 15 minutos antes de la hora de inicio.',
			},
			PASSPORT: {
				QUESTION:
					'¿Es necesario mostrar el pasaporte para entrar en el Burj Khalifa?',
				ANSWER:
					'Tienes que mostrar un documento de identidad válido con fotografía, como el pasaporte o el permiso de conducir, para su verificación.',
			},
		},

		IMG: {
			TOURISTS_OR_RESIDENTS: {
				QUESTION:
					'¿Las entradas son válidas para turistas o solo para residentes?',
				ANSWER:
					'Estas entradas son válidas tanto para residentes como para no residentes o turistas.',
			},
			RIDES: {
				QUESTION:
					'¿La entrada incluye todas las atracciones del interior?',
				ANSWER: [
					'Puedes escoger entre las siguientes experiencias:',
					"a) El {0} te permite escoger entre entradas '3 Shot Fast Track' (acceso sin colas a tres atracciones), 'Ultimate Fast Track' (acceso sin colas a 22 atracciones) o 'Ultimate Fast Track+1 Shot Haunted House' (acceso sin colas a todas las atracciones, incluyendo una visita a la Casa Encantada).", // {0} -> IMG Worlds of Adventure Fast Track Access
					'b) El {0} te permite acceder a las 22 atracciones del recinto.', // {0} -> IMG Worlds of Adventure: Unlimited Access to All Rides
				],
			},
			FAST_TRACK_ACCESS: {
				QUESTION:
					'¿Qué son las entradas Fast Track? ¿Proporcionan acceso prioritario dentro del recinto o a todas las atracciones dentro del recinto?',
				ANSWER: 'Las {0} ofrecen acceso rápido a las atracciones.', // (0} -> Fast track access tickets
			},
			REDUCED_PRICE: {
				QUESTION:
					'¿Hay entradas a precio reducido para padres o cuidadores que no quieran montar en las atracciones?',
				ANSWER:
					'No disponemos de entradas adicionales o de precio reducido para padres o cuidadores.',
			},
			ENTRY_CHILDREN: {
				QUESTION: '¿La entrada es gratuita para los niños?',
				ANSWER:
					'Los niños de hasta 1,05 metros de altura pueden entrar gratis y no necesitan entradas.',
			},
		},

		GARDENS_BY_THE_BAY: {
			TIME_SLOTS: {
				QUESTION:
					'¿Es necesario reservar una franja horaria para acceder al recinto?',
				ANSWER:
					'Sí, tienes que seleccionar una fecha y hora determinadas al hacer la reserva.',
			},
			WHAT_IF_RAIN: {
				QUESTION:
					'¿Qué pasa si llueve? ¿Podré cambiar la fecha de la visita u obtener un reembolso a pesar de la estricta política de cancelación?',
				ANSWER:
					'Si el recinto cierra por la lluvia, te devolveremos el importe íntegro. Si está operativo, nos atendremos a la política de cancelación.',
			},
		},

		GARDEN_GLOW: {
			AGE_LIMIT: {
				QUESTION: '¿Los niños también tienen que pagar entrada?',
				ANSWER:
					'Los niños menores de 3 años pueden entrar gratis y no necesitan entrada. ',
			},
			VALIDITY: {
				QUESTION: '¿Cuál es el periodo de validez de estas entradas?',
				ANSWER:
					'Las entradas enviadas tienen una validez prolongada y mencionarán la fecha exacta hasta la que pueden ser utilizadas.',
			},
			CARRY_FOOD: {
				QUESTION: '¿Podemos traer comida al parque?',
				ANSWER:
					'No está permitido introducir alimentos ni bebidas en el jardín.',
			},
		},

		FLORAL_FANTASY: {
			AGE_LIMIT: {
				QUESTION: '¿Los niños también tienen que pagar entrada?',
				ANSWER:
					'Los niños menores de 3 años pueden entrar gratis y no necesitan entrada. Los niños entre 3 y 12 años de edad tienen un descuento en la entrada.',
			},
			TIME_SLOTS: {
				QUESTION:
					'¿Hay que reservar una franja horaria para entrar al recinto?',
				ANSWER:
					'Sí, tienes que seleccionar una franja horaria al hacer la reserva.',
			},
			WHAT_IF_RAIN: {
				QUESTION:
					'¿Qué pasa si llueve? ¿Podré modificar la fecha de la visita u obtener un reembolso a pesar de la estricta política de cancelación?',
				ANSWER:
					'Si el recinto cierra por la lluvia, te devolveremos el importe íntegro. Si está operativo, nos atendremos a la política de cancelación.',
			},
		},

		PHILLIP_ISLAND_NATURE_PARK: {
			OPERATIONAL_HOURS: {
				QUESTION: '¿Cuál es el horario de funcionamiento del recinto?',
				ANSWER:
					'Haz clic {0} para ver el calendario de horarios de llegada de los pingüinos con los horarios estimados de llegada de los pingüinos a lo largo del año.', // {0} -> here
			},
			ARRIVAL_BEFORE_EXP: {
				QUESTION:
					'¿De cuánto tiempo disponemos antes de la experiencia para llegar al recinto?',
				ANSWER: [
					'La hora de llegada depende del tipo de entrada adquirida:',
					'Entrada General Viewing- Debes planear llegar al menos 1 hora antes de la hora de llegada de los pingüinos.',
					'Entrada Penguins Plus- Debes planear llegar al menos 1 hora antes de la hora de llegada de los pingüinos.',
					'Underground Viewing- Debes planear llegar al menos 30 minutos antes de la hora de llegada de los pingüinos.',
					'Visita guiada con guardas- Todas las visitas tienen una hora de salida específica, por favor, comprueba tu entrada.',
				],
			},
			EXPERIENCE_DURATION: {
				QUESTION: '¿Cuánto dura mi experiencia?',
				ANSWER:
					'La duración oficial del desfile de pingüinos es de 50 minutos.',
			},
			TICKETS_CHILDREN: {
				QUESTION: '¿Las entradas son gratuitas para los niños?',
				ANSWER:
					'Las entradas son gratuitas para los niños menores de 3 años, pero hay que seleccionar entradas infantiles para ellos al hacer la reserva.',
			},
			CAN_BE_USED_BY_ANOTHER: {
				QUESTION:
					'¿Puede otra persona utilizar la entrada reservada a mi nombre?',
				ANSWER:
					'Estas entradas no pueden ser utilizadas por otra persona. Si has reservado para alguien más, te pedimos por favor que especifiques su nombre y datos al hacer la reserva.',
			},
		},
	},

	CANCELLATION_INSURANCE_SECTION: {
		HEADING:
			'Escoge cancelación gratuita para obtener un reembolso completo hasta las {0} del {1} {2} {3}',
		HEADING_WITHOUT_DATE:
			'Escoge cancelación gratuita para obtener un reembolso completo',
		CHECKBOX: 'Cancelación flexible',
	},
	PAYMENT_METHOD: {
		CARD: 'Tarjeta de crédito o débito',
		IDEAL_CHECKOUT: 'iDEAL',
	},
};
