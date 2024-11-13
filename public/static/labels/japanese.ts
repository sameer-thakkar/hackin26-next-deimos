import { JA as JA_AQUA } from '@headout/aqua/src/constants/labels/japanese';

export const JA = {
    ...JA_AQUA,
    OR: '又は',
    AT: 'at',

    CTP_CFP_TOP_EXP_IN_CITY: {
        title: '{0}での最高体験'
    },

    CTP_CFP_HEADOUT_PICKS: {
        title: 'Headoutおすすめ'
    },

    /* ************* Tourlist Page *************** */

    // mobile categoryPage.jsx, image - https://imgur.com/MKkLkKK.jpg
    CP_SORT_POPULARITY: '人気順',

    CP_PICKED_FOR_YOU: 'おすすめ',
    CP_PRICE_LOW_HIGH: '安い順',
    CP_PRICE_HIGH_LOW: '高い順',
    CPEX_VIEW_ALL: 'すべての体験',

    // filters.jsx , image - https://imgur.com/YOtHkS2.jpg
    CPF_TITLE: '絞込み',

    CPF_SORT_BY: '並べ替え',
    CPF_PRICE_RANGE: '料金',
    CPF_EVENT_TIME: '参加時間',
    CPF_EVENT_DATE: '参加日',
    CPF_RESET: '条件をクリア',

    // timeFilters.jsx, image - https://imgur.com/eMd94jf.jpg
    CPTF_MORNING: '午前',

    CPTF_NOON: '午後',
    CPTF_EVE: '夜',
    CPTF_NIGHT: '深夜',

    // Mobile Sticky Footer, image - https://imgur.com/jgvZWiO.jpg
    STICKY_FOOTER: {
		HEADING: {
            CITIES: '行先',
            EXPLORE: '検索',
            SEARCH: '検索',
            ACCOUNT: 'アカウント'
        },
	},

    CT_HEADER: 'ヒット行先',
    BBC_CTA_SELECT_DATE: '日付を選択',
    BBC_CTA_PICK_DATE: '日付を選択',
    BBC_BEST_PRICE: '最安値保証',

    BBC_CASHBACK_INFO:
		'ご予約に成功した場合、キャッシュバックを獲得する。 ' +
		'キャッシュバックは自動的にポイントとしてHeadoutアカウントに入金され,今後の予約にご利用できます',

    BBC_LOGIN_INFO:
		'{0}キャッシュバックを獲得するため、Headoutログインする必要があります。' +
		' このポイントは、Headoutで今後の予約に使用できます',

    // contentBookButton.jsx
    CBB_CHECK_AVAIL: '空き状況を確認する',

    // supportcard.jsx, PPSC , pp-> Product page
    PPSC_CONTACT_TITLE: 'お問合せ',

    PPSC_CONTACT_DESC: '24/7サポート',
    PPHP_PITCH_1: '毎月10万人以上が利用する信頼できるプラットフォーム',
    PPHP_PITCH_2: '最安値保証と即予約確定あり',
    PPHP_PITCH_3: '1万以上の体験を探索する',
    PPHP_PITCH_4: '確認済みのレビューとプロの写真を閲覧する',
    RATINGS: { singular: '採点', plural: '採点' },
    PPD_HOTEL_PICKUP: 'ホテル送迎',
    PPD_INSTANT_CONFIRMATION: '即予約確定',
    PPD_SKIP_LINE: '列を作らず、時間を節約する',
    FLEXIBLE_DURATION: 'フレキシブル訪問時間',
    PPD_FREE_CANCEL: 'キャンセル無料',
    GET_CASHBACK: '最大{0}キャッシュバック',

    // productPage.jsx, PP
    PP_HEADING_HIGHLIGHTS: 'ハイライト',

    PP_HEADING_INCLUSIONS: '含まれるもの',
    PP_HEADING_EXCLUSIONS: '含まないもの',
    PP_HEADING_ADD_INFO: 'ご注意',
    PP_HEADING_MY_TICKETS: 'チケット',
    PP_HEADING_WHERE: '場所',
    PP_LABEL_VIEW_GMAP: 'googleマップで閲覧する',
    PP_TRENDING: 'ヒット',

    // readMoreBox.jsx, PPRM
    PPRM_READ_MORE: '+ 続きを読む',

    // reviewSection.jsx, image - https://imgur.com/bQPs06G.jpg
    PPRS_RATINGS_AND_REVIEWS: '採点とレビュー',

    PPPR_SHOW_MORE_CTA: '他のレビュー',

    RATING_LEVEL: {
		5: '素晴らしい',
		4: '良い',
		3: '一般',
		2: 'よくない',
		1: '悪い',
	},

    // productBottomTrustInfo.jsx PBTI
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

    // image - https://imgur.com/AFMdJpF.jpg
    // selectScreen.jsx
    VP_TITLE_DATE: '開催日',

    VP_TITLE_SELECT_DATE: '体験日',
    VP_TITLE_TIME: '開始時間',
    VP_TITLE_SHOWTIME: 'ショータイム',
    VP_TITLE_SELECT_PREFERENCE: 'お好みを選択する',

    // dateButton.jsx
    VPDB_TODAY: '今日',

    VPDB_TOM: '明日',
    VPSM_YOUR_SEATS: 'シートを選択する',

    VPSM_SEATS_SELECTED: {
		SINGLE: '{0}座席を選択しました',
		PLURAL: '{0}座席を選択しました}',
	},

    VPSM_SEAT_REMOVED: 'シートが削除されました',
    VPSM_ISI: 'ご希望な区間で、最適な位置を自動的に選択する。',

    // horizontalDateList.jsx
    HORIZONTAL_DATE_LIST: {
		MORE_DATES: '他の日付',
		FOOTNOTE: '{0}にすべての価格',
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

    // tourUtils.js
    VPVD_FIXED: '期間： {0}',

    VPVD_FIX_FLEXI: '期間：フレキシブル',
    VPVD_FLEXI_FLEXI: '期間： 任意の期間',
    VPVS_CLOSES_AT: '終了時間： {0}',
    VPVS_OPERATING_HOURS: '運営期間：\n{0} - {1}',

    // FromPrice.jsx
    SAVE_PERCENT: '{0}%割引',

    // bottomBar.jsx
    NEXT: '次へ',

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

        CASHBACK_UNDERLINED: {
            LOGGED_IN: "You'll get <u>{0} as cashback!</u>"
        },

        DISCOUNT: '割引',
        FEES: '費用',
        FEES_FOR: 'Fees for {0}'
    },

    CP_SELECT_NUMBER_OF_TIX: 'チケット数',
    CP_ANY_AGE: 'すべての年齢',

    CP_VALIDATION_TEXT: {
		SINGULAR:
			'ご予約を継続するため、少なくとも1つのチケットを選択してください.',
		PLURAL: 'Please select at least {0} tickets to continue',
	},

    // bookingSummaryCard.jsx
    CP_RECEIVE_CASHBACK: '{0}のキャッシュバックを獲得',

    CP_BILLABLE: {
		CURRENCY: 'カードに{0}で請求されます',
		DESCRIPTION:
			'ここに示した価格は現在のレートに基づく{0}で表します。カードに{1}で請求されます。',
	},

    CP_TOTAL_PAYABLE: '合計',
    CPTI_SUPPORT: '24時間年中無休サポート',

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
    CPPC_COPY_CODE: 'コードをコピーする',

    CPPC_USE_CODE: {
        withoutTitle: '決済時コード<strong>{0}</strong>を使用する'
    },

    CPPC_USE_CODE_CHECKOUT: {
        WITHOUT_TITLE: '決済時コード<strong>{0}</strong>を使用する'
    },

    CPPC_USE_CODE_DISCOUNT: {
        WITHOUT_TITLE: '割引するように <strong>{0}</strong> コードを使用する'
    },

    CPPC_APPLY: '適用',
    CPPC_HURRY_LIMITED_TIME: '期間限定オファーですので、お急ぎください',

    CPPC_DISCOUNT_CASHBACK_APPLIED:
		'{0}を適用しました。 {1}を節約し,また{2}追加のキャッシュバックを受け取ります',

    CPPC_DISCOUNT_APPLIED: '{0}を利用し、{1}を節約しました',

    CPPC_CASHBACK_APPLIED:
		'{0}を利用し、{1}追加のキャッシュバックを受け取ります',

    CPUD_ENTER_DETAILS: 'ゲストの詳細を入力してください',
    LEAD_GUEST_DETAILS: 'Lead guest details',
    CPUD_YOUR_TICKETS_SENT_HERE: 'ご予約詳細はこちらに送信されます',
    CPUD_MENTION_COUNTRY: '国コードを入力してください',
    CPUD_ERROR_NAME: '有効な氏名を入力してください',
    CPUD_ERROR_EMAIL: '有効なメールアドレスを入力してください',
    CPUD_DROPDOWN_HELP: 'オプションを検索または選択してください',
    CPUD_NAME_HELPER_TEXT: 'IDの名前と同じ',

    USER_FIELDS_UNQIUE_NAME:
		'Guest names cannot be the same for more than one guest.',

    PMPCMN_ADD_PMPCMN_FULL_NAME: '氏名を追加',
    CPUD_ERROR_WEIGHT: '有効な体重を入力してください',
    CPUD_ERROR_MAX_PAX: 'このツアーには最大{0}人が参加できます',
    CARD_HOLDER_NAME_ERROR: 'カードに印刷されている名前を追加',
    CPUD_ENTER_VALID_CARD: '有効カードを入力してください',
    CPUD_MIN_CVV_ERROR: '三つの文字以上が必要です',

    CPUD_EXPIRED_CARD_ERROR:
		'このカードは有効期限が切れています。別のカードをお試しください',

    PHONE_INPUT_FIELD: {
        displayname: '電話番号'
    },

    //checkoutScreen.jsx
    CPPM_CONTEXT_ERROR_BOARD: {
		title: 'まずい，このスロット/価格はもう有効できません',
		description: 'この経験は大人気そうです、 もう一度予約してみませんか？',
		ctxtext: 'もう一度予約する',
	},

    /* ***************** Checkout Page ************** */
    PMPCMN_RATING: '{1}顧客による{0}星評価',

    GUESTS: 'ゲスト',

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

    CPUD_ERROR: '',
    CPUD_ERROR_PHONE: '有効な電話番号を入力してください',

    TERMS_AND_CONDITION:
		'By continuing, you agree to the {0}, {1} and the {2}.',

    PMPCMN_TERMS_2: '一般条項',
    PMPCMN_TERMS_4: 'プライバシー政策',

    // paymentCardComponent.jsx
    PMP_CARD_NUMBER: {
        title: 'カード番号'
    },

    PMP_CARD_EXPIRY: { title: '期限切れ', hint: '月/年' },

    PMP_CARD_CVV: {
        title: 'CVV'
    },

    PMP_HOLDER_NAME: {
        title: 'カード保持者の名前'
    },

    // addTocalender.jsx
    CNF_ADD_TO_CALENDER: 'カレンダーに追加する',

    // askForLogin.jsx
    CNF_CONTINUE: {
		TITLE: {
            GOOGLE: 'Googleで登録して継続する',
            APPLE: 'Appleで登録して継続する',
            EMAIL: 'メールで登録して継続する'
        },
		DESCRIPTION:
			'注文状況、ウィッシュリスト、さらに多くの追加キャッシュバックにアクセスする',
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

        CREDITS_SECTION: {
			EMPTY_CREDITS: {
                TITLE: '合計ポイント'
            },
			INFO: {
				TITLE: 'Headoutポイントの使い方',
				DESC:
					'ポイントを使用して、世界中のHeadoutの体験を購入し、お金を節約できます' +
					'決算時、自動的に適用されます',
			},
			EXPLORE: 'トップ都市を探索する',
			BROWSE: 'Headoutのオススメ',
		}
    },

    DBPOC_OPEN_UNTIL: '{0}まで営業.',

    // timesHeader.jsx
    VPTP_CHOOSE_ONE_OF_THE_BELOW: '以下のオプションを一つ選択してください',

    CPCB_CONFIRM_N_PAY: '確認 & 支払',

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
        displayname: 'メール'
    },

    RP_SHOW_ALL_REVIEWS: 'すべてのレビューを表示',
    HD_BEST_SELLERS: 'ヒット体験',
    FT_CAREERS: '募集',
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
    CMN_PROMO_CODE: 'プロモーションコード',
    CMN_HEADOUT_DISCOUNT: 'Headout割引',
    CMN_HEADOUT_WALLET: 'Headout財布',
    CMN_LIVE_CHAT: '質問がある？ 24時間年中無休サポートとライブチャットする。',
    CMN_UNAVAILABLE: '利用不可',
    FROM: 'から',
    CMN_SAVE_UPTO_PERCENT: '最大{0}%割引',
    CMN_NOTE: '提示：',
    CMN_NEXT: '次へ',
    CMN_SELECT: '選択',
    CMN_SOLD_OUT: '売り切れ',

    CMN_DETAILS: {
        view: '詳細を見る'
    },

    CMN_CONTACT: {
        help: 'ヘルプ',
        chat: 'チャット',
        liveChat: 'オンラインチャット',
        call: 'ダイアル{0}',
        email: 'メール',
        emailUs: 'メールでお問い合わせする',
        facebookMessenger: 'facebook Messenger',
        whatsapp: 'WhatsApp'
    },

    HELP: 'ヘルプ',

    PRODUCT_META_DESCRIPTION:
		'{0}{1}チケットをすぐ予約します。 {0}のお得な価格と情報を提供するので、  詳細、タイミング、レビュー、写真などはこちらからご覧ください。 ',

    TICKETS: 'チケット',
    TOURS: 'ツアー',
    CATEGORIES: 'カテゴリー',
    DEALS: '販売数',
    REVIEWS: 'レビュー',

    INVENTORY_ALERT: {
		ALERT_HEADER: '新着があればお知らせをする',
		ALERT_CONTENT: 'すみません、 チケットの受付可能日.',
		BUTTON_TEXT: 'アラートを設定する',
		INPUT_PLACEHOLDER: 'Your email',
	},

    LANGUAGE: '言語',
    CURRENCY: '通貨',

    // Search Bar
    SEARCH_BAR: {
        SELECT: '都市を選択'
    },

    // User Profile Page
    UPP_TABS: {
        RESERVATIONS: '私の予約',
        CREDITS: 'ポイント',
        SIGN_OUT: 'ログアウト'
    },

    // CVR Boosters
    CVRB: {
        SELL_OUT_SOON: '売り切れ必至',
        NO_ADDITIONAL_FEE: '追加料金なし'
    },

    RESET_PASSWORD: {
		OLD_PASSWORD: '古い暗号',
		NEW_PASSWORD: '新しい暗号',
		CONFIRM_NEW_PASSWORD: '新しい暗号を確認する',
		ERROR_TEXT: '一致しません',
	},

    // Free Tours
    FREE_TOUR_CONTENT: {
        POPUP_COPY: 'コードをコピーする',
        MOBILE_BANNER_TITLE: '無料ツアーを獲得'
    },

    // World Wide Search
    SEARCH_LIST_PAGE: {
        WORLD_COLLECTION: '世界中のクラクション',
        WORLD_EXPERIENCES: 'グローバル体验',
        SHOWING_RESULTS: 'Showing results for'
    },

    // Browser not supported popup
    NOT_SUPPORTED_POPUP: {
		TITLE: 'エラー.このブラウザをサポートしません',
		DESC:
			'残念ながら、このブラウザはサポートされていません.\n' +
			'最高の体験を得るように、Google Chrome、Safari、Firefox、またはMicrosoft Edgeの最新バージョンをダウンロードしてください.',
	},

    //bookingSummaryCard.jsx, bookingSummarySeatmapCard.jsx
    YOU_SAVED: '保存しました',

    //variantCardList.jsx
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

            TOOLTIP_MESSAGE:
				'The fees includes payment processing charges and supply related costs.'
        },
	},

    // COVID-19 SANITARY ALERT
    SANITARY_ALERT: {
		TITLE: 'お客様の安全が私たちの優先事項です',
		DESCRIPTION:
			'定期的に表面を清潔し、清潔度を高めるために重要な行動を取っている。混雑を防ぐために群衆も管理します。',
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
        LIVE: 'Live Status Updates'
    },

    CITY_SEARCH_PAGE: {
        HEADING: 'Where are you heading?',
        CLOSE_CITIES: 'Close To You',
        RECENT_SEARCHES: 'Recently Viewed'
    },

    HOME_PAGE: {
		CITIES_HEADING: 'Popular Cities',
	},

    SELECT_OPTION: 'Select an option',
    PLEASE_SELECT: 'Please make a selection',

    DOWNLOAD_APPS: {
		TITLE: 'World at your tap.',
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
            MORE_INCLUSIONS: 'More Inclusions'
        },
	},

    PAYMENT_METHOD: {
		CARD: 'Credit or Debit Card',
	},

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

    BOOK_NOW_GO_LATER_BANNER: {
		HEADER: 'We love flexibility',
		DESCRIPTION: {
			WITHOUT_VALIDITY:
				'Enjoy the freedom to book without having to pick a date',
			WITH_VALIDITY: 'Enjoy the freedom to go anytime on or before',
			TRAVEL_BEFORE: 'Travel before',
		},
	},

    B1G1: 'Buy 1 Get 1 Free',
    LESS_IS_MORE_TITLE: 'Less is more',

    LESS_IS_MORE_TEXT:
		'At Headout, you only find the best. We do the dirty work so you don’t have to.',

    GREED_IS_GOOD_TITLE: 'Greed is good',

    GREED_IS_GOOD_TEXT:
		'With quality, you also get lowest prices, last-minute availability and 24x7 support.',

    WE_DONT_JUDGE_TITLE: 'We don’t judge',

    WE_DONT_JUDGE_TEXT:
		'Offbeat or mainstream, a tour or a show, a game or a museum - we have ‘em all.',

    NO_PAIN_ONLY_GAIN_TITLE: 'No pain, only gain',

    NO_PAIN_ONLY_GAIN_TEXT:
		'Didn’t love it? We’ll give you your money back. Not cocky, just confident.',

    HOME_PAGE_BANNER_HEADING:
		"The world's best experiences curated just for you",

    LIVE_INVENTORY: {
		SLOT_UNAVAILABLE: 'This slot is not available anymore',
		DIFFERENT_SLOT: 'Please select a different slot.',
		CTA: 'Book another slot',
	},

    MWEB_CHECKOUT_PAGE: {
        REVIEW_AND_PAY: 'Review & pay',
        AMOUNT_SAVED: 'Yay, you saved {0}!',
        ORDER_DETAILS: 'Order details',

        BILLABLE_CURRENCY_WARNING:
			'You are paying in {0} and the total is {1}. The total you pay could differ slightly depending on your bank’s exchange rates.',

        VIEW_MORE: 'View more',
        VIEW_LESS: 'View less',
        EMAIL_DESTINATION: 'Your tickets will be sent to {0}',
        UNAVAILABLE_OPTION: 'No option available',
        COUPON_APPLIED_SUCCESS: '{0} applied successfully',
        YAY: 'Yay!',
        WITH: 'with',
        PAY_WITH_CARD_TYPE: 'Pay with credit or debit card'
    }
};
