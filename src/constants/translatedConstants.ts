import type { TIntlAdapter } from 'I18n/types';

export type TFieldErrorSource = {
	CPUD_ERROR_NAME: string;
	CPUD_ERROR_EMAIL: string;
	CPUD_ERROR_PHONE: string;
	CPUD_ERROR_WEIGHT: string;
};

export type TFieldDescriptionSource = {
	CPUD_YOUR_TICKETS_SENT_HERE: string;
	CPUD_MENTION_COUNTRY: string;
};

export type TDescriptorSource = {
	PPD_FREE_CANCEL: string;
	PPD_HOTEL_PICKUP: string;
	PPD_SKIP_LINE: string;
	PPD_AUDIO_GUIDE: string;
	PPD_GUIDED_TOUR: string;
	PPD_VALIDITY: string;
	PPD_RETURN_TRANSFERS: string;
	PPD_MEALS_INCLUDED: string;
};

export const getFieldErrorSource = (intl: TIntlAdapter): TFieldErrorSource => {

	return {
		CPUD_ERROR_NAME: intl.getMessage<string>('CPUD_ERROR_NAME'),
		CPUD_ERROR_EMAIL: intl.getMessage<string>('CPUD_ERROR_EMAIL'),
		CPUD_ERROR_PHONE: intl.getMessage<string>('CPUD_ERROR_PHONE'),
		CPUD_ERROR_WEIGHT: intl.getMessage<string>('CPUD_ERROR_WEIGHT'),
	};
};

export const getFieldDescriptionSource = (
	intl: TIntlAdapter,
): TFieldDescriptionSource => {

	return {
		CPUD_YOUR_TICKETS_SENT_HERE: intl.getMessage<string>(
			'CPUD_YOUR_TICKETS_SENT_HERE',
		),
		CPUD_MENTION_COUNTRY: intl.getMessage<string>('CPUD_MENTION_COUNTRY'),
	};
};

export const getDescriptorSource = (
	intl: TIntlAdapter,
): TDescriptorSource => {

	return {
		PPD_FREE_CANCEL: intl.getMessage<string>('PPD_FREE_CANCEL'),
		PPD_HOTEL_PICKUP: intl.getMessage<string>('PPD_HOTEL_PICKUP'),
		PPD_SKIP_LINE: intl.getMessage<string>('PPD_SKIP_LINE'),
		PPD_AUDIO_GUIDE: intl.getMessage<string>('PPD_AUDIO_GUIDE'),
		PPD_GUIDED_TOUR: intl.getMessage<string>('PPD_GUIDED_TOUR'),
		PPD_VALIDITY: intl.getMessage<string>('PPD_VALIDITY'),
		PPD_RETURN_TRANSFERS: intl.getMessage<string>('PPD_RETURN_TRANSFERS'),
		PPD_MEALS_INCLUDED: intl.getMessage<string>('PPD_MEALS_INCLUDED'),
	};
};

export const getFieldErrors = (intl: TIntlAdapter) => {
	const source = getFieldErrorSource(intl);

	return {
		NAME: source.CPUD_ERROR_NAME,
		EMAIL: source.CPUD_ERROR_EMAIL,
		PHONE: source.CPUD_ERROR_PHONE,
		WEIGHT: source.CPUD_ERROR_WEIGHT,
	};
};

export const getFieldDescriptions = (intl: TIntlAdapter) => {
	const source = getFieldDescriptionSource(intl);

	return {
		EMAIL: source.CPUD_YOUR_TICKETS_SENT_HERE,
		PHONE: source.CPUD_MENTION_COUNTRY,
	};
};

export const getDescriptorsMap = (intl: TIntlAdapter) => {
	const source = getDescriptorSource(intl);

	return {
		FREE_CANCELLATION: {
			icon: 'cancel',
			label: source.PPD_FREE_CANCEL,
		},
		HOTEL_PICKUP: { icon: 'taxi', label: source.PPD_HOTEL_PICKUP },
		SKIP_THE_LINE: { icon: 'skip', label: source.PPD_SKIP_LINE },
		AUDIO_GUIDE: {
			icon: 'headphones',
			label: source.PPD_AUDIO_GUIDE,
		},
		GUIDED_TOUR: { icon: 'guide', label: source.PPD_GUIDED_TOUR },
		EXTENDED_VALIDITY: {
			icon: 'validity',
			label: source.PPD_VALIDITY,
		},
		TRANSFERS: {
			icon: 'transfer',
			label: source.PPD_RETURN_TRANSFERS,
		},
		MEALS_INCLUDED: {
			icon: 'food',
			label: source.PPD_MEALS_INCLUDED,
		},
	};
};
