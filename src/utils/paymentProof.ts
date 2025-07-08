import type { PaxTypes } from 'ReduxTypes/paxStore';

export const getParticipantsInfo = (guestArray: any, paxTypes: PaxTypes) => {
	return (
		guestArray
			// @ts-expect-error TS(7031): Binding element 'type' implicitly has an 'any' typ... Remove this comment to see the full error message
			.map(({ type, persons }) => {
				const paxDisplayName =
					persons > 1
						? paxTypes?.[type]?.displayNamePlural
						: paxTypes?.[type]?.displayName;
				return `${persons} ${paxDisplayName}`;
			})
			.join(', ')
	);
};
