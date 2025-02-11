export const singleSlotPricingStore = {
	pricingStore: {
		status: {
			isFetching: {
				'9379': false,
				'9379~~': true,
				'9379~2023-09-20~2023-10-04': false,
				'9379~2023-12-10~2023-12-19': false,
			},
		},
		byProductId: {
			'9379': {
				variants: [
					{
						id: 42612,
						name: 'Limited Time Deal - Buy 1 Get 1 Free',
						productId: 9379,
						ticketDeliveryInfo:
							'<ul>\n<li>\n<p>Your voucher will be emailed to you instantly.</p>\n</li>\n<li>\n<p>These vouchers can be redeemed anytime during the validity period. Please notify us of your desired date of visit and our customer support team will reach out to you with a confirmation of your visit.</p>\n</li>\n<li>\n<p>Please display the voucher on your mobile phone with a valid photo ID during the pick-up.</p>\n</li>\n</ul>\n<h3>Hotel Transfers</h3>\n<ul>\n<li>\n<p>This ticket includes hotel pick-ups and drop-offs.</p>\n</li>\n<li>\n<p>If your hotel is not in the pick-up zone, you will be provided with the nearest pick-up location.</p>\n</li>\n<li>\n<p>On the day of your tour, please arrive at your hotel lobby 10-15 minutes prior to the scheduled pick-up time.</p>\n</li>\n<li>\n<p>If your hotel does not have a lobby, please wait at the entrance of your hotel.</p>\n</li>\n</ul>',
						confirmedTicketInfo: null,
						variantInfo:
							'- This offer applies to the shared safari experience',
						language: 'EN',
						listingPrice: {
							currencyCode: 'INR',
							originalPrice: 12461,
							finalPrice: 6231,
							minimumPayablePrice: 6231,
							type: 'PER_PERSON',
							otherPricesExist: false,
							bestDiscount: 50,
							cashbackValue: 5,
							cashbackType: 'PERCENTAGE',
							groupSize: null,
						},
						tours: [
							{
								id: 17000,
								name: 'Limited Time Deal - Buy 1 Get 1 Free',
								duration: 21600000,
								inventoryType: 'FIXED_START_FIXED_DURATION',
								minPax: 1,
								maxPax: 10,
								cashbackValue: 5,
								cashbackType: 'PERCENTAGE',
								userFields: [
									{
										id: 135053,
										tourId: 17000,
										type: {
											displayName: 'Full Name',
											dataType: 'STRING',
											regex: '\\s*[^\\s]+\\s+[^\\s]+.*',
											minLength: 3,
											maxLength: 80,
											minValue: null,
											maxValue: null,
											errorMessage:
												'Please enter your full name',
											name: 'NAME',
										},
										level: 'PRIMARY_CUSTOMER',
										required: true,
										isDeleted: null,
										lastModificationTimestamp: null,
										tourUserCustomField: {
											id: null,
											tourUserFieldId: null,
											name: null,
											type: null,
											creationTimeStamp: null,
											lastModificationTimestamp: null,
											tourUserCustomFieldEnumValues: null,
										},
									},
									{
										id: 135054,
										tourId: 17000,
										type: {
											displayName: 'Email',
											dataType: 'STRING',
											regex: "(?i)^((([a-z]|\\d|[!#\\$%&'\\*\\+\\-\\/=\\?\\^_`{\\|}~]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])+(\\.([a-z]|\\d|[!#\\$%&'\\*\\+\\-\\/=\\?\\^_`{\\|}~]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])+)*)|((\\x22)((((\\x20|\\x09)*(\\x0d\\x0a))?(\\x20|\\x09)+)?(([\\x01-\\x08\\x0b\\x0c\\x0e-\\x1f\\x7f]|\\x21|[\\x23-\\x5b]|[\\x5d-\\x7e]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(\\\\([\\x01-\\x09\\x0b\\x0c\\x0d-\\x7f]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF]))))*(((\\x20|\\x09)*(\\x0d\\x0a))?(\\x20|\\x09)+)?(\\x22)))@((([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])([a-z]|\\d|-|\\.|_|~|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])*([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])))\\.)+(([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])([a-z]|\\d|-|\\.|_|~|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])*([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])))+(\\s*,\\s*((([a-z]|\\d|[!#\\$%&'\\*\\+\\-\\/=\\?\\^_`{\\|}~]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])+(\\.([a-z]|\\d|[!#\\$%&'\\*\\+\\-\\/=\\?\\^_`{\\|}~]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])+)*)|((\\x22)((((\\x20|\\x09)*(\\x0d\\x0a))?(\\x20|\\x09)+)?(([\\x01-\\x08\\x0b\\x0c\\x0e-\\x1f\\x7f]|\\x21|[\\x23-\\x5b]|[\\x5d-\\x7e]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(\\\\([\\x01-\\x09\\x0b\\x0c\\x0d-\\x7f]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF]))))*(((\\x20|\\x09)*(\\x0d\\x0a))?(\\x20|\\x09)+)?(\\x22)))@((([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])([a-z]|\\d|-|\\.|_|~|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])*([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])))\\.)+(([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])([a-z]|\\d|-|\\.|_|~|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])*([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])))+)*$",
											minLength: 5,
											maxLength: null,
											minValue: null,
											maxValue: null,
											errorMessage:
												'Please enter a valid email',
											name: 'EMAIL',
										},
										level: 'PRIMARY_CUSTOMER',
										required: true,
										isDeleted: null,
										lastModificationTimestamp: null,
										tourUserCustomField: {
											id: null,
											tourUserFieldId: null,
											name: null,
											type: null,
											creationTimeStamp: null,
											lastModificationTimestamp: null,
											tourUserCustomFieldEnumValues: null,
										},
									},
									{
										id: 135055,
										tourId: 17000,
										type: {
											displayName: 'Phone',
											dataType: 'STRING',
											regex: null,
											minLength: null,
											maxLength: 40,
											minValue: null,
											maxValue: null,
											errorMessage: null,
											name: 'PHONE',
										},
										level: 'PRIMARY_CUSTOMER',
										required: true,
										isDeleted: null,
										lastModificationTimestamp: null,
										tourUserCustomField: {
											id: null,
											tourUserFieldId: null,
											name: null,
											type: null,
											creationTimeStamp: null,
											lastModificationTimestamp: null,
											tourUserCustomFieldEnumValues: null,
										},
									},
									{
										id: 135345,
										tourId: 17000,
										type: {
											displayName: 'Custom',
											dataType: null,
											regex: null,
											minLength: null,
											maxLength: null,
											minValue: null,
											maxValue: null,
											errorMessage: null,
											name: 'CUSTOM',
										},
										level: 'PRIMARY_CUSTOMER',
										required: true,
										isDeleted: null,
										lastModificationTimestamp: null,
										tourUserCustomField: {
											id: 11133,
											tourUserFieldId: 135345,
											name: 'Pickup Location',
											type: 'STRING',
											creationTimeStamp: null,
											lastModificationTimestamp: null,
											tourUserCustomFieldEnumValues: null,
										},
									},
								],
								variantId: 42612,
								parentProductName:
									'Limited Time Buy 1 Get 1 Free Deal: Premium Arabian Dunes Desert Safari with Bedouin Camp Experience',
								variantName:
									'Limited Time Deal - Buy 1 Get 1 Free',
								productId: 9379,
								ticketDeliveryInfo: null,
								confirmedTicketInfo: null,
								variantInfo:
									'- This offer applies to the shared safari experience',
								language: 'EN',
								boosterTags: [],
							},
						],
						boosterTags: [],
						openDated: false,
					},
					{
						id: 44522,
						name: 'Private 4x4 Transfer',
						productId: 9379,
						ticketDeliveryInfo:
							'<ul>\n<li>\n<p>Your voucher will be emailed to you instantly.</p>\n</li>\n<li>\n<p>These vouchers can be redeemed anytime during the validity period. Please notify us of your desired date of visit and our customer support team will reach out to you with a confirmation of your visit.</p>\n</li>\n<li>\n<p>Please display the voucher on your mobile phone with a valid photo ID during the pick-up.</p>\n</li>\n</ul>\n<h3>Hotel Transfers</h3>\n<ul>\n<li>\n<p>This ticket includes hotel pick-ups and drop-offs.</p>\n</li>\n<li>\n<p>If your hotel is not in the pick-up zone, you will be provided with the nearest pick-up location.</p>\n</li>\n<li>\n<p>On the day of your tour, please arrive at your hotel lobby 10-15 minutes prior to the scheduled pick-up time.</p>\n</li>\n<li>\n<p>If your hotel does not have a lobby, please wait at the entrance of your hotel.</p>\n</li>\n</ul>',
						confirmedTicketInfo: null,
						variantInfo:
							'- Each car can accommodate upto 6 pax.\r\n- Please note there is no B1G1 offer on the private transfer.',
						language: 'EN',
						listingPrice: {
							currencyCode: 'INR',
							originalPrice: 29454,
							finalPrice: 23563,
							minimumPayablePrice: 23563,
							type: 'PER_PERSON',
							otherPricesExist: false,
							bestDiscount: 20,
							cashbackValue: 5,
							cashbackType: 'PERCENTAGE',
							groupSize: null,
						},
						tours: [
							{
								id: 44448,
								name: 'Private 4x4 Transfer ',
								duration: 21600000,
								inventoryType: 'FIXED_START_FIXED_DURATION',
								minPax: 1,
								maxPax: 6,
								cashbackValue: 5,
								cashbackType: 'PERCENTAGE',
								userFields: [
									{
										id: 141741,
										tourId: 44448,
										type: {
											displayName: 'Full Name',
											dataType: 'STRING',
											regex: '\\s*[^\\s]+\\s+[^\\s]+.*',
											minLength: 3,
											maxLength: 80,
											minValue: null,
											maxValue: null,
											errorMessage:
												'Please enter your full name',
											name: 'NAME',
										},
										level: 'PRIMARY_CUSTOMER',
										required: true,
										isDeleted: null,
										lastModificationTimestamp: null,
										tourUserCustomField: {
											id: null,
											tourUserFieldId: null,
											name: null,
											type: null,
											creationTimeStamp: null,
											lastModificationTimestamp: null,
											tourUserCustomFieldEnumValues: null,
										},
									},
									{
										id: 141742,
										tourId: 44448,
										type: {
											displayName: 'Email',
											dataType: 'STRING',
											regex: "(?i)^((([a-z]|\\d|[!#\\$%&'\\*\\+\\-\\/=\\?\\^_`{\\|}~]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])+(\\.([a-z]|\\d|[!#\\$%&'\\*\\+\\-\\/=\\?\\^_`{\\|}~]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])+)*)|((\\x22)((((\\x20|\\x09)*(\\x0d\\x0a))?(\\x20|\\x09)+)?(([\\x01-\\x08\\x0b\\x0c\\x0e-\\x1f\\x7f]|\\x21|[\\x23-\\x5b]|[\\x5d-\\x7e]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(\\\\([\\x01-\\x09\\x0b\\x0c\\x0d-\\x7f]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF]))))*(((\\x20|\\x09)*(\\x0d\\x0a))?(\\x20|\\x09)+)?(\\x22)))@((([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])([a-z]|\\d|-|\\.|_|~|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])*([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])))\\.)+(([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])([a-z]|\\d|-|\\.|_|~|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])*([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])))+(\\s*,\\s*((([a-z]|\\d|[!#\\$%&'\\*\\+\\-\\/=\\?\\^_`{\\|}~]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])+(\\.([a-z]|\\d|[!#\\$%&'\\*\\+\\-\\/=\\?\\^_`{\\|}~]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])+)*)|((\\x22)((((\\x20|\\x09)*(\\x0d\\x0a))?(\\x20|\\x09)+)?(([\\x01-\\x08\\x0b\\x0c\\x0e-\\x1f\\x7f]|\\x21|[\\x23-\\x5b]|[\\x5d-\\x7e]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(\\\\([\\x01-\\x09\\x0b\\x0c\\x0d-\\x7f]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF]))))*(((\\x20|\\x09)*(\\x0d\\x0a))?(\\x20|\\x09)+)?(\\x22)))@((([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])([a-z]|\\d|-|\\.|_|~|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])*([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])))\\.)+(([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])([a-z]|\\d|-|\\.|_|~|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])*([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])))+)*$",
											minLength: 5,
											maxLength: null,
											minValue: null,
											maxValue: null,
											errorMessage:
												'Please enter a valid email',
											name: 'EMAIL',
										},
										level: 'PRIMARY_CUSTOMER',
										required: true,
										isDeleted: null,
										lastModificationTimestamp: null,
										tourUserCustomField: {
											id: null,
											tourUserFieldId: null,
											name: null,
											type: null,
											creationTimeStamp: null,
											lastModificationTimestamp: null,
											tourUserCustomFieldEnumValues: null,
										},
									},
									{
										id: 141743,
										tourId: 44448,
										type: {
											displayName: 'Phone',
											dataType: 'STRING',
											regex: null,
											minLength: null,
											maxLength: 40,
											minValue: null,
											maxValue: null,
											errorMessage: null,
											name: 'PHONE',
										},
										level: 'PRIMARY_CUSTOMER',
										required: true,
										isDeleted: null,
										lastModificationTimestamp: null,
										tourUserCustomField: {
											id: null,
											tourUserFieldId: null,
											name: null,
											type: null,
											creationTimeStamp: null,
											lastModificationTimestamp: null,
											tourUserCustomFieldEnumValues: null,
										},
									},
									{
										id: 141744,
										tourId: 44448,
										type: {
											displayName: 'Custom',
											dataType: null,
											regex: null,
											minLength: null,
											maxLength: null,
											minValue: null,
											maxValue: null,
											errorMessage: null,
											name: 'CUSTOM',
										},
										level: 'PRIMARY_CUSTOMER',
										required: true,
										isDeleted: null,
										lastModificationTimestamp: null,
										tourUserCustomField: {
											id: 12399,
											tourUserFieldId: 141744,
											name: 'Pickup Location',
											type: 'STRING',
											creationTimeStamp: null,
											lastModificationTimestamp: null,
											tourUserCustomFieldEnumValues: null,
										},
									},
								],
								variantId: 44522,
								parentProductName:
									'Limited Time Buy 1 Get 1 Free Deal: Premium Arabian Dunes Desert Safari with Bedouin Camp Experience',
								variantName: 'Private 4x4 Transfer',
								productId: 9379,
								ticketDeliveryInfo: null,
								confirmedTicketInfo: null,
								variantInfo:
									'- Each car can accommodate upto 6 pax.\r\n- Please note there is no B1G1 offer on the private transfer.',
								language: 'EN',
								boosterTags: [],
							},
						],
						boosterTags: [],
						openDated: false,
					},
				],
				variantIds: [42612, 44522],
				tours: [
					{
						userFields: [
							{
								id: 135053,
								errorMessage: 'Please enter your full name',
								required: true,
								tourId: 17000,
								maxLength: 80,
								maxValue: null,
								minLength: 3,
								minValue: null,
								value: '',
								level: 'PRIMARY_CUSTOMER',
								name: 'NAME',
								tourUserCustomFieldEnumValues: null,
								displayName: 'Full Name',
								dataType: 'STRING',
							},
							{
								id: 135054,
								errorMessage: 'Please enter a valid email',
								required: true,
								tourId: 17000,
								maxLength: null,
								maxValue: null,
								minLength: 5,
								minValue: null,
								value: '',
								level: 'PRIMARY_CUSTOMER',
								name: 'EMAIL',
								tourUserCustomFieldEnumValues: null,
								displayName: 'Email',
								dataType: 'STRING',
							},
							{
								id: 135055,
								errorMessage: null,
								required: true,
								tourId: 17000,
								maxLength: 40,
								maxValue: null,
								minLength: null,
								minValue: null,
								value: '',
								level: 'PRIMARY_CUSTOMER',
								name: 'PHONE',
								tourUserCustomFieldEnumValues: null,
								displayName: 'Phone',
								dataType: 'STRING',
							},
							{
								id: 135345,
								errorMessage: null,
								required: true,
								tourId: 17000,
								maxLength: null,
								maxValue: null,
								minLength: null,
								minValue: null,
								value: '',
								level: 'PRIMARY_CUSTOMER',
								name: 'CUSTOM',
								tourUserCustomFieldEnumValues: null,
								displayName: 'Pickup Location',
								dataType: 'STRING',
								customFieldType: 'STRING',
							},
						],
						id: 17000,
						name: 'Limited Time Deal - Buy 1 Get 1 Free',
						duration: 21600000,
						inventoryType: 'FIXED_START_FIXED_DURATION',
						minPax: 1,
						maxPax: 10,
						cashbackValue: 5,
						cashbackType: 'PERCENTAGE',
						variantId: 42612,
						parentProductName:
							'Limited Time Buy 1 Get 1 Free Deal: Premium Arabian Dunes Desert Safari with Bedouin Camp Experience',
						variantName: 'Limited Time Deal - Buy 1 Get 1 Free',
						productId: 9379,
						ticketDeliveryInfo: null,
						confirmedTicketInfo: null,
						variantInfo:
							'- This offer applies to the shared safari experience',
						language: 'EN',
						boosterTags: [],
					},
					{
						userFields: [
							{
								id: 141741,
								errorMessage: 'Please enter your full name',
								required: true,
								tourId: 44448,
								maxLength: 80,
								maxValue: null,
								minLength: 3,
								minValue: null,
								value: '',
								level: 'PRIMARY_CUSTOMER',
								name: 'NAME',
								tourUserCustomFieldEnumValues: null,
								displayName: 'Full Name',
								dataType: 'STRING',
							},
							{
								id: 141742,
								errorMessage: 'Please enter a valid email',
								required: true,
								tourId: 44448,
								maxLength: null,
								maxValue: null,
								minLength: 5,
								minValue: null,
								value: '',
								level: 'PRIMARY_CUSTOMER',
								name: 'EMAIL',
								tourUserCustomFieldEnumValues: null,
								displayName: 'Email',
								dataType: 'STRING',
							},
							{
								id: 141743,
								errorMessage: null,
								required: true,
								tourId: 44448,
								maxLength: 40,
								maxValue: null,
								minLength: null,
								minValue: null,
								value: '',
								level: 'PRIMARY_CUSTOMER',
								name: 'PHONE',
								tourUserCustomFieldEnumValues: null,
								displayName: 'Phone',
								dataType: 'STRING',
							},
							{
								id: 141744,
								errorMessage: null,
								required: true,
								tourId: 44448,
								maxLength: null,
								maxValue: null,
								minLength: null,
								minValue: null,
								value: '',
								level: 'PRIMARY_CUSTOMER',
								name: 'CUSTOM',
								tourUserCustomFieldEnumValues: null,
								displayName: 'Pickup Location',
								dataType: 'STRING',
								customFieldType: 'STRING',
							},
						],
						id: 44448,
						name: 'Private 4x4 Transfer ',
						duration: 21600000,
						inventoryType: 'FIXED_START_FIXED_DURATION',
						minPax: 1,
						maxPax: 6,
						cashbackValue: 5,
						cashbackType: 'PERCENTAGE',
						variantId: 44522,
						parentProductName:
							'Limited Time Buy 1 Get 1 Free Deal: Premium Arabian Dunes Desert Safari with Bedouin Camp Experience',
						variantName: 'Private 4x4 Transfer',
						productId: 9379,
						ticketDeliveryInfo: null,
						confirmedTicketInfo: null,
						variantInfo:
							'- Each car can accommodate upto 6 pax.\r\n- Please note there is no B1G1 offer on the private transfer.',
						language: 'EN',
						boosterTags: [],
					},
				],
				tourMap: {
					'17000': [
						{
							userFields: [
								{
									id: 135053,
									errorMessage: 'Please enter your full name',
									required: true,
									tourId: 17000,
									maxLength: 80,
									maxValue: null,
									minLength: 3,
									minValue: null,
									value: '',
									level: 'PRIMARY_CUSTOMER',
									name: 'NAME',
									tourUserCustomFieldEnumValues: null,
									displayName: 'Full Name',
									dataType: 'STRING',
								},
								{
									id: 135054,
									errorMessage: 'Please enter a valid email',
									required: true,
									tourId: 17000,
									maxLength: null,
									maxValue: null,
									minLength: 5,
									minValue: null,
									value: '',
									level: 'PRIMARY_CUSTOMER',
									name: 'EMAIL',
									tourUserCustomFieldEnumValues: null,
									displayName: 'Email',
									dataType: 'STRING',
								},
								{
									id: 135055,
									errorMessage: null,
									required: true,
									tourId: 17000,
									maxLength: 40,
									maxValue: null,
									minLength: null,
									minValue: null,
									value: '',
									level: 'PRIMARY_CUSTOMER',
									name: 'PHONE',
									tourUserCustomFieldEnumValues: null,
									displayName: 'Phone',
									dataType: 'STRING',
								},
								{
									id: 135345,
									errorMessage: null,
									required: true,
									tourId: 17000,
									maxLength: null,
									maxValue: null,
									minLength: null,
									minValue: null,
									value: '',
									level: 'PRIMARY_CUSTOMER',
									name: 'CUSTOM',
									tourUserCustomFieldEnumValues: null,
									displayName: 'Pickup Location',
									dataType: 'STRING',
									customFieldType: 'STRING',
								},
							],
							id: 17000,
							name: 'Limited Time Deal - Buy 1 Get 1 Free',
							duration: 21600000,
							inventoryType: 'FIXED_START_FIXED_DURATION',
							minPax: 1,
							maxPax: 10,
							cashbackValue: 5,
							cashbackType: 'PERCENTAGE',
							variantId: 42612,
							parentProductName:
								'Limited Time Buy 1 Get 1 Free Deal: Premium Arabian Dunes Desert Safari with Bedouin Camp Experience',
							variantName: 'Limited Time Deal - Buy 1 Get 1 Free',
							productId: 9379,
							ticketDeliveryInfo: null,
							confirmedTicketInfo: null,
							variantInfo:
								'- This offer applies to the shared safari experience',
							language: 'EN',
							boosterTags: [],
						},
					],
					'44448': [
						{
							userFields: [
								{
									id: 141741,
									errorMessage: 'Please enter your full name',
									required: true,
									tourId: 44448,
									maxLength: 80,
									maxValue: null,
									minLength: 3,
									minValue: null,
									value: '',
									level: 'PRIMARY_CUSTOMER',
									name: 'NAME',
									tourUserCustomFieldEnumValues: null,
									displayName: 'Full Name',
									dataType: 'STRING',
								},
								{
									id: 141742,
									errorMessage: 'Please enter a valid email',
									required: true,
									tourId: 44448,
									maxLength: null,
									maxValue: null,
									minLength: 5,
									minValue: null,
									value: '',
									level: 'PRIMARY_CUSTOMER',
									name: 'EMAIL',
									tourUserCustomFieldEnumValues: null,
									displayName: 'Email',
									dataType: 'STRING',
								},
								{
									id: 141743,
									errorMessage: null,
									required: true,
									tourId: 44448,
									maxLength: 40,
									maxValue: null,
									minLength: null,
									minValue: null,
									value: '',
									level: 'PRIMARY_CUSTOMER',
									name: 'PHONE',
									tourUserCustomFieldEnumValues: null,
									displayName: 'Phone',
									dataType: 'STRING',
								},
								{
									id: 141744,
									errorMessage: null,
									required: true,
									tourId: 44448,
									maxLength: null,
									maxValue: null,
									minLength: null,
									minValue: null,
									value: '',
									level: 'PRIMARY_CUSTOMER',
									name: 'CUSTOM',
									tourUserCustomFieldEnumValues: null,
									displayName: 'Pickup Location',
									dataType: 'STRING',
									customFieldType: 'STRING',
								},
							],
							id: 44448,
							name: 'Private 4x4 Transfer ',
							duration: 21600000,
							inventoryType: 'FIXED_START_FIXED_DURATION',
							minPax: 1,
							maxPax: 6,
							cashbackValue: 5,
							cashbackType: 'PERCENTAGE',
							variantId: 44522,
							parentProductName:
								'Limited Time Buy 1 Get 1 Free Deal: Premium Arabian Dunes Desert Safari with Bedouin Camp Experience',
							variantName: 'Private 4x4 Transfer',
							productId: 9379,
							ticketDeliveryInfo: null,
							confirmedTicketInfo: null,
							variantInfo:
								'- Each car can accommodate upto 6 pax.\r\n- Please note there is no B1G1 offer on the private transfer.',
							language: 'EN',
							boosterTags: [],
						},
					],
				},
				tourIds: [17000, 44448],
				inventoryMap: {
					'2023-09-20': {
						'44448': [
							{
								startDate: '2023-09-20',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-09-25': {
						'17000': [
							{
								startDate: '2023-09-25',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-09-25',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-09-28': {
						'17000': [
							{
								startDate: '2023-09-28',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-09-28',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-09-29': {
						'17000': [
							{
								startDate: '2023-09-29',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-09-29',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-09-30': {
						'17000': [
							{
								startDate: '2023-09-30',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-09-30',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-10-01': {
						'17000': [
							{
								startDate: '2023-10-01',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-10-01',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-10-02': {
						'17000': [
							{
								startDate: '2023-10-02',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-10-02',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-10-03': {
						'17000': [
							{
								startDate: '2023-10-03',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-10-03',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-09': {
						'17000': [
							{
								startDate: '2023-12-09',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-12-09',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-10': {
						'17000': [
							{
								startDate: '2023-12-10',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-12-10',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-11': {
						'17000': [
							{
								startDate: '2023-12-11',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-12-11',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-12': {
						'17000': [
							{
								startDate: '2023-12-12',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-12-12',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-13': {
						'17000': [
							{
								startDate: '2023-12-13',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-12-13',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-14': {
						'17000': [
							{
								startDate: '2023-12-14',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-12-14',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-15': {
						'17000': [
							{
								startDate: '2023-12-15',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-12-15',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-16': {
						'17000': [
							{
								startDate: '2023-12-16',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-12-16',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-17': {
						'17000': [
							{
								startDate: '2023-12-17',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-12-17',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-18': {
						'17000': [
							{
								startDate: '2023-12-18',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-12-18',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
				},
				inventoryMapByDateTime: {
					'2023-09-20': {
						'09:30:00': [
							{
								startDate: '2023-09-20',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-09-25': {
						'09:30:00': [
							{
								startDate: '2023-09-25',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-09-25',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-09-28': {
						'09:30:00': [
							{
								startDate: '2023-09-28',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-09-28',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-09-29': {
						'09:30:00': [
							{
								startDate: '2023-09-29',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-09-29',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-09-30': {
						'09:30:00': [
							{
								startDate: '2023-09-30',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-09-30',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-10-01': {
						'09:30:00': [
							{
								startDate: '2023-10-01',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-10-01',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-10-02': {
						'09:30:00': [
							{
								startDate: '2023-10-02',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-10-02',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-10-03': {
						'09:30:00': [
							{
								startDate: '2023-10-03',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-10-03',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-09': {
						'09:30:00': [
							{
								startDate: '2023-12-09',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-12-09',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-10': {
						'09:30:00': [
							{
								startDate: '2023-12-10',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-12-10',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-11': {
						'09:30:00': [
							{
								startDate: '2023-12-11',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-12-11',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-12': {
						'09:30:00': [
							{
								startDate: '2023-12-12',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-12-12',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-13': {
						'09:30:00': [
							{
								startDate: '2023-12-13',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-12-13',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-14': {
						'09:30:00': [
							{
								startDate: '2023-12-14',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-12-14',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-15': {
						'09:30:00': [
							{
								startDate: '2023-12-15',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-12-15',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-16': {
						'09:30:00': [
							{
								startDate: '2023-12-16',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-12-16',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-17': {
						'09:30:00': [
							{
								startDate: '2023-12-17',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-12-17',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-18': {
						'09:30:00': [
							{
								startDate: '2023-12-18',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-12-18',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
				},
				inventoryMapByTourDate: {
					'17000': {
						'2023-09-25': [
							{
								startDate: '2023-09-25',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-09-28': [
							{
								startDate: '2023-09-28',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-09-29': [
							{
								startDate: '2023-09-29',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-09-30': [
							{
								startDate: '2023-09-30',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-10-01': [
							{
								startDate: '2023-10-01',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-10-02': [
							{
								startDate: '2023-10-02',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-10-03': [
							{
								startDate: '2023-10-03',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-09': [
							{
								startDate: '2023-12-09',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-10': [
							{
								startDate: '2023-12-10',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-11': [
							{
								startDate: '2023-12-11',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-12': [
							{
								startDate: '2023-12-12',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-13': [
							{
								startDate: '2023-12-13',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-14': [
							{
								startDate: '2023-12-14',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-15': [
							{
								startDate: '2023-12-15',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-16': [
							{
								startDate: '2023-12-16',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-17': [
							{
								startDate: '2023-12-17',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-18': [
							{
								startDate: '2023-12-18',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'44448': {
						'2023-09-20': [
							{
								startDate: '2023-09-20',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-09-25': [
							{
								startDate: '2023-09-25',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-09-28': [
							{
								startDate: '2023-09-28',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-09-29': [
							{
								startDate: '2023-09-29',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-09-30': [
							{
								startDate: '2023-09-30',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-10-01': [
							{
								startDate: '2023-10-01',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-10-02': [
							{
								startDate: '2023-10-02',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-10-03': [
							{
								startDate: '2023-10-03',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-09': [
							{
								startDate: '2023-12-09',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-10': [
							{
								startDate: '2023-12-10',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-11': [
							{
								startDate: '2023-12-11',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-12': [
							{
								startDate: '2023-12-12',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-13': [
							{
								startDate: '2023-12-13',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-14': [
							{
								startDate: '2023-12-14',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-15': [
							{
								startDate: '2023-12-15',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-16': [
							{
								startDate: '2023-12-16',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-17': [
							{
								startDate: '2023-12-17',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-18': [
							{
								startDate: '2023-12-18',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
				},
				sortedInventoryDates: [
					'2023-09-20',
					'2023-09-25',
					'2023-09-28',
					'2023-09-29',
					'2023-09-30',
					'2023-10-01',
					'2023-10-02',
					'2023-10-03',
					'2023-12-09',
					'2023-12-10',
					'2023-12-11',
					'2023-12-12',
					'2023-12-13',
					'2023-12-14',
					'2023-12-15',
					'2023-12-16',
					'2023-12-17',
					'2023-12-18',
				],
				sortedInventoryDatesByTour: {
					'17000': [
						'2023-09-25',
						'2023-09-28',
						'2023-09-29',
						'2023-09-30',
						'2023-10-01',
						'2023-10-02',
						'2023-10-03',
						'2023-12-09',
						'2023-12-10',
						'2023-12-11',
						'2023-12-12',
						'2023-12-13',
						'2023-12-14',
						'2023-12-15',
						'2023-12-16',
						'2023-12-17',
						'2023-12-18',
					],
					'44448': [
						'2023-09-20',
						'2023-09-25',
						'2023-09-28',
						'2023-09-29',
						'2023-09-30',
						'2023-10-01',
						'2023-10-02',
						'2023-10-03',
						'2023-12-09',
						'2023-12-10',
						'2023-12-11',
						'2023-12-12',
						'2023-12-13',
						'2023-12-14',
						'2023-12-15',
						'2023-12-16',
						'2023-12-17',
						'2023-12-18',
					],
				},
				inventoryMapByDate: {
					'2023-09-20': [
						{
							startDate: '2023-09-20',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
					],
					'2023-09-25': [
						{
							startDate: '2023-09-25',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-09-25',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-09-28': [
						{
							startDate: '2023-09-28',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-09-28',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-09-29': [
						{
							startDate: '2023-09-29',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-09-29',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-09-30': [
						{
							startDate: '2023-09-30',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-09-30',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-10-01': [
						{
							startDate: '2023-10-01',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-10-01',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-10-02': [
						{
							startDate: '2023-10-02',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-10-02',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-10-03': [
						{
							startDate: '2023-10-03',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-10-03',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-12-09': [
						{
							startDate: '2023-12-09',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-12-09',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-12-10': [
						{
							startDate: '2023-12-10',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-12-10',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-12-11': [
						{
							startDate: '2023-12-11',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-12-11',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-12-12': [
						{
							startDate: '2023-12-12',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-12-12',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-12-13': [
						{
							startDate: '2023-12-13',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-12-13',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-12-14': [
						{
							startDate: '2023-12-14',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-12-14',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-12-15': [
						{
							startDate: '2023-12-15',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-12-15',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-12-16': [
						{
							startDate: '2023-12-16',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-12-16',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-12-17': [
						{
							startDate: '2023-12-17',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-12-17',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-12-18': [
						{
							startDate: '2023-12-18',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-12-18',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
				},
				availabilities: [
					{
						startDate: '2023-09-20',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-09-25',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-09-25',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-09-28',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-09-28',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-09-29',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-09-29',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-09-30',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-09-30',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-10-01',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-10-01',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-10-02',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-10-02',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-10-03',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-10-03',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-09',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-09',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-10',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-10',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-11',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-11',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-12',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-12',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-13',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-13',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-14',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-14',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-15',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-15',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-16',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-16',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-17',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-17',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-18',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-18',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
				],
				fromDate: '2023-12-10',
				toDate: '2023-12-19',
				currencyCode: 'INR',
				seatingChartUpload: null,
				seatmapEmbeddedUrlV2: null,
				seatmapEmbeddedUrl: null,
				currency: {
					code: 'INR',
					currencyName: 'Indian Rupee',
					symbol: 'INR',
					localSymbol: '₹',
					precision: 0,
					currency: 'INR',
				},
			},
		},
		byProductIdCopy: {
			'9379': {
				variants: [
					{
						id: 42612,
						name: 'Limited Time Deal - Buy 1 Get 1 Free',
						productId: 9379,
						ticketDeliveryInfo:
							'<ul>\n<li>\n<p>Your voucher will be emailed to you instantly.</p>\n</li>\n<li>\n<p>These vouchers can be redeemed anytime during the validity period. Please notify us of your desired date of visit and our customer support team will reach out to you with a confirmation of your visit.</p>\n</li>\n<li>\n<p>Please display the voucher on your mobile phone with a valid photo ID during the pick-up.</p>\n</li>\n</ul>\n<h3>Hotel Transfers</h3>\n<ul>\n<li>\n<p>This ticket includes hotel pick-ups and drop-offs.</p>\n</li>\n<li>\n<p>If your hotel is not in the pick-up zone, you will be provided with the nearest pick-up location.</p>\n</li>\n<li>\n<p>On the day of your tour, please arrive at your hotel lobby 10-15 minutes prior to the scheduled pick-up time.</p>\n</li>\n<li>\n<p>If your hotel does not have a lobby, please wait at the entrance of your hotel.</p>\n</li>\n</ul>',
						confirmedTicketInfo: null,
						variantInfo:
							'- This offer applies to the shared safari experience',
						language: 'EN',
						listingPrice: {
							currencyCode: 'INR',
							originalPrice: 12461,
							finalPrice: 6231,
							minimumPayablePrice: 6231,
							type: 'PER_PERSON',
							otherPricesExist: false,
							bestDiscount: 50,
							cashbackValue: 5,
							cashbackType: 'PERCENTAGE',
							groupSize: null,
						},
						tours: [
							{
								id: 17000,
								name: 'Limited Time Deal - Buy 1 Get 1 Free',
								duration: 21600000,
								inventoryType: 'FIXED_START_FIXED_DURATION',
								minPax: 1,
								maxPax: 10,
								cashbackValue: 5,
								cashbackType: 'PERCENTAGE',
								userFields: [
									{
										id: 135053,
										tourId: 17000,
										type: {
											displayName: 'Full Name',
											dataType: 'STRING',
											regex: '\\s*[^\\s]+\\s+[^\\s]+.*',
											minLength: 3,
											maxLength: 80,
											minValue: null,
											maxValue: null,
											errorMessage:
												'Please enter your full name',
											name: 'NAME',
										},
										level: 'PRIMARY_CUSTOMER',
										required: true,
										isDeleted: null,
										lastModificationTimestamp: null,
										tourUserCustomField: {
											id: null,
											tourUserFieldId: null,
											name: null,
											type: null,
											creationTimeStamp: null,
											lastModificationTimestamp: null,
											tourUserCustomFieldEnumValues: null,
										},
									},
									{
										id: 135054,
										tourId: 17000,
										type: {
											displayName: 'Email',
											dataType: 'STRING',
											regex: "(?i)^((([a-z]|\\d|[!#\\$%&'\\*\\+\\-\\/=\\?\\^_`{\\|}~]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])+(\\.([a-z]|\\d|[!#\\$%&'\\*\\+\\-\\/=\\?\\^_`{\\|}~]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])+)*)|((\\x22)((((\\x20|\\x09)*(\\x0d\\x0a))?(\\x20|\\x09)+)?(([\\x01-\\x08\\x0b\\x0c\\x0e-\\x1f\\x7f]|\\x21|[\\x23-\\x5b]|[\\x5d-\\x7e]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(\\\\([\\x01-\\x09\\x0b\\x0c\\x0d-\\x7f]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF]))))*(((\\x20|\\x09)*(\\x0d\\x0a))?(\\x20|\\x09)+)?(\\x22)))@((([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])([a-z]|\\d|-|\\.|_|~|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])*([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])))\\.)+(([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])([a-z]|\\d|-|\\.|_|~|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])*([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])))+(\\s*,\\s*((([a-z]|\\d|[!#\\$%&'\\*\\+\\-\\/=\\?\\^_`{\\|}~]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])+(\\.([a-z]|\\d|[!#\\$%&'\\*\\+\\-\\/=\\?\\^_`{\\|}~]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])+)*)|((\\x22)((((\\x20|\\x09)*(\\x0d\\x0a))?(\\x20|\\x09)+)?(([\\x01-\\x08\\x0b\\x0c\\x0e-\\x1f\\x7f]|\\x21|[\\x23-\\x5b]|[\\x5d-\\x7e]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(\\\\([\\x01-\\x09\\x0b\\x0c\\x0d-\\x7f]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF]))))*(((\\x20|\\x09)*(\\x0d\\x0a))?(\\x20|\\x09)+)?(\\x22)))@((([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])([a-z]|\\d|-|\\.|_|~|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])*([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])))\\.)+(([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])([a-z]|\\d|-|\\.|_|~|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])*([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])))+)*$",
											minLength: 5,
											maxLength: null,
											minValue: null,
											maxValue: null,
											errorMessage:
												'Please enter a valid email',
											name: 'EMAIL',
										},
										level: 'PRIMARY_CUSTOMER',
										required: true,
										isDeleted: null,
										lastModificationTimestamp: null,
										tourUserCustomField: {
											id: null,
											tourUserFieldId: null,
											name: null,
											type: null,
											creationTimeStamp: null,
											lastModificationTimestamp: null,
											tourUserCustomFieldEnumValues: null,
										},
									},
									{
										id: 135055,
										tourId: 17000,
										type: {
											displayName: 'Phone',
											dataType: 'STRING',
											regex: null,
											minLength: null,
											maxLength: 40,
											minValue: null,
											maxValue: null,
											errorMessage: null,
											name: 'PHONE',
										},
										level: 'PRIMARY_CUSTOMER',
										required: true,
										isDeleted: null,
										lastModificationTimestamp: null,
										tourUserCustomField: {
											id: null,
											tourUserFieldId: null,
											name: null,
											type: null,
											creationTimeStamp: null,
											lastModificationTimestamp: null,
											tourUserCustomFieldEnumValues: null,
										},
									},
									{
										id: 135345,
										tourId: 17000,
										type: {
											displayName: 'Custom',
											dataType: null,
											regex: null,
											minLength: null,
											maxLength: null,
											minValue: null,
											maxValue: null,
											errorMessage: null,
											name: 'CUSTOM',
										},
										level: 'PRIMARY_CUSTOMER',
										required: true,
										isDeleted: null,
										lastModificationTimestamp: null,
										tourUserCustomField: {
											id: 11133,
											tourUserFieldId: 135345,
											name: 'Pickup Location',
											type: 'STRING',
											creationTimeStamp: null,
											lastModificationTimestamp: null,
											tourUserCustomFieldEnumValues: null,
										},
									},
								],
								variantId: 42612,
								parentProductName:
									'Limited Time Buy 1 Get 1 Free Deal: Premium Arabian Dunes Desert Safari with Bedouin Camp Experience',
								variantName:
									'Limited Time Deal - Buy 1 Get 1 Free',
								productId: 9379,
								ticketDeliveryInfo: null,
								confirmedTicketInfo: null,
								variantInfo:
									'- This offer applies to the shared safari experience',
								language: 'EN',
								boosterTags: [],
							},
						],
						boosterTags: [],
						openDated: false,
					},
					{
						id: 44522,
						name: 'Private 4x4 Transfer',
						productId: 9379,
						ticketDeliveryInfo:
							'<ul>\n<li>\n<p>Your voucher will be emailed to you instantly.</p>\n</li>\n<li>\n<p>These vouchers can be redeemed anytime during the validity period. Please notify us of your desired date of visit and our customer support team will reach out to you with a confirmation of your visit.</p>\n</li>\n<li>\n<p>Please display the voucher on your mobile phone with a valid photo ID during the pick-up.</p>\n</li>\n</ul>\n<h3>Hotel Transfers</h3>\n<ul>\n<li>\n<p>This ticket includes hotel pick-ups and drop-offs.</p>\n</li>\n<li>\n<p>If your hotel is not in the pick-up zone, you will be provided with the nearest pick-up location.</p>\n</li>\n<li>\n<p>On the day of your tour, please arrive at your hotel lobby 10-15 minutes prior to the scheduled pick-up time.</p>\n</li>\n<li>\n<p>If your hotel does not have a lobby, please wait at the entrance of your hotel.</p>\n</li>\n</ul>',
						confirmedTicketInfo: null,
						variantInfo:
							'- Each car can accommodate upto 6 pax.\r\n- Please note there is no B1G1 offer on the private transfer.',
						language: 'EN',
						listingPrice: {
							currencyCode: 'INR',
							originalPrice: 29454,
							finalPrice: 23563,
							minimumPayablePrice: 23563,
							type: 'PER_PERSON',
							otherPricesExist: false,
							bestDiscount: 20,
							cashbackValue: 5,
							cashbackType: 'PERCENTAGE',
							groupSize: null,
						},
						tours: [
							{
								id: 44448,
								name: 'Private 4x4 Transfer ',
								duration: 21600000,
								inventoryType: 'FIXED_START_FIXED_DURATION',
								minPax: 1,
								maxPax: 6,
								cashbackValue: 5,
								cashbackType: 'PERCENTAGE',
								userFields: [
									{
										id: 141741,
										tourId: 44448,
										type: {
											displayName: 'Full Name',
											dataType: 'STRING',
											regex: '\\s*[^\\s]+\\s+[^\\s]+.*',
											minLength: 3,
											maxLength: 80,
											minValue: null,
											maxValue: null,
											errorMessage:
												'Please enter your full name',
											name: 'NAME',
										},
										level: 'PRIMARY_CUSTOMER',
										required: true,
										isDeleted: null,
										lastModificationTimestamp: null,
										tourUserCustomField: {
											id: null,
											tourUserFieldId: null,
											name: null,
											type: null,
											creationTimeStamp: null,
											lastModificationTimestamp: null,
											tourUserCustomFieldEnumValues: null,
										},
									},
									{
										id: 141742,
										tourId: 44448,
										type: {
											displayName: 'Email',
											dataType: 'STRING',
											regex: "(?i)^((([a-z]|\\d|[!#\\$%&'\\*\\+\\-\\/=\\?\\^_`{\\|}~]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])+(\\.([a-z]|\\d|[!#\\$%&'\\*\\+\\-\\/=\\?\\^_`{\\|}~]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])+)*)|((\\x22)((((\\x20|\\x09)*(\\x0d\\x0a))?(\\x20|\\x09)+)?(([\\x01-\\x08\\x0b\\x0c\\x0e-\\x1f\\x7f]|\\x21|[\\x23-\\x5b]|[\\x5d-\\x7e]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(\\\\([\\x01-\\x09\\x0b\\x0c\\x0d-\\x7f]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF]))))*(((\\x20|\\x09)*(\\x0d\\x0a))?(\\x20|\\x09)+)?(\\x22)))@((([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])([a-z]|\\d|-|\\.|_|~|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])*([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])))\\.)+(([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])([a-z]|\\d|-|\\.|_|~|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])*([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])))+(\\s*,\\s*((([a-z]|\\d|[!#\\$%&'\\*\\+\\-\\/=\\?\\^_`{\\|}~]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])+(\\.([a-z]|\\d|[!#\\$%&'\\*\\+\\-\\/=\\?\\^_`{\\|}~]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])+)*)|((\\x22)((((\\x20|\\x09)*(\\x0d\\x0a))?(\\x20|\\x09)+)?(([\\x01-\\x08\\x0b\\x0c\\x0e-\\x1f\\x7f]|\\x21|[\\x23-\\x5b]|[\\x5d-\\x7e]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(\\\\([\\x01-\\x09\\x0b\\x0c\\x0d-\\x7f]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF]))))*(((\\x20|\\x09)*(\\x0d\\x0a))?(\\x20|\\x09)+)?(\\x22)))@((([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])([a-z]|\\d|-|\\.|_|~|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])*([a-z]|\\d|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])))\\.)+(([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])|(([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])([a-z]|\\d|-|\\.|_|~|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])*([a-z]|[\\u00A0-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFEF])))+)*$",
											minLength: 5,
											maxLength: null,
											minValue: null,
											maxValue: null,
											errorMessage:
												'Please enter a valid email',
											name: 'EMAIL',
										},
										level: 'PRIMARY_CUSTOMER',
										required: true,
										isDeleted: null,
										lastModificationTimestamp: null,
										tourUserCustomField: {
											id: null,
											tourUserFieldId: null,
											name: null,
											type: null,
											creationTimeStamp: null,
											lastModificationTimestamp: null,
											tourUserCustomFieldEnumValues: null,
										},
									},
									{
										id: 141743,
										tourId: 44448,
										type: {
											displayName: 'Phone',
											dataType: 'STRING',
											regex: null,
											minLength: null,
											maxLength: 40,
											minValue: null,
											maxValue: null,
											errorMessage: null,
											name: 'PHONE',
										},
										level: 'PRIMARY_CUSTOMER',
										required: true,
										isDeleted: null,
										lastModificationTimestamp: null,
										tourUserCustomField: {
											id: null,
											tourUserFieldId: null,
											name: null,
											type: null,
											creationTimeStamp: null,
											lastModificationTimestamp: null,
											tourUserCustomFieldEnumValues: null,
										},
									},
									{
										id: 141744,
										tourId: 44448,
										type: {
											displayName: 'Custom',
											dataType: null,
											regex: null,
											minLength: null,
											maxLength: null,
											minValue: null,
											maxValue: null,
											errorMessage: null,
											name: 'CUSTOM',
										},
										level: 'PRIMARY_CUSTOMER',
										required: true,
										isDeleted: null,
										lastModificationTimestamp: null,
										tourUserCustomField: {
											id: 12399,
											tourUserFieldId: 141744,
											name: 'Pickup Location',
											type: 'STRING',
											creationTimeStamp: null,
											lastModificationTimestamp: null,
											tourUserCustomFieldEnumValues: null,
										},
									},
								],
								variantId: 44522,
								parentProductName:
									'Limited Time Buy 1 Get 1 Free Deal: Premium Arabian Dunes Desert Safari with Bedouin Camp Experience',
								variantName: 'Private 4x4 Transfer',
								productId: 9379,
								ticketDeliveryInfo: null,
								confirmedTicketInfo: null,
								variantInfo:
									'- Each car can accommodate upto 6 pax.\r\n- Please note there is no B1G1 offer on the private transfer.',
								language: 'EN',
								boosterTags: [],
							},
						],
						boosterTags: [],
						openDated: false,
					},
				],
				variantIds: [42612, 44522],
				tours: [
					{
						userFields: [
							{
								id: 135053,
								errorMessage: 'Please enter your full name',
								required: true,
								tourId: 17000,
								maxLength: 80,
								maxValue: null,
								minLength: 3,
								minValue: null,
								value: '',
								level: 'PRIMARY_CUSTOMER',
								name: 'NAME',
								tourUserCustomFieldEnumValues: null,
								displayName: 'Full Name',
								dataType: 'STRING',
							},
							{
								id: 135054,
								errorMessage: 'Please enter a valid email',
								required: true,
								tourId: 17000,
								maxLength: null,
								maxValue: null,
								minLength: 5,
								minValue: null,
								value: '',
								level: 'PRIMARY_CUSTOMER',
								name: 'EMAIL',
								tourUserCustomFieldEnumValues: null,
								displayName: 'Email',
								dataType: 'STRING',
							},
							{
								id: 135055,
								errorMessage: null,
								required: true,
								tourId: 17000,
								maxLength: 40,
								maxValue: null,
								minLength: null,
								minValue: null,
								value: '',
								level: 'PRIMARY_CUSTOMER',
								name: 'PHONE',
								tourUserCustomFieldEnumValues: null,
								displayName: 'Phone',
								dataType: 'STRING',
							},
							{
								id: 135345,
								errorMessage: null,
								required: true,
								tourId: 17000,
								maxLength: null,
								maxValue: null,
								minLength: null,
								minValue: null,
								value: '',
								level: 'PRIMARY_CUSTOMER',
								name: 'CUSTOM',
								tourUserCustomFieldEnumValues: null,
								displayName: 'Pickup Location',
								dataType: 'STRING',
								customFieldType: 'STRING',
							},
						],
						id: 17000,
						name: 'Limited Time Deal - Buy 1 Get 1 Free',
						duration: 21600000,
						inventoryType: 'FIXED_START_FIXED_DURATION',
						minPax: 1,
						maxPax: 10,
						cashbackValue: 5,
						cashbackType: 'PERCENTAGE',
						variantId: 42612,
						parentProductName:
							'Limited Time Buy 1 Get 1 Free Deal: Premium Arabian Dunes Desert Safari with Bedouin Camp Experience',
						variantName: 'Limited Time Deal - Buy 1 Get 1 Free',
						productId: 9379,
						ticketDeliveryInfo: null,
						confirmedTicketInfo: null,
						variantInfo:
							'- This offer applies to the shared safari experience',
						language: 'EN',
						boosterTags: [],
					},
					{
						userFields: [
							{
								id: 141741,
								errorMessage: 'Please enter your full name',
								required: true,
								tourId: 44448,
								maxLength: 80,
								maxValue: null,
								minLength: 3,
								minValue: null,
								value: '',
								level: 'PRIMARY_CUSTOMER',
								name: 'NAME',
								tourUserCustomFieldEnumValues: null,
								displayName: 'Full Name',
								dataType: 'STRING',
							},
							{
								id: 141742,
								errorMessage: 'Please enter a valid email',
								required: true,
								tourId: 44448,
								maxLength: null,
								maxValue: null,
								minLength: 5,
								minValue: null,
								value: '',
								level: 'PRIMARY_CUSTOMER',
								name: 'EMAIL',
								tourUserCustomFieldEnumValues: null,
								displayName: 'Email',
								dataType: 'STRING',
							},
							{
								id: 141743,
								errorMessage: null,
								required: true,
								tourId: 44448,
								maxLength: 40,
								maxValue: null,
								minLength: null,
								minValue: null,
								value: '',
								level: 'PRIMARY_CUSTOMER',
								name: 'PHONE',
								tourUserCustomFieldEnumValues: null,
								displayName: 'Phone',
								dataType: 'STRING',
							},
							{
								id: 141744,
								errorMessage: null,
								required: true,
								tourId: 44448,
								maxLength: null,
								maxValue: null,
								minLength: null,
								minValue: null,
								value: '',
								level: 'PRIMARY_CUSTOMER',
								name: 'CUSTOM',
								tourUserCustomFieldEnumValues: null,
								displayName: 'Pickup Location',
								dataType: 'STRING',
								customFieldType: 'STRING',
							},
						],
						id: 44448,
						name: 'Private 4x4 Transfer ',
						duration: 21600000,
						inventoryType: 'FIXED_START_FIXED_DURATION',
						minPax: 1,
						maxPax: 6,
						cashbackValue: 5,
						cashbackType: 'PERCENTAGE',
						variantId: 44522,
						parentProductName:
							'Limited Time Buy 1 Get 1 Free Deal: Premium Arabian Dunes Desert Safari with Bedouin Camp Experience',
						variantName: 'Private 4x4 Transfer',
						productId: 9379,
						ticketDeliveryInfo: null,
						confirmedTicketInfo: null,
						variantInfo:
							'- Each car can accommodate upto 6 pax.\r\n- Please note there is no B1G1 offer on the private transfer.',
						language: 'EN',
						boosterTags: [],
					},
				],
				tourMap: {
					'17000': [
						{
							userFields: [
								{
									id: 135053,
									errorMessage: 'Please enter your full name',
									required: true,
									tourId: 17000,
									maxLength: 80,
									maxValue: null,
									minLength: 3,
									minValue: null,
									value: '',
									level: 'PRIMARY_CUSTOMER',
									name: 'NAME',
									tourUserCustomFieldEnumValues: null,
									displayName: 'Full Name',
									dataType: 'STRING',
								},
								{
									id: 135054,
									errorMessage: 'Please enter a valid email',
									required: true,
									tourId: 17000,
									maxLength: null,
									maxValue: null,
									minLength: 5,
									minValue: null,
									value: '',
									level: 'PRIMARY_CUSTOMER',
									name: 'EMAIL',
									tourUserCustomFieldEnumValues: null,
									displayName: 'Email',
									dataType: 'STRING',
								},
								{
									id: 135055,
									errorMessage: null,
									required: true,
									tourId: 17000,
									maxLength: 40,
									maxValue: null,
									minLength: null,
									minValue: null,
									value: '',
									level: 'PRIMARY_CUSTOMER',
									name: 'PHONE',
									tourUserCustomFieldEnumValues: null,
									displayName: 'Phone',
									dataType: 'STRING',
								},
								{
									id: 135345,
									errorMessage: null,
									required: true,
									tourId: 17000,
									maxLength: null,
									maxValue: null,
									minLength: null,
									minValue: null,
									value: '',
									level: 'PRIMARY_CUSTOMER',
									name: 'CUSTOM',
									tourUserCustomFieldEnumValues: null,
									displayName: 'Pickup Location',
									dataType: 'STRING',
									customFieldType: 'STRING',
								},
							],
							id: 17000,
							name: 'Limited Time Deal - Buy 1 Get 1 Free',
							duration: 21600000,
							inventoryType: 'FIXED_START_FIXED_DURATION',
							minPax: 1,
							maxPax: 10,
							cashbackValue: 5,
							cashbackType: 'PERCENTAGE',
							variantId: 42612,
							parentProductName:
								'Limited Time Buy 1 Get 1 Free Deal: Premium Arabian Dunes Desert Safari with Bedouin Camp Experience',
							variantName: 'Limited Time Deal - Buy 1 Get 1 Free',
							productId: 9379,
							ticketDeliveryInfo: null,
							confirmedTicketInfo: null,
							variantInfo:
								'- This offer applies to the shared safari experience',
							language: 'EN',
							boosterTags: [],
						},
					],
					'44448': [
						{
							userFields: [
								{
									id: 141741,
									errorMessage: 'Please enter your full name',
									required: true,
									tourId: 44448,
									maxLength: 80,
									maxValue: null,
									minLength: 3,
									minValue: null,
									value: '',
									level: 'PRIMARY_CUSTOMER',
									name: 'NAME',
									tourUserCustomFieldEnumValues: null,
									displayName: 'Full Name',
									dataType: 'STRING',
								},
								{
									id: 141742,
									errorMessage: 'Please enter a valid email',
									required: true,
									tourId: 44448,
									maxLength: null,
									maxValue: null,
									minLength: 5,
									minValue: null,
									value: '',
									level: 'PRIMARY_CUSTOMER',
									name: 'EMAIL',
									tourUserCustomFieldEnumValues: null,
									displayName: 'Email',
									dataType: 'STRING',
								},
								{
									id: 141743,
									errorMessage: null,
									required: true,
									tourId: 44448,
									maxLength: 40,
									maxValue: null,
									minLength: null,
									minValue: null,
									value: '',
									level: 'PRIMARY_CUSTOMER',
									name: 'PHONE',
									tourUserCustomFieldEnumValues: null,
									displayName: 'Phone',
									dataType: 'STRING',
								},
								{
									id: 141744,
									errorMessage: null,
									required: true,
									tourId: 44448,
									maxLength: null,
									maxValue: null,
									minLength: null,
									minValue: null,
									value: '',
									level: 'PRIMARY_CUSTOMER',
									name: 'CUSTOM',
									tourUserCustomFieldEnumValues: null,
									displayName: 'Pickup Location',
									dataType: 'STRING',
									customFieldType: 'STRING',
								},
							],
							id: 44448,
							name: 'Private 4x4 Transfer ',
							duration: 21600000,
							inventoryType: 'FIXED_START_FIXED_DURATION',
							minPax: 1,
							maxPax: 6,
							cashbackValue: 5,
							cashbackType: 'PERCENTAGE',
							variantId: 44522,
							parentProductName:
								'Limited Time Buy 1 Get 1 Free Deal: Premium Arabian Dunes Desert Safari with Bedouin Camp Experience',
							variantName: 'Private 4x4 Transfer',
							productId: 9379,
							ticketDeliveryInfo: null,
							confirmedTicketInfo: null,
							variantInfo:
								'- Each car can accommodate upto 6 pax.\r\n- Please note there is no B1G1 offer on the private transfer.',
							language: 'EN',
							boosterTags: [],
						},
					],
				},
				tourIds: [17000, 44448],
				inventoryMap: {
					'2023-09-20': {
						'44448': [
							{
								startDate: '2023-09-20',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-09-25': {
						'17000': [
							{
								startDate: '2023-09-25',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-09-25',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-09-28': {
						'17000': [
							{
								startDate: '2023-09-28',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-09-28',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-09-29': {
						'17000': [
							{
								startDate: '2023-09-29',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-09-29',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-09-30': {
						'17000': [
							{
								startDate: '2023-09-30',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-09-30',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-10-01': {
						'17000': [
							{
								startDate: '2023-10-01',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-10-01',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-10-02': {
						'17000': [
							{
								startDate: '2023-10-02',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-10-02',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-10-03': {
						'17000': [
							{
								startDate: '2023-10-03',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-10-03',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-09': {
						'17000': [
							{
								startDate: '2023-12-09',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-12-09',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-10': {
						'17000': [
							{
								startDate: '2023-12-10',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-12-10',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-11': {
						'17000': [
							{
								startDate: '2023-12-11',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-12-11',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-12': {
						'17000': [
							{
								startDate: '2023-12-12',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-12-12',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-13': {
						'17000': [
							{
								startDate: '2023-12-13',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-12-13',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-14': {
						'17000': [
							{
								startDate: '2023-12-14',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-12-14',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-15': {
						'17000': [
							{
								startDate: '2023-12-15',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-12-15',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-16': {
						'17000': [
							{
								startDate: '2023-12-16',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-12-16',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-17': {
						'17000': [
							{
								startDate: '2023-12-17',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-12-17',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-18': {
						'17000': [
							{
								startDate: '2023-12-18',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'44448': [
							{
								startDate: '2023-12-18',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
				},
				inventoryMapByDateTime: {
					'2023-09-20': {
						'09:30:00': [
							{
								startDate: '2023-09-20',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-09-25': {
						'09:30:00': [
							{
								startDate: '2023-09-25',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-09-25',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-09-28': {
						'09:30:00': [
							{
								startDate: '2023-09-28',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-09-28',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-09-29': {
						'09:30:00': [
							{
								startDate: '2023-09-29',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-09-29',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-09-30': {
						'09:30:00': [
							{
								startDate: '2023-09-30',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-09-30',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-10-01': {
						'09:30:00': [
							{
								startDate: '2023-10-01',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-10-01',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-10-02': {
						'09:30:00': [
							{
								startDate: '2023-10-02',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-10-02',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-10-03': {
						'09:30:00': [
							{
								startDate: '2023-10-03',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-10-03',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-09': {
						'09:30:00': [
							{
								startDate: '2023-12-09',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-12-09',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-10': {
						'09:30:00': [
							{
								startDate: '2023-12-10',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-12-10',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-11': {
						'09:30:00': [
							{
								startDate: '2023-12-11',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-12-11',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-12': {
						'09:30:00': [
							{
								startDate: '2023-12-12',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-12-12',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-13': {
						'09:30:00': [
							{
								startDate: '2023-12-13',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-12-13',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-14': {
						'09:30:00': [
							{
								startDate: '2023-12-14',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-12-14',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-15': {
						'09:30:00': [
							{
								startDate: '2023-12-15',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-12-15',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-16': {
						'09:30:00': [
							{
								startDate: '2023-12-16',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-12-16',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-17': {
						'09:30:00': [
							{
								startDate: '2023-12-17',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-12-17',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'2023-12-18': {
						'09:30:00': [
							{
								startDate: '2023-12-18',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
							{
								startDate: '2023-12-18',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
				},
				inventoryMapByTourDate: {
					'17000': {
						'2023-09-25': [
							{
								startDate: '2023-09-25',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-09-28': [
							{
								startDate: '2023-09-28',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-09-29': [
							{
								startDate: '2023-09-29',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-09-30': [
							{
								startDate: '2023-09-30',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-10-01': [
							{
								startDate: '2023-10-01',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-10-02': [
							{
								startDate: '2023-10-02',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-10-03': [
							{
								startDate: '2023-10-03',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-09': [
							{
								startDate: '2023-12-09',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-10': [
							{
								startDate: '2023-12-10',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-11': [
							{
								startDate: '2023-12-11',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-12': [
							{
								startDate: '2023-12-12',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-13': [
							{
								startDate: '2023-12-13',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-14': [
							{
								startDate: '2023-12-14',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-15': [
							{
								startDate: '2023-12-15',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-16': [
							{
								startDate: '2023-12-16',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-17': [
							{
								startDate: '2023-12-17',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-18': [
							{
								startDate: '2023-12-18',
								startTime: '09:30:00',
								tourId: 17000,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'GENERAL',
											retailPrice: 12461,
											listingPrice: 6230,
											discount: 50,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['GENERAL'],
									},
								],
								paxValidation: {
									GENERAL: {
										displayName: 'General',
										description: '',
										minPax: 0,
										maxPax: 10,
										ageFrom: 3,
										ageTo: null,
									},
								},
							},
						],
					},
					'44448': {
						'2023-09-20': [
							{
								startDate: '2023-09-20',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-09-25': [
							{
								startDate: '2023-09-25',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-09-28': [
							{
								startDate: '2023-09-28',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-09-29': [
							{
								startDate: '2023-09-29',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-09-30': [
							{
								startDate: '2023-09-30',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-10-01': [
							{
								startDate: '2023-10-01',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-10-02': [
							{
								startDate: '2023-10-02',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-10-03': [
							{
								startDate: '2023-10-03',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-09': [
							{
								startDate: '2023-12-09',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-10': [
							{
								startDate: '2023-12-10',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-11': [
							{
								startDate: '2023-12-11',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-12': [
							{
								startDate: '2023-12-12',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-13': [
							{
								startDate: '2023-12-13',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-14': [
							{
								startDate: '2023-12-14',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-15': [
							{
								startDate: '2023-12-15',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-16': [
							{
								startDate: '2023-12-16',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-17': [
							{
								startDate: '2023-12-17',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
						'2023-12-18': [
							{
								startDate: '2023-12-18',
								startTime: '09:30:00',
								tourId: 44448,
								endTime: '21:30:00',
								priceProfile: {
									priceProfileType: 'PER_PERSON',
									persons: [
										{
											type: 'SMALL_GROUP',
											retailPrice: 29454,
											listingPrice: 23563,
											discount: 20,
										},
									],
									groups: [],
									people: 0,
								},
								paxAvailability: [
									{
										remaining: 1,
										availability: 'UNLIMITED',
										paxTypes: ['SMALL_GROUP'],
									},
								],
								paxValidation: {
									SMALL_GROUP: {
										displayName: 'Small Group',
										description: '(upto 6 people)',
										minPax: 0,
										maxPax: 6,
										ageFrom: null,
										ageTo: null,
									},
								},
							},
						],
					},
				},
				sortedInventoryDates: [
					'2023-09-20',
					'2023-09-25',
					'2023-09-28',
					'2023-09-29',
					'2023-09-30',
					'2023-10-01',
					'2023-10-02',
					'2023-10-03',
					'2023-12-09',
					'2023-12-10',
					'2023-12-11',
					'2023-12-12',
					'2023-12-13',
					'2023-12-14',
					'2023-12-15',
					'2023-12-16',
					'2023-12-17',
					'2023-12-18',
				],
				sortedInventoryDatesByTour: {
					'17000': [
						'2023-09-25',
						'2023-09-28',
						'2023-09-29',
						'2023-09-30',
						'2023-10-01',
						'2023-10-02',
						'2023-10-03',
						'2023-12-09',
						'2023-12-10',
						'2023-12-11',
						'2023-12-12',
						'2023-12-13',
						'2023-12-14',
						'2023-12-15',
						'2023-12-16',
						'2023-12-17',
						'2023-12-18',
					],
					'44448': [
						'2023-09-20',
						'2023-09-25',
						'2023-09-28',
						'2023-09-29',
						'2023-09-30',
						'2023-10-01',
						'2023-10-02',
						'2023-10-03',
						'2023-12-09',
						'2023-12-10',
						'2023-12-11',
						'2023-12-12',
						'2023-12-13',
						'2023-12-14',
						'2023-12-15',
						'2023-12-16',
						'2023-12-17',
						'2023-12-18',
					],
				},
				inventoryMapByDate: {
					'2023-09-20': [
						{
							startDate: '2023-09-20',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
					],
					'2023-09-25': [
						{
							startDate: '2023-09-25',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-09-25',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-09-28': [
						{
							startDate: '2023-09-28',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-09-28',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-09-29': [
						{
							startDate: '2023-09-29',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-09-29',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-09-30': [
						{
							startDate: '2023-09-30',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-09-30',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-10-01': [
						{
							startDate: '2023-10-01',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-10-01',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-10-02': [
						{
							startDate: '2023-10-02',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-10-02',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-10-03': [
						{
							startDate: '2023-10-03',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-10-03',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-12-09': [
						{
							startDate: '2023-12-09',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-12-09',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-12-10': [
						{
							startDate: '2023-12-10',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-12-10',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-12-11': [
						{
							startDate: '2023-12-11',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-12-11',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-12-12': [
						{
							startDate: '2023-12-12',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-12-12',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-12-13': [
						{
							startDate: '2023-12-13',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-12-13',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-12-14': [
						{
							startDate: '2023-12-14',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-12-14',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-12-15': [
						{
							startDate: '2023-12-15',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-12-15',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-12-16': [
						{
							startDate: '2023-12-16',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-12-16',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-12-17': [
						{
							startDate: '2023-12-17',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-12-17',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
					'2023-12-18': [
						{
							startDate: '2023-12-18',
							startTime: '09:30:00',
							tourId: 44448,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'SMALL_GROUP',
										retailPrice: 29454,
										listingPrice: 23563,
										discount: 20,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['SMALL_GROUP'],
								},
							],
							paxValidation: {
								SMALL_GROUP: {
									displayName: 'Small Group',
									description: '(upto 6 people)',
									minPax: 0,
									maxPax: 6,
									ageFrom: null,
									ageTo: null,
								},
							},
						},
						{
							startDate: '2023-12-18',
							startTime: '09:30:00',
							tourId: 17000,
							endTime: '21:30:00',
							priceProfile: {
								priceProfileType: 'PER_PERSON',
								persons: [
									{
										type: 'GENERAL',
										retailPrice: 12461,
										listingPrice: 6230,
										discount: 50,
									},
								],
								groups: [],
								people: 0,
							},
							paxAvailability: [
								{
									remaining: 1,
									availability: 'UNLIMITED',
									paxTypes: ['GENERAL'],
								},
							],
							paxValidation: {
								GENERAL: {
									displayName: 'General',
									description: '',
									minPax: 0,
									maxPax: 10,
									ageFrom: 3,
									ageTo: null,
								},
							},
						},
					],
				},
				availabilities: [
					{
						startDate: '2023-09-20',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-09-25',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-09-25',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-09-28',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-09-28',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-09-29',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-09-29',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-09-30',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-09-30',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-10-01',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-10-01',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-10-02',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-10-02',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-10-03',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-10-03',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-09',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-09',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-10',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-10',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-11',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-11',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-12',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-12',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-13',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-13',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-14',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-14',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-15',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-15',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-16',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-16',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-17',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-17',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-18',
						startTime: '09:30:00',
						tourId: 44448,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'SMALL_GROUP',
									retailPrice: 29454,
									listingPrice: 23563,
									discount: 20,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['SMALL_GROUP'],
							},
						],
						paxValidation: {
							SMALL_GROUP: {
								displayName: 'Small Group',
								description: '(upto 6 people)',
								minPax: 0,
								maxPax: 6,
								ageFrom: null,
								ageTo: null,
							},
						},
					},
					{
						startDate: '2023-12-18',
						startTime: '09:30:00',
						tourId: 17000,
						endTime: '21:30:00',
						priceProfile: {
							priceProfileType: 'PER_PERSON',
							persons: [
								{
									type: 'GENERAL',
									retailPrice: 12461,
									listingPrice: 6230,
									discount: 50,
								},
							],
							groups: [],
							people: 0,
						},
						paxAvailability: [
							{
								remaining: 1,
								availability: 'UNLIMITED',
								paxTypes: ['GENERAL'],
							},
						],
						paxValidation: {
							GENERAL: {
								displayName: 'General',
								description: '',
								minPax: 0,
								maxPax: 10,
								ageFrom: 3,
								ageTo: null,
							},
						},
					},
				],
				fromDate: '2023-12-10',
				toDate: '2023-12-19',
				currencyCode: 'INR',
				seatingChartUpload: null,
				seatmapEmbeddedUrlV2: null,
				seatmapEmbeddedUrl: null,
				currency: {
					code: 'INR',
					currencyName: 'Indian Rupee',
					symbol: 'INR',
					localSymbol: '₹',
					precision: 0,
					currency: 'INR',
				},
			},
		},
	},
};
