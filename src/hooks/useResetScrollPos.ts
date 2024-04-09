import { useEffect, useState } from 'react';

export const useResetScrollPos = (selectedDate: string) => {
	const [resetScrollPos, toggleResetScrollPosFlag] = useState(false);

	useEffect(() => {
		toggleResetScrollPosFlag(true);
	}, [selectedDate]);

	return [resetScrollPos, toggleResetScrollPosFlag];
};
