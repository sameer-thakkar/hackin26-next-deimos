import { strings } from 'Constants/strings';

export const getParticipantsInfo = guestArray => {
	return guestArray
		.map(({ type, persons }) => {
			const paxDisplayName =
				persons > 1
					? strings.CP_PERSON_TYPES[type]?.plural
					: strings.CP_PERSON_TYPES[type]?.singular;
			return `${persons} ${paxDisplayName}`;
		})
		.join(', ');
};
