import { JA as JA_AQUA } from '@headout/aqua/src/constants/labels/japanese';

export const JA = {
	...JA_AQUA,
	OR: '又は',
	/* ************* City Page *************** */
	CTP_CFP_NOT_IN_YOUR_CITY: 'ご希望の体験は無い？',
	CTP_CFP_FRET_NOT: '心配しないで、もっと多くのオプションがあります',
	CTP_CFP_BESTSELLERS: {
		title: '人氣体験',
		description: '今すぐ人気のある体験を閱覽',
	},
	CTP_CFP_COLLECTIONS: {
		title: 'コレクション',
		description: 'テーマから探す',
	},
	CTP_CFP_TOP_TEN_EXP: 'トップテン体験',
	CTP_CFP_TOP_EXP_IN_CITY: {
		title: '{0}での最高体験',
		description: 'オススメ体験',
	},
	CTP_CFP_THIS_WEEK_ONLY: '今週のみ',
	CTP_CFP_HEADOUT_PICKS: {
		title: 'Headoutおすすめ',
		description: 'オススメ体験',
	},
	CTP_STAY_AT_HOME_GIFT: {
		title: 'The Perfect Stay-At-Home Gift',
		description:
			'Looking for a perfect gift for your loved ones that is equal part awesome, easy to buy and safe? You are welcome.',
		CTA: "Let's Go",
	},
	/* ************* Tourlist Page *************** */

	// mobile categoryPage.jsx, image - https://imgur.com/MKkLkKK.jpg
	CP_SORT_POPULARITY: '人気順',
	CP_OUR_RECOMMENDATION: 'おすすめ',
	CP_PRICE_LOW_HIGH: '安い順',
	CP_PRICE_HIGH_LOW: '高い順',

	// mobile expandedCategoryPage.jsx
	CPEX_TITLE: '決められない？おすすめリストから選ぶ',
	CPEX_VIEW_ALL: 'すべての体験',
	// filters.jsx , image - https://imgur.com/YOtHkS2.jpg
	CPF_TITLE: '絞込み',
	CPF_SORT_BY: '並べ替え',
	CPF_PRICE_RANGE: '料金',
	CPF_EVENT_TIME: '参加時間',
	CPF_EVENT_DATE: '参加日',
	CPF_CTA: '検索',
	CPF_RESET: '条件をクリア',

	// timeFilters.jsx, image - https://imgur.com/eMd94jf.jpg
	CPTF_MORNING: '午前',
	CPTF_NOON: '午後',
	CPTF_EVE: '夜',
	CPTF_NIGHT: '深夜',

	// Mobile Sticky Footer, image - https://imgur.com/jgvZWiO.jpg
	STICKY_FOOTER: {
		HEADING: {
			PROFILE: '会員情報',
			CITIES: '行先',
			EXPLORE: '検索',
			COLLECTIONS: 'お気に入り',
			SEARCH: '検索',
			HELP: 'ヘルプ',
			MORE: '続きを読む',
			ACCOUNT: 'アカウント',
		},
	},
	CFP_OUR_COLLECTIONS: 'コレクション',
	CT_HEADER: 'ヒット行先',

	/* ************* Product Page *************** */
	// bookButtonCard.jsx
	BBC_FROM: 'から',
	BBC_BEST_DISCOUNT: '{0}%までの的割引',
	BBC_CTA_SELECT_DATE: '日付を選択',
	BBC_CTA_PICK_DATE: '日付を選択',
	BBC_BEST_PRICE: '最安値保証',
	BBC_CASHBACK_INFO:
		'ご予約に成功した場合、キャッシュバックを獲得する。 ' +
		'キャッシュバックは自動的にポイントとしてHeadoutアカウントに入金され,今後の予約にご利用できます',
	BBC_LOGIN_INFO:
		'{0}キャッシュバックを獲得するため、Headoutログインする必要があります。' +
		' このポイントは、Headoutで今後の予約に使用できます',
	ONLINE: 'Online',

	// contentBookButton.jsx
	CBB_CHECK_AVAIL: '空き状況を確認する',
	CBB_CTA: '検査する',

	// supportcard.jsx, PPSC , pp-> Product page
	PPSC_CONTACT_TITLE: 'お問合せ',
	PPSC_CONTACT_DESC: '24/7サポート',

	// headoutPitch.jsx, PPHP
	PPHP_PITCH_1: '毎月10万人以上が利用する信頼できるプラットフォーム',
	PPHP_PITCH_2: '最安値保証と即予約確定あり',
	PPHP_PITCH_3: '1万以上の体験を探索する',
	PPHP_PITCH_4: '確認済みのレビューとプロの写真を閲覧する',

	// productRating.jsx, PPPR,
	PPPR_SEE_TOP: 'トップ体験談を読む',
	RATINGS: { singular: '採点', plural: '採点' },

	// productPageDescriptors.jsx, PPD
	MOBILE_TICKET: '携帯にチケットを表示する',
	PPD_HOTEL_PICKUP: 'ホテル送迎',
	PPD_INSTANT_CONFIRMATION: '即予約確定',
	PPD_SKIP_LINE: '列を作らず、時間を節約する',
	PPD_FLEXI_DATE: 'フレキシブル旅行日程',
	FLEXIBLE_DURATION: 'フレキシブル訪問時間',
	PPD_FREE_CANCEL: 'キャンセル無料',
	GET_CASHBACK: '最大{0}キャッシュバック',

	// productPage.jsx, PP
	PP_HEADING_HIGHLIGHTS: 'ハイライト',
	PP_HEADING_INCLUSIONS: '含まれるもの',
	PP_HEADING_EXCLUSIONS: '含まないもの',
	PP_HEADING_ADD_INFO: 'ご注意',
	PP_HEADING_SIMILAR_PROD: '他の関連体験',
	PP_HEADING_MY_TICKETS: 'チケット',
	PP_HEADING_WHERE: '場所',
	PP_LABEL_VIEW_GMAP: 'googleマップで閲覧する',
	PP_TRENDING: 'ヒット',

	// readMoreBox.jsx, PPRM
	PPRM_READ_MORE: '+ 続きを読む',

	// reviewSection.jsx, image - https://imgur.com/bQPs06G.jpg
	PPRS_RATINGS_AND_REVIEWS: '採点とレビュー',
	PPRS_REVIEWS_WITH_COUNT: '採点とレビュー ({0})',
	PPPR_SHOW_MORE_CTA: '他のレビュー',
	PPPR_OUT_OF_5: '1から5の間で選びます',
	RATING_LEVEL: {
		5: '素晴らしい',
		4: '良い',
		3: '一般',
		2: 'よくない',
		1: '悪い',
	},
	PPPR_LOAD_MORE: '他のレビュー',

	// productBottomTrsutInfo.jsx PBTI
	PBTI_TITLE_1: '100％安全なお支払い',
	PBTI_TITLE_2: '信頼のお支払い',
	PBTI_TITLE_3: 'お問合せ',
	PBTI_TITLE_4: 'いつでも予約できる',
	PBTI_DESC_1: 'ほとんどのクレジットカードとデビットカードを受け入れ',
	PBTI_DESC_2: '100％安全なお支払いと最安値保証',
	PBTI_DESC_3:
		'24時間対応のグローバルサポートとライブチャットするか,よくある質問を閲覧する',
	PBTI_DESC_4: 'アプリをダウンロードする',

	// missingAnyInfo.jsx
	YES: 'はい',
	NO: 'いいえ',
	PPMI_MISSING_ANY_INFO: '情報が足りない？',
	PPMO_LET_US_KNOW: '知りたいことをHeadoutヘルプセンターと連絡する',

	// common
	VP_SEAT: { singular: 'シート', plural: 'シート' },
	VP_UNDO: '撤回',
	VP_SEAT_REMOVED: '削除した',
	// image - https://imgur.com/AFMdJpF.jpg
	// selectScreen.jsx
	VP_TITLE_DATE: '開催日',
	VP_TITLE_SELECT_DATE: '体験日',
	VP_TITLE_TIME: '開始時間',
	VP_TITLE_SHOWTIME: 'ショータイム',
	VP_TITLE_SELECT_TIME: '開始時間',
	VP_TITLE_SELECT_PREFERENCE: 'お好みを選択する',
	VP_YOUR_STARTING_TIME: '開始時間',
	//productMainSelect.jsx
	VP_TICKET_UNAVAILABLE: {
		normal: 'チケットは利用できません ',
		withDate: 'チケットは{0}でご利用できません',
	},
	// dateButton.jsx
	VPDB_TODAY: '今日',
	VPDB_TOM: '明日',
	// timeSelector.jsx
	VPTS_SHOW_TIME: 'ショータイム：',
	// seatmapSeatsColumn.jsx
	VPSM_SEATS: 'シート',
	VPSM_YOUR_SEATS: 'シートを選択する',
	VPSM_SEATS_SELECTED: {
		SINGLE: '{0}座席を選択しました',
		PLURAL: '{0}座席を選択しました}',
	},
	VPSM_LOADING_SEATS: '座席を読み込んでいます...',
	VPSM_SELECT_SEATS: '座席表で座席を選択してください',
	VPSM_SEAT_ADDED: 'シートを選択しました',
	VPSM_SEAT_REMOVED: 'シートが削除されました',
	VPSM_SEAT_SOLD_OUT: '席は売り切れです。別の日時をお試しください。',
	VPSM_ISI: 'ご希望な区間で、最適な位置を自動的に選択する。',
	// horizontalDateList.jsx
	HORIZONTAL_DATE_LIST: {
		MORE_DATES: '他の日付',
		FOOTNOTE: '*{0}にすべての価格',
		WHICH_DAY: 'どの日?',
	},
	// timeListItem.jsx
	VPTLI_ENTER_INFO: '営業時間内いつでも入場できる',

	// priceInfo.jsx
	VPPI_DISCOUNT: '{0}%オフ',

	// tourItem.jsx
	VPVI_TICKETS_LEFT: '{0}残り',
	VPVI_TICKET_LEFT: 'チケットは1枚しか残っていません',
	VPVI_SELLING_FAST: '売り切れ必至',
	VPVI_NEXT_AVAIL: '別の受付可能日',
	VPVI_FLEX_ENTRY: 'フレキシブル入場',
	VPVI_FREE_AUDIOGUIDE: 'Free audio guide',

	// tourUtils.js
	VPVD_FIXED: '期間： {0}',
	VPVD_FIX_FLEXI: '期間：フレキシブル',
	VPVD_FLEXI_FLEXI: '期間： 任意の期間',
	VPVS_STARTS: '開始時間： {0}',
	VPVS_CLOSES: '終了時間： {0}',
	VPVS_CLOSES_AT: '終了時間： {0}',
	VPVS_OPERATING_HOURS: '運営期間：\n{0} - {1}',

	// fromPrice.jsx
	SAVE_PERCENT: '{0}%割引',
	SAVE_UPTO_PERCENT: '最大{0}%割引',

	// bottomBar.jsx
	NEXT: '次へ',
	/* ************** Booking Page ******************* */
	// orderCard.jsx
	BPOC_STATUS: {
		PENDING: {
			bookingProcessStatus: '予約中...',
			statusText: 'チケットはメールに送信されました',
		},
		COMPLETED: {
			bookingProcessStatus: '予約が処理されました',
			statusText: 'チケットはメールに送信されました',
		},
		CANCELLED: {
			bookingProcessStatus: '返金済み',
			statusText: '予約はキャンセルされました！',
		},
	},
	BPOC_VIEW_RESERVATION: '予約を見る',
	// orderStatusSection.jsx
	BPOS_PAYMENT_CONFIRMED: 'お支払い確認済み',
	BPOS_PAYMENT_UNCAPTURED: {
		STATUS: '保留中の支払いを確認する',
		DESCRIPTION: 'お支払いはまだ確認されていません',
	},

	/* ************** Previous Reservation Details ******************* */
	// orderDetails.jsx
	ORDER_DETAILS_HEADERS: {
		DATE: '予約日付',
		CONTACT: '連絡先',
		SENT: 'チケットはを{0}に送りました',
		WILL_BE_SENT: 'チケットはを{0}に送ります',
		LOCATION: '体験場所',
		PAYMENT: 'お支払い方法',
	},

	/* ************** Checkout Page ******************* */
	CP_PERSON_TYPES: {
		ADULT: { singular: '大人', plural: '大人' },
		CHILD: { singular: '小人', plural: '小人' },
		YOUTH: { singular: '青年', plural: '青年' },
		INFANT: { singular: '幼児', plural: '幼児' },
		SENIOR: { singular: '老人', plural: '老人' },
		STUDENT: { singular: '学生', plural: '学生' },
		MILITARY: { singular: '軍人', plural: '軍人' },
		MALE: { singular: '男性', plural: '男性' },
		FEMALE: { singular: '女性', plural: '女性' },
		COUPLE: { singular: 'カップル', plural: 'カップル' },
		GENERAL: { singular: '一般', plural: '一般' },
		EUR_STUDENT: { singular: 'EU学生', plural: 'EU学生' },
		NON_EUR_STUDENT: {
			singular: '非EU学生',
			plural: '非EU学生',
		},
		EUR_CHILD: { singular: 'EU小人', plural: 'EU小人' },
		EUR_ADULT: { singular: 'EU大人', plural: 'EU大人' },
		NON_EUR_CHILD: { singular: '非EU小人', plural: '非EU小人' },
		NON_EUR_ADULT: { singular: '非EU大人', plural: '非EU大人' },
		FAMILY: { singular: '家庭', plural: '家庭' },
	},
	CP_ABOVE_X_YEAR: '{0}歳以上',
	CP_X_TO_Y_YEAR: '{0}歳から{1}歳まで',
	CP_UNDER_X_YEAR: '{0}歳以下',
	CP_BREAKUP_SECTION_TYPES: {
		CASHBACK: {
			GUEST: '{0}キャッシュバックを受け取る',
		},
		COUPON_DISCOUNT: 'クーポン割引',
		DISCOUNT: '割引',
		WALLET: 'ポイント',
		FEES: '費用',
	},
	CP_FEES_DESC: 'ダミーテキスト',
	CP_SELECT_NUMBER_OF_TIX: 'チケット数',
	CP_ANY_AGE: 'すべての年齢',
	CP_VALIDATION_TEXT: {
		SINGULAR:
			'ご予約を継続するため、少なくとも1つのチケットを選択してください.',
		PLURAL: 'Please select at least {0} tickets to continue',
	},
	CP_USER_DETAILS_FORM: '旅行者の詳細',
	CP_SUBTEXT_DETAILS_FORM: '他の参加者の詳細',
	CP_CONFIRM_BOOKING: '予約を確認',
	CP_CTA: '最後へ',

	// bookingSummaryCard.jsx
	CP_RECEIVE_CASHBACK: '{0}のキャッシュバックを獲得',
	CP_CASHBACK_DESCRIPTION: {
		line1: 'この経験にキャッシュバックをオファーする',
		line2: 'キャッシュバックは自動的にHeadoutアカウントに入金され、Headoutで今後の予約に使用できます。',
		line3: 'キャッシュバックを利用するにはログインする必要があります。',
	},
	CP_BILLABLE: {
		CURRENCY: 'カードに{0}で請求されます',
		DESCRIPTION:
			'ここに示した価格は現在のレートに基づく{0}で表します。カードに{1}で請求されます。',
	},
	CP_TOTAL_PAYABLE: '合計',

	// trustIcons.jsx, image- https://imgur.com/K0tyAht.jpg
	CPTI_ENCRYPTION: '256ビット暗号化',
	CPTI_BEST_PRICE: '最安値保証',
	CPTI_SUPPORT: '24時間年中無休サポート',
	CPTI_GENUINE: '本物の体験',

	//checkoutDetailsComponent.jx
	CPCD_PROMO_CODE_APPLIED: 'プロモーションコードが利用されました',
	// press.jsx , image- https://imgur.com/K0tyAht.jpg
	CPPT_ENTRIES: [
		{
			title: 'アップル',
			description: '2016年最高の観光アプリに選ばれました',
		},
		{
			title: 'CNNファイナンス ',
			description: '当日予約可能のGo-toアプリ。',
		},
		{
			title: 'テクノロジー',
			description:
				'ポケットに入られるコンシェルジュサービスがある旅行アプリ',
		},
	],

	// promoCode.jsx
	CPPC_HAVE_COUPON: 'プロモーションコードをある？',
	CPPC_ENTER_PROMO: 'プロモーションコードを入力する',
	CPPC_COUPON_CODE_COPIES: 'プロモーションコードをコピーしました',
	CPPC_COPY_CODE: 'コードをコピーする',
	CPPC_COPY_DISCOUNT_CODE: '割引コードをコピーする',
	CPPC_TAP_TO_CODE: 'クリックしてコピーする',
	CPPC_USE_CODE: {
		withTitle: '決済時{0}はコード{1}を使用する',
		withoutTitle: '決済時コード<strong>{0}</strong>を使用する',
	},
	CPPC_USE_CODE_CHECKOUT: {
		WITH_TITLE: '決済時{0}はコード{1}を使用する',
		WITHOUT_TITLE: '決済時コード<strong>{0}</strong>を使用する',
	},
	CPPC_USE_CODE_DISCOUNT: {
		WITH_TITLE: '割引するように{0}は{1} コードを使用する.',
		WITHOUT_TITLE: '割引するように <strong>{0}</strong> コードを使用する',
	},
	CPPC_APPLY: '適用',
	CPPC_HURRY_OFFER_ENDS_IN: 'オファーは{1}に終了するので、お急ぎください',
	CPPC_HURRY_LIMITED_TIME: '期間限定オファーですので、お急ぎください',
	CPPC_LOGIN_BUTTON: 'Facebookに進んでクーポンを適用する',
	CPPC_DISCOUNT_CASHBACK_APPLIED:
		'{0}を適用しました。 {1}を節約し,また{2}追加のキャッシュバックを受け取ります',
	CPPC_DISCOUNT_APPLIED: '{0}を利用し、{1}を節約しました',
	CPPC_CASHBACK_APPLIED:
		'{0}を利用し、{1}追加のキャッシュバックを受け取ります',

	CPUD_YOUR_DETAILS: 'ゲストの詳細を入力してください',
	CPUD_ENTER_DETAILS: 'ゲストの詳細を入力してください',
	CPUD_EMAIL: {
		description: 'ご予約詳細はこちらに送信されます',
		confirmationLabel: 'メールアドレスをご確認してください',
		confirmationError: 'メールアドレスが一致しません',
	},
	CPUD_YOUR_TICKETS_SENT_HERE: 'ご予約詳細はこちらに送信されます',
	CPUD_MENTION_COUNTRY: '国コードを入力してください',
	CPUD_ERROR_NAME: '有効な氏名を入力してください',
	CPUD_ERROR_EMAIL: '有効なメールアドレスを入力してください',
	CPUD_DROPDOWN_HELP: 'オプションを検索または選択してください',
	CPUD_NAME_HELPER_TEXT: 'IDの名前と同じ',
	PMPCMN_ADD_PMPCMN_FULL_NAME: '氏名を追加',
	CPUD_ERROR_WEIGHT: '有効な体重を入力してください',
	CPUD_ERROR_MAX_PAX: 'このツアーには最大{0}人が参加できます',
	CPUD_ENTER_CREDIT_CARD_EROR: 'カードに印刷されている名前を追加',
	CPUD_ENTER_VALID_CARD: '有効カードを入力してください',
	CPUD_MIN_CVV_ERROR: '三つの文字以上が必要です',
	CPUD_EXPIRED_CARD_ERROR:
		'このカードは有効期限が切れています。別のカードをお試しください',

	CPCF_PHONE: {
		displayname: '電話番号',
		prompt: '国家番号を入力してください',
	},
	CPCF_FIRST_NAME: { displayname: '名', prompt: '' },
	CPCF_LAST_NAME: { displayname: '氏', prompt: '' },

	//checkoutScreen.jsx
	CPPM_CONTEXT_ERROR_BOARD: {
		title: 'まずい，このスロット/価格はもう有効できません',
		description: 'この経験は大人気そうです、 もう一度予約してみませんか？',
		ctxtext: 'もう一度予約する',
	},

	/* ***************** Checkout Page ************** */
	PMPCMN_RATING: '{1}顧客による{0}星評価',
	PMPCMN_FREE_CANCELLATION: '24時間までの無料キャンセル',
	PMPCMN_ENTER_PAYMENT_DETAILS: '支払い詳細を入力する',
	PMPCMN_BOOK_TEXT: '友達の予約？ 詳細を入力してください',
	GUESTS: 'ゲスト',
	PMPCMN_WALLET_USED: '使用済みの財布金額',
	PMPCMN_ENTER_DETAILS: '詳細を入力してください',
	PMPCMN_NO_TICKETS_ERROR:
		'ご予約を継続するため、少なくとも1つのチケットを選択してください.',
	PMPCMN_NO_TICKETS_MESSAGE: 'チケットが選択されていません',
	PMPCMN_CONFIRM_EMAIL: 'メールを確認する',
	PMPCMN_VERIFY_EMAIL_ERROR: 'エラー！ メールIDが一致しません',
	PMPCMN_PHONE_NO_ERROR: '有効な携帯電話番号を追加する',
	PMPCMN_FULL_NAME: 'フルネーム',
	PMPCMN_CARD_SECURE_TEXT:
		'カードの詳細は2048ビットSSL暗号化を使用して保護されています。',
	CPUD_EMAIL_HELPER_TEXT: 'ここにチケットを送信します',
	PHONE_HELPER_TEXT: {
		DEFAULT: 'こちらから更新についての連絡する場合があります',
		WHATSAPP: 'We may reach out for booking updates here over SMS/Whatsapp',
	},
	CPUD_ERROR_PHONE: '有効な電話番号を入力してください',

	PMPCMN_PAYMENT_DETAILS: 'お支払い詳細を追加する',
	PMPCMN_LIKELY_TO_SELL_OUT: '売り切れそうです',
	PMPCMN_TERMS_1:
		'[{0}]をクリックすると、ツアーサービスに同意することになります',
	PMPCMN_TERMS_2: '一般条項',
	PMPCMN_TERMS_3: 'および ',
	PMPCMN_TERMS_4: 'プライバシー政策',
	PMPCMN_PAY_PRICE: '支払い {0}',
	PMP_TRUST_ENCRYPTION:
		'機密カードの詳細は、SSLを使用して暗号化されてから、安全な決済サービス提供者に送信されます。',
	PMP_HEADOUT_PROMISE: {
		title: 'Headout承诺',
		description:
			'Headoutでは、いつでも質の高い体験、最も安い価格、最適な顧客体験を保証します。',
	},
	PMP_CTA_CONFIRM: '{0} | 確認',

	// paymentCardComponent.jsx
	PMP_CARD_NUMBER: {
		title: 'カード番号',
		hint: 'カード番号を入力してください',
	},
	PMP_CARD_EXPIRY: { title: '期限切れ', hint: '月/年' },
	PMP_CARD_CVV: { title: 'CVV', hint: '' },
	PMP_HOLDER_NAME: {
		title: 'カード保持者の名前',
		hint: 'カード保持者の名前を入力してください',
	},
	PAYMENT_CARD: {
		ERROR: {
			INCOMPLETE: '不完全',
			EXPIRED: '期限切れ',
		},
	},

	/* ********** Confirmation Page ******************* */
	// common
	BOOKING_ID: '予約ID',
	CNFCM_THIS_IS_NOT_FINAL_TICKET:
		'これは最終チケットではありません。 最終確認メールが届きます',
	CNFCM_SHARE_EXPERIENCE: 'この体験を共有する',
	CNFCM_SHARE: {
		FB: 'Facebookで共有する',
		TWITTER: 'Twitterで共有する',
		EMAIL: 'メールで共有する',
	},
	// addTocalender.jsx
	CNF_ADD_TO_CALENDER: 'カレンダーに追加する',
	CNF_ADD_TO_GOOGLE_CALENDER: 'Googleカレンダーに追加する',
	CNF_ADD_TO_I_CALENDER: 'iCalendarに追加する',
	// askForLogin.jsx
	CNF_CONTINUE: {
		TITLE: {
			FACEBOOK: 'Facebookで登録して継続する',
			GOOGLE: 'Googleで登録して継続する',
			APPLE: 'Appleで登録して継続する',
			EMAIL: 'メールで登録して継続する',
		},
		DESCRIPTION:
			'注文状況、ウィッシュリスト、さらに多くの追加キャッシュバックにアクセスする',
	},
	// headerLoginBox.jsx
	HEADER_LOGIN_BOX: {
		WHY_JOIN_HEADOUT: '何故Headoutに参加するのか?',
		LOGIN_PITCH_1: '会員のみの旅行体験や割引を獲得する',
		LOGIN_PITCH_2:
			'見逃さないように自分のメッセージのアラームや希望リストを作成する',
		LOGIN_PITCH_3: '個人化推薦を受け、より早く決済する',
	},
	// seatmapConfirmation.jsx
	CNFSM_YOU_GOT_CASHBACK: 'おめでとう!{0}キャッシュバックを取得します。',
	// cashbackMissed.jsx
	JUST_MISSED_CASHBACK: '{0}キャッシュバックをお見逃しです！',
	CLAIM_CASHBACK: 'すぐに入手する',
	CASHBACK_SIGN_IN: '今すぐ登録すると、{0}ポイントを取得できる',
	// cashbackEligible.jsx
	CNF_CASHBACK_CONGRATS: 'おめでとう{0}！',
	CNF_CASHBACK_ELIGIBLE: '{0}キャッシュバックを取得します',
	/* ********** Generic ******************* */
	// whyHeadoutStrip.jsx
	GMHS_WHY_HEADOUT: 'なぜヘッドアウトを選ぶのか？',
	GWHS_TITLE_DESKTOP:
		'Headoutは500万人以上のゲストにサービスを提供しており、お客様のためにここにいます',
	GWHS_TITLE_MOBILE: 'Headoutを信頼する理由',
	GWHS_ITEMS_DESKTOP: [
		{
			title: '500万以上',
			description: '10,000以上の体験で幸せな顧客',
		},
		{
			title: '',
			description:
				'ユーザからの認証評価が5,000件を超え,満足率は90%と高い',
		},
		{
			title: 'メディアで',
			description: 'ベストブランドに推奨される。',
		},
		{
			title: '24時間年中無休サポート',
			description:
				'質問があります？ いつでもどこでも地元の専門家とライブチャット。',
		},
	],
	GWHS_ITEMS_MOBILE: [
		{ title: '超过五百万', description: '超过10,000种体验的满意客户' },
		{ title: '', description: '超过五千条认证评价和高达90%的评分' },
		{ title: '媒体评论', description: '被最佳媒体报道及推荐' },
	],

	/* ********** Category Page ******************* */
	// ProductNotFound.jsx
	DPCP_PRODUCT_NOT_FOUND: {
		withFilter: 'このスクリーニング条件では関連製品はなかった。',
		withoutFilter: '関連体験なし',
	},
	DPCP_SIDE_BAR_ALL_EXP: '全ての体验',
	DPCP_SIDE_BAR_BEST_SELLING: '人気体验',
	DPCP_SIDE_BAR_TRENDING_NOW: '急上昇中',
	/* ********** Profile Page ******************* */
	PROFILE_PAGE: {
		MARKUP_SECTION: {
			TITLE: 'マークアップタイプ',
			UPDATE_DESC: 'マークアップ値/タイプの更新',
			PERCENTAGE: 'マークアップ率',
			AMOUNT: 'マークアップ金額',
			TYPES: {
				ABSOLUT: '絶対',
				PERCENTAGE: 'パーセント',
			},
		},
		INVITE_SECTION: {
			TITLE: '友達とシェアーして招待する',
			TEXT: 'Headoutを親友に誘い、親友が$10ポイントを直接獲得する。親友が初めて予約した場合はあなたも$10ポイントを獲得する。',
			INVITE_FRIENDS: '友人を招く',
		},
		HELP_SECTION: {
			DESC:
				'ヘルプはクリックするだけです。' +
				'ヘルプセクションを使用して質問に回答することもできます。',
			LINK: 'ヘルプを得る',
		},
		CREDITS_SECTION: {
			EMPTY_CREDITS: {
				TITLE: '合計ポイント',
				NOTE: 'ポイントはゼロです。 Headoutで体験を予約して、ポイントを取得することは簡単ですよ。',
			},
			INFO: {
				TITLE: 'Headoutポイントの使い方',
				DESC:
					'ポイントを使用して、世界中のHeadoutの体験を購入し、お金を節約できます' +
					'決算時、自動的に適用されます',
			},
			EXPLORE: 'トップ都市を探索する',
			BROWSE: 'Headoutのオススメ',
		},
	},
	//wishListModal.jsx
	DPWL_DESCRIPTION: 'この体験は{ウィッシュリストに追加しました。',
	DPWL_LOVE_THIS:
		'これが大好き？Facebookを登録するだけで、すぐにご希望リストを用意します。',
	DPWL_PERSONALISE:
		'ユーザーの希望リストを作成することで、カスタマイズ管理を行う。',
	/* ************** Booking Page ******************* */
	DPBPOC_STATUS: {
		PENDING: {
			subStatusText: '確認メッセージを{0}に送信した。',
			statusText: '予約を確認しました。',
		},
		COMPLETED: {
			subStatusText: '確認メッセージを{0}に送信した',
			statusText: '予約を確認しました。',
		},
		CANCELLED: {
			subStatusText: '予約がキャンセルしました。',
			statusText: '予約がキャンセルしました。',
		},
	},
	DPBPOC_TEXT: {
		PENDING: '予定情報は支払い後に間も無く貴方の電子メールに送ります。',
		CANCELLED: '銀行により、返金は2 ~ 7日にあなたの口座に届きます。',
	},
	DBPOC_OPEN_UNTIL: '{0}まで営業.',
	/* ************** Confirmation Page ******************* */
	//confirmationScreen.js

	DPCP_ALL_SET: '{0}，これで準備完了です！',
	DPCP_HOW_IT_WORKS: 'ここでは詳細情報を探索する',
	DPCP_HANDPICK_ACTIVIY: {
		title: '他のオススメ体验',
		description: '1つだけでは不十分なため。',
	},

	// timesHeader.jsx
	VPTP_CHOOSE_ONE_OF_THE_BELOW: '以下のオプションを一つ選択してください',

	/* ************** Checkout Page ******************* */
	// checkoutBookButton.jsx
	CPCB_ON_REQUEST: '請求中',
	CPCB_PENDING: '処理中',
	CPCB_CONFIRM_N_PAY: '確認 & 支払',
	CPCB_COMPLETE_MY_BOOKING: '予約を完成する',
	// conceirgeOnRequest.jsx
	CPCOR_LIMITED_AVAILABILITY: {
		header: 'この日のチケットは売り切れ必至',
		content: {
			line1: 'この体験は超人気なため，以下のオプションでサポートセンターに連絡してください',
			line2: 'Headoutチームはご利用可能なチケットを確認し、予定をさせて頂きます。',
			line3: '電話しても待ち時間はありません。',
		},
	},

	// customFields.jsx
	CPCF_EMAIL: {
		displayname: 'メール',
		prompt: 'ご注文の詳細がここに送信されます',
		confirmationPrompt: 'メールアドレスを確認してください。',
		confirmationLabel: 'メールアドレスを確認する',
		confirmationError: '一致しない',
	},

	// paymentCardComponent.jsx
	DCPPD_CARD_EXPIRY: '期限切れ',
	/* ************** Review Page ******************* */
	RP_REVIEWED_IN: '{0}件のレビュー',
	RP_SHOW_ALL_REVIEWS: 'すべてのレビューを表示',
	RP_REVIEWS_FOR: 'のユーザーレビュー',
	BROWSE_PRODUCT: '体験を閲覧する',
	RP_OUT_OF_FIVE: '1から5',
	CPGNP_TICKETS: 'チケット',

	/* ************** Header ******************* */
	HD_CHANGE_PLANS: 'スケジュール変更?大丈夫です。',
	HD_FREE_CANCELLATION: '体験前最大{0}までのキャンセルは無料です',
	HD_BEST_SELLERS: 'ヒット体験',
	HD_BROWSE_BY: '閲覧する',
	HD_HEADOUT_PICKS: 'Headoutのオススメ',

	/* ************** Footer ******************* */
	FT_HEADOUT_EXPERIENCE: 'Headout は都市を体験する方法の未来を築いています。',
	FT_CONTACT_EMAIL: 'メールでお気軽にお問い合わせください',
	FT_ABOUT_HEADOUT: 'Headoutについて',
	FT_CAREERS: '募集',
	FT_BLOG: 'ブログ',
	FT_PRIVACY_POLICY: 'プライバシー政策',
	FT_TERMS_USE: '利用規約',
	FT_MADE_WITH_LOVE_IN_HEADOUT: 'Made with ❤️\u00A0all over the 🌎',
	//* ---------Common (Header/footer/extras)--------- *//
	CMN_GO_HOME: 'ホームページに戻る',
	CMN_ABOUT_US: 'Headoutについて',
	CMN_SIGN_IN: '登録',
	CMN_DOWNLOAD_APP: 'アプリをダウンロードする',
	CMN_BACK: '戻る',
	CMN_AWESOME: '素敵！',
	CMN_NOTIFY_YOU: 'お知らせします。',
	CMN_SEE_ALL: 'すべて表示',
	CMN_EDIT: '編集',
	CMN_MODIFY: '修正',
	CMN_PROMO_CODE: 'プロモーションコード',
	CMN_HEADOUT_DISCOUNT: 'Headout割引',
	CMN_HEADOUT_WALLET: 'Headout財布',
	CMN_FB_SIGN_IN: '登録して速く予約する',
	CMN_CONTIUE_AS_GUEST: 'ゲストとして続行',
	CMN_LIVE_CHAT: '質問がある？ 24時間年中無休サポートとライブチャットする。',
	CMN_NEED_HELP: 'ヘルプ',
	CMN_NEWLY_ARRIVED: '新着',
	CMN_LOADING: '読み込み中... ',
	CMN_UNAVAILABLE: '利用不可',
	FROM: 'から',
	CMN_SAVE_UPTO_PERCENT: '最大{0}%割引',
	CMN_MORE: '続きを読む',
	CMN_NOW: '現在',
	CMN_NOTE: '提示：',
	CMN_PROCESSING: '处理中',
	CMN_NEXT: '次へ',
	CMN_SELECT: '選択',
	CMN_SOLD_OUT: '売り切れ',
	CMN_BOOK: '予約',
	CMN_DETAILS: { view: '詳細を見る', hide: '詳細を隠し' },
	CMN_COPY_LINK: 'リンクをコピーする',
	CMN_CONTACT: {
		help: 'ヘルプ',
		text: '連絡',
		chat: 'チャット',
		chatWithUs: 'Chat with us',
		liveChat: 'オンラインチャット',
		call: 'ダイアル{0}',
		callUs: 'Call us',
		callUsAt: '{0}までお電話ください',
		callOurHelpline: 'Call us on our 24/7 helpline',
		email: 'メール',
		emailUs: 'メールでお問い合わせする',
		facebookMessenger: 'facebook Messenger',
		whatsapp: 'WhatsApp',
	},
	HELP: 'ヘルプ',
	CMN_CLOSE: '閉じる',
	PRODUCT_META_DESCRIPTION:
		'{0}{1}チケットをすぐ予約します。 {0}のお得な価格と情報を提供するので、  詳細、タイミング、レビュー、写真などはこちらからご覧ください。 ',
	TICKETS: 'チケット',
	TOURS: 'ツアー',
	CATEGORIES: 'カテゴリー',
	DEALS: '販売数',
	REVIEWS: 'レビュー',
	SIGHTSEEING: '観光',
	BEST_PRICE: '最安値',
	CPGNP_GROUP_SIZE: 'グループサイズ',
	INVENTORY_ALERT: {
		ALERT_HEADER: '新着があればお知らせをする',
		ALERT_CONTENT: 'すみません、 チケットの受付可能日.',
		BUTTON_TEXT: 'アラートを設定する',
		INPUT_PLACEHOLDER: 'Your email',
	},

	// Download Section
	DS_TITLE: 'Headout携帯',
	DS_SUBTITLE:
		'アプリをダウンロードして、より簡単で迅速にチェックアウトできます。 nダウンロードリンクを送信して、すぐに開始できます',

	LANGUAGE: '言語',
	CURRENCY: '通貨',

	// Search Bar
	SEARCH_BAR: {
		CTA: '出発',
		PLACEHOLDER: '体验を検索する',
		SELECT: '都市を選択',
	},

	// User Profile Page
	UPP_TABS: {
		RESERVATIONS: '私の予約',
		CREDITS: 'ポイント',
		SIGN_OUT: 'ログアウト',
		UPCOMING_RESERVATIONS: '現在の予約',
		PREV_RESERVATIONS: '履歴の予約',
		UPCOMING: '現在',
		PREV: '履歴',
		MANAGE: '現在と履歴の予約を管理する',
	},
	// CVR Boosters
	CVRB: {
		TRUST_ELEMENT: '今すぐ最安値で安全に予約する！',
		ONLY: 'のみ',
		SEAT_LEFT: '空き席',
		SEATS_LEFT: '空き席!',
		SELL_OUT_SOON: '売り切れ必至',
		NO_ADDITIONAL_FEE: '追加料金なし',
		FREE_CANCELLATION: 'までのキャンセル無料{0}',
		PAPER_LESS: '電子チケットを入手する！',
		PEOPLE_WATCHING: 'ほかの人もこの体験を閲覧している',
		GET_TICKETS: 'チケットを取得',
	},
	RESET_PASSWORD: {
		OLD_PASSWORD: '古い暗号',
		NEW_PASSWORD: '新しい暗号',
		CONFIRM_NEW_PASSWORD: '新しい暗号を確認する',
		ERROR_TEXT: '一致しません',
	},

	VIEW_TICKETS: 'チケットを見る',

	// SEATMAP_SELECT_PAGE
	SEATMAP_SELECT_PAGE: {
		CONFIRM_PAY: '確認＆支払',
		SEATS: '席',
		SELECT_DATE: '日時を選択',
		SELECT_SEATS: '席を選択',
		TIME: '時間',
		DATE: '日時',
	},

	//MICROAUTH_PAGE
	MICROAUTH_PAGE: {
		VERIFY_OWNERSHIP: {
			HEADING: 'カードの所有権を確認する',
			TEXT:
				'当社の支払い処理業者は、この取引に検証を追加する。 ' +
				'これはカード所有者を保護するため、このカードがこの予約に正規に使用されたことを確認するために行われます。\n',
			CHARGE_TEXT:
				'\nカードに少額の検証料金を請求しましたが、検証終了した後、自動的に返金されます。 ' +
				'この請求のSMS /メール通知を受け取った可能性があり、明細書をオンラインで見えるはずです。 ' +
				'あなたはカード所有者であることを確認するため、下の[金額を入力する]処に正確な請求金額を入力してください。',
		},
		VERIFY_MICROAUTH: {
			HEADING: '追加料金を確認する',
			FAIL_HEADING: 'エラー，入力した請求金額は正しくありません！',
			TEXT: 'カードに請求された正確な金額を入力してください。',
			NOTE_TEXT:
				'検証のため、カードに請求された追加料金を提供する必要があります。元の予約金額ではありません。。',
			FAIL_TEXT:
				'入力された金額が間違っていたため、この取引の正当性を確認できませんでした。' +
				'ご予約はキャンセルされ、全額が返金されました。' +
				'金額は24時間以内にアカウントに入金されます。',
			INVALID: '有効な金額を入力してください',
			SUCCESS: '検証は成功しました',
			FAIL: '検証は失敗しました',
		},
		VERIFY_EMAIL: {
			HEADING: {
				OR: '電子メールで確認する',
				FAIL: '電子メールで確認する',
			},
			TEXT:
				'明細書にアクセスできない場合、或は請求が明細書に反映されていない場合、 ' +
				'24時間以内にいつでも請求を確認することができます。' +
				'または、カード所有者を確認するように追加の書類を提供すると幸いです。' +
				'請求金額を確認するため、リンクが記載されたメールを送信しました ' +
				'人工確認が気になる場合、必要な追加材料もお願いします。' +
				'さらにサポートチームに直接連絡して、お問い合わせもできます。',
			FAIL_TEXT:
				'所有権を人工検査するため、必要なドキュメントに関する情報を記載したメールをお送りしました。 ' +
				'メールに記載されている手順に従って、カード確認プロセスを完成してください。',
		},
		WHATS_THIS: {
			HEADING: 'これは何？',
			TEXT:
				'Headoutはすべての取引の信頼性を保証する。' +
				'当社の支払い処理業者は、この取引に検証を追加する。' +
				'追加の安全手順は、カード所有者を保護し、カードの使用にも合法であるのを保証する。',
		},
		MONEY: {
			HEADING: '私の支払いはどうなりましたか',
			TEXT:
				'予約料金が請求されておらず、チケットも保留していません。  ' +
				'検証が完了すると、チケットが処理されます。' +
				'ただし、確認が失敗した場合、また48時間以内に検証を完了できない場合は、全額を返金いたします',
		},
		FIND_CHARGE: {
			HEADING: 'この請求はどこにありますか?',
			TEXT:
				'検証費用を調べる:\n' +
				'カード発行会社のサイトに登録し、一時的な承認を検索します。\n' +
				'或は\t' +
				'請求金額をテキスト/電子メールで通知した可能性があります。',
		},
		INPUT_SECTION: {
			FIELD_TEXT: '金额を入力してください',
			BUTTON_TEXT: '検証',
			BUTTON_PROCESSING: '検証中',
			INVALID: '無効',
		},
		RETRY: {
			ATTEMPTS_REMAINING_TEXT: '{1}から{0}の残り',
		},
	},
	// Free Tours
	FREE_TOUR_CONTENT: {
		HEADING: '{0}相当のウォーキングツアー今無料で獲得',
		INFORMATION:
			'{1} 相当のガイド付きウォーキングツアー{0} 今無料です。探索しましょう。' +
			'日付を選んで、{2}で最も人気のある観光地と秘密を発見する',
		CTA: 'すぐ獲得',
		POPUP_COPY: 'コードをコピーする',
		MOBILE_BANNER_TITLE: '無料ツアーを獲得',
	},
	// Dubai Free Sim
	FREE_SIM_CONTENT: {
		HEADING: '5 AED相当のSIMカードを無料で入手する',
		INFORMATION:
			'ドバイに到着するとき、ターミナル１とターミナル３で5 AED相当する通話時間を含めるSIMカードを無料で請求できます',
		CTA: 'すぐ獲得',
	},
	//friendsInvite.jsx
	FI_WAIT: 'サインインしています。しばらくお待ちください',
	FI_TRY: '問題がありましたら、 気軽にお問い合わせください',
	// World Wide Search
	SEARCH_LIST_PAGE: {
		SHOW_MORE: '続きを読む',
		WORLD_COLLECTION: '世界中のクラクション',
		WORLD_EXPERIENCES: 'グローバル体验',
		SHOWING_RESULTS: 'Showing results for',
	},
	// Browser not supported popup
	NOT_SUPPORTED_POPUP: {
		TITLE: 'エラー.このブラウザをサポートしません',
		DESC:
			'残念ながら、このブラウザはサポートされていません.\n' +
			'最高の体験を得るように、Google Chrome、Safari、Firefox、またはMicrosoft Edgeの最新バージョンをダウンロードしてください.',
	},
	//svgTourWrapper.jsx
	SVG_FLOW_VIEW_DESC: '座席は無制限地域にあります',
	//bookingSummaryCard.jsx, bookingSummarySeatmapCard.jsx
	YOU_SAVED: '保存しました',
	//tourWrapper.jsx
	SELECT_DATE_AND_TIME: '日付と時間を選択してください',
	//singleDate.jsx
	NOT_AVAILABLE: '受付不可',
	//svgTourScreen.jsx
	SCREEN_TITLE: {
		DATE: '日付',
		SHOWTIME: 'ショー時間',
		PREFERENCE: '好み',
	},
	//bookingCardBooking.jsx
	CARD_BOOKING_TITLE: {
		BOOKING_DETAILS: '予約詳細',
		DATE: '日付',
		TIME: '時間',
		SEATS: '座席',
	},
	// Selector Modal
	SELECTOR_MODAL: {
		CURRENCY_CHANGE: '通貨が{0}に変更されました',
		LANGUAGE_CHANGE: '言語が{0}に変更されました',
	},
	// Checkout Page
	CHECKOUT_PAGE: {
		PAY_WITH_CARD: 'Pay with card',
		SELECT_PAYMENT_OPTION: 'Select your payment option',
		BOOK_WITH: 'Book with ',
	},
	// Don't change the keyNames as API provides that
	SEATMAP_SEATS_SELECTION: {
		UNAVAILABLE: 'この座席はご利用いただけません',
		SIDE_SEAT_LEFT_NOT_SELECTED: '隣の空席や他のを選択してください。',
		SIDE_SEAT_RIGHT_NOT_SELECTED: '隣の空席や他のを選択してください。',
		ERROR_MESSAGE: 'ご選択は利用不可です。改めて選択してください',
	},
	PRICE_MARKUP: {
		BUTTON_STATE: {
			APPLYING: '申請中',
			APPLY: '申請',
		},
		SUCCESS_MESSAGE: '価格の値増しは適用しました',
		ERROR_MESSAGE: '価格は0以下の値増しができません',
	},
	EXTRA_CHARGES: {
		SERVICE_FEE: {
			TEXT: 'サービス料金',
			TOOLTIP_TEXT:
				'料金には、支払い処理料金および供給関連費用が含まれます。 24時間年中無休のコンシェルジュサポートを提供し、安全なグローバル市場を運営します。',
		},
	},
	// COVID-19 SANITARY ALERT
	SANITARY_ALERT: {
		TITLE: 'お客様の安全が私たちの優先事項です',
		DESCRIPTION:
			'定期的に表面を清潔し、清潔度を高めるために重要な行動を取っている。混雑を防ぐために群衆も管理します。',
		READ_MORE: '続きを読む',
	},
	EMERGENCY_BANNER: {
		MAIN_HEADING: 'COVID-19の更新',
		SUB_HEADING:
			'お客様は私たちに一番大切です。ヘルプページをチェックして、最新取り消しポロシーと詳しい情報を確認してください。',
		READ_MORE: '続きを読む',
	},
	FREE_CANCELLATION_BANNER: {
		CANCELLATION_BEFORE_X_HOURS: '旅行日前の{0}時間まで無料キャンセル',
		CANCELLATION_ANYTIME: '旅行日前いつでも無料キャンセル',
	},
	ATTRACTION_TRACKER_PAGE: {
		CONTENT: {
			TOP: 'This is a list of all the important attractions and cultural hot-spots of the world and their current status. Theme parks, museums and attractions in countries such as Japan, Australia, Italy and more have started to open up with new ticketing and safety guidelines.',
			MIDDLE: 'While some landmarks are still closed, we can’t wait to see their status turn green to open. And when it does, you can bet Headout will be there to help you experience the best of it.',
			END: 'Until then, stay safe and be healthy.',
		},
		OPEN_IN_NEW_TAB: 'Open in a new tab',
		LIVE: 'Live Status Updates',
		TRACK_ATTRACTION: 'Check Attraction Status',
	},
	HEADOUT_FROM_HOME: {
		TITLE: "Bored inside? Don't be.",
		DESC: 'We have found a way to head out from home and see the world from your couch.',
		CTA: 'TAKE ME THERE',
	},
	CITY_DROPDOWN: {
		DEFAULT_TEXT: 'Where to?',
		SEARCH_BAR: 'Search experiences',
		CAROUSEL_HEADING: 'Top Destinations',
	},
	CITY_SEARCH_PAGE: {
		HEADING: 'Where are you heading?',
		SEARCH_INPUT_PLACEHOLDER: 'Search cities, regions and countries',
		CLOSE_CITIES: 'Close To You',
		ALL_LOCATION: 'All Destinations',
		RECENT_SEARCHES: 'Recently Viewed',
		USE_MY_LOCATION: 'Use my location',
		TOP_LOCATION: 'Top Locations',
		EXPLORE_LOCATIONS: 'Explore all destinations',
		DIGITAL_EXPERIENCES: {
			HEADING:
				"Hmm, we aren't live here yet. Try searching for another city or check out our Digital Experiences.",
			CTA: 'Explore Digital Experiences',
		},
		SEARCHING: 'Searching...',
	},
	HOME_PAGE: {
		CITIES_HEADING: 'Popular Cities',
	},
	SELECT_OPTION: 'Select an Option',
	PLEASE_SELECT: 'Please make a selection',
	DOWNLOAD_APPS: {
		TITLE: 'The world on your tap',
		SUB_HEADING:
			'Get the Headout app to get tickets on your phone and access app-only deals. Talk about win-win.',
	},
	ALL_CATEGORIES: 'All Categories',
	EXPERIENCES_IN: '{1}中の{0}体験',
	COLLECTIONS_PAGE: {
		COMPARISON_TABLE: {
			SELECT_DATE: 'Select a Date',
			DURATION: 'Duration',
			MORE_DETAILS: 'More details',
			INCLUSIONS: 'Inclusions',
			FREE_CANCELLATION: {
				HEADING: 'Free Cancellation',
				NO_CANCELLATION:
					'This ticket cannot be canceled but can be rescheduled upon request',
				PARTIAL_CANCELLATION:
					'You may cancel up to {0} hours in advance for a full refund.',
				FULL_CANCELLATION: 'Cancel anytime before the tour starts.',
			},
			MORE_INCLUSIONS: 'More Inclusions',
		},
	},
	PAYMENT_METHOD: {
		CARD: 'Credit or Debit Card',
		IDEAL_CHECKOUT: 'iDEAL',
	},

	CHECKOUT_INACTIVITY_DESCRIPTION:
		"We're holding your tickets for the next {0}",

	REQUEST_TIMEOUT_TRY_AGAIN: 'Request took too long. Try again in some time.',

	// Choose Alternative Slots
	CHOOSE_ALTERNATIVE: {
		INVALID_LINK:
			'Looks like this link is invalid.\n' +
			'Please reply back to the original email with slots that work for you.',

		PLEASE_SELECT_VALID_SLOT: 'Please select a valid slot',
		SLOT_UPDATED_SUCCESS:
			'The slot has been updated successfully. You should receive your tickets shortly.',
	},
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
		UAE_EXP_ON_SALE: 'The UAE’s best experiences on SALE',
		UNBELIEVABLE_DISCOUNTS:
			"Unbelievable discounts and unmissable offers on the UAE's best attractions, activities and experiences.",
		SEE_THE_DEALS: 'See the deals',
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
