import type { MouseEventHandler } from 'react';
import React from 'react';

import BookIcon from 'Assets/svg/bookIcon';

import { strings } from 'Constants/strings';

import { fabStyles } from './styles';

type TProps = {
	onClick: MouseEventHandler<HTMLButtonElement>;
};
const TravelGuideFab = ({ onClick }: TProps) => {
	const styles = fabStyles();
	return (
		<button onClick={onClick} className={styles.button}>
			<BookIcon />
			{strings.PLAN_YOUR_TRIP}
		</button>
	);
};

export default TravelGuideFab;
