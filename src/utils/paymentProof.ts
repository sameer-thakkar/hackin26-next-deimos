import { strings } from 'Constants/strings';

export const getParticipantsInfo = (guestArray: any) => {
	return (
		guestArray
			// @ts-expect-error TS(7031): Binding element 'type' implicitly has an 'any' typ... Remove this comment to see the full error message
			.map(({ type, persons }) => {
				const paxDisplayName =
					persons > 1
						? strings.CP_PERSON_TYPES[type]?.plural
						: strings.CP_PERSON_TYPES[type]?.singular;
				return `${persons} ${paxDisplayName}`;
			})
			.join(', ')
	);
};
