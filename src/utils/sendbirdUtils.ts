import { Dispatch } from 'redux';

import { getApiBaseUrl } from '@headout/aqua';

import { setIsFluffyActive, setSendbirdOverlayState } from 'Actions/sendbird';

export const FLUFFY_LOW_LEADTIME_QUESTIONS = [
	"Where can I enjoy Dubai's nightlife?",
	'What are the top shopping destinations?',
	'Are there any offbeat experiences in Dubai?',
	"I'm looking for adventure sports.",
	'What are the best places to try local cuisine?',
	"What should I know about Dubai's culture?",
	'Can you teach me commonly used phrases?',
];

export const FLUFFY_HIGH_LEADTIME_QUESTIONS = [
	'What are the top attractions in Dubai?',
	'Can you recommend fun experiences for my kids?',
	'Where can I get a local SIM Card for my phone?',
	'How can I get to my hotel from the airport?',
	'Tell me what all essentials I should pack.',
	"What should I know about Dubai's culture?",
	'Can you teach me commonly used phrases?',
];

export const SB_INPUT_BOX_PLACEHOLDER = 'Ask anything';

export const closeSendbirdOverlay = (dispatch: Dispatch) => {
	dispatch(setSendbirdOverlayState(false));
};

export const getAdjustedHeight = (window: Window): number | string => {
	if (!window || typeof window === 'undefined') {
		return 650;
	}

	const windowHeight = window.innerHeight;
	const originalMinHeight = 750;
	const originalMaxHeight = 970;
	const adjustedMinHeight = 610;
	const adjustedMaxHeight = 750;

	// Linear interpolation
	const adjustedHeight =
		((windowHeight - originalMinHeight) *
			(adjustedMaxHeight - adjustedMinHeight)) /
			(originalMaxHeight - originalMinHeight) +
		adjustedMinHeight;

	return adjustedHeight?.toFixed(1);
};

export const stopEventBubbling = (event: any) => {
	if (!event) {
		return;
	}

	event?.preventDefault();
	event?.stopPropagation();
	event?.nativeEvent?.stopPropagation();
};

export const updateFluffyActiveStatus = (
	dispatch: Dispatch,
	_status: boolean,
) => {
	dispatch(setIsFluffyActive(_status));
};

export enum FLUFFY_LOCAL_STORAGE_KEYS {
	'INTRO_SHOWN' = '@FLUFFY_INTRO_BUBBLE_SHOWN',
	'ANIMATION_SHOWN' = '@FLUFFY_ANIMATION_SHOWN',
	'REVIEW_SHOWN' = '@FLUFFY_REVIEW_SHEET_SHOWN',
}

export const getSendbirdAppID = () =>
	process.env.NEXT_PUBLIC_SENDBIRD_APP_ID as string;

export const getSendbirdBotID = () =>
	process.env.NEXT_PUBLIC_SENDBIRD_BOT_ID as string;

export type TSendbirdError = 'LOGIN_ERROR' | 'CONNECTION_ERROR';

export const writeInSessionStorage = (key: string, value: any) => {
	sessionStorage.setItem(key, JSON.stringify(value));
};

export const readFromSessionStorage = (key: string) => {
	const data = sessionStorage.getItem(key) || '';
	return data ? JSON.parse(data) : null;
};

export const sendFluffyReviewData = async (
	email: string,
	rating: 'good' | 'bad',
	review?: string,
) => {
	try {
		if (!email) {
			return;
		}

		const encodedEmail = encodeURIComponent(email);
		const url = `${getApiBaseUrl()}/api/v1/travel-assistant/review?email=${encodedEmail}`;
		const fetchOptions = {
			method: 'POST',
			headers: {
				'content-type': 'application/json',
			},
			body: JSON.stringify({
				rating,
				review,
			}),
		};

		await fetch(url, fetchOptions);
	} catch (err) {
		//no-op
	}
};
