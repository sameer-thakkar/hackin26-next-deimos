import React from 'react';

import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';

import { StarSvg } from 'Assets/svg/feedPage';

import { truncateNumber } from 'Utils/gen';

import { strings } from 'Constants/strings';

import { ratingStyles } from './styles';

type TProps = {
	ratings: { count: number; value: number };
};
const Ratings = ({ ratings }: TProps) => {
	const classes = ratingStyles();
	const showRatings = ratings.count > 0;

	return (
		<div className={classes.container}>
			<div className={classes.ratingValue}>
				<Conditional if={showRatings}>
					<StarSvg className='star-svg' />
				</Conditional>
				<>{showRatings ? ratings.value.toFixed(1) : strings.CMN_NEW}</>
			</div>

			<Conditional if={ratings.count > 0}>
				<div className={classes.ratingCount} aria-hidden='true'>
					({truncateNumber(ratings.count)})
				</div>

				<span className={css({ srOnly: true })}>
					Rated {ratings.value} out of 5.0 from {ratings.count}{' '}
					{strings.RATINGS.plural}.
				</span>
			</Conditional>
		</div>
	);
};

export default Ratings;
