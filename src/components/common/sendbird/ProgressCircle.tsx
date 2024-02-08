import { CircularProgressbarWithChildren } from 'react-circular-progressbar';

import colors from 'Static/typography/colors';

import 'react-circular-progressbar/dist/styles.css';

interface IProgressCircle {
	characterCount: number;
	limit: number;
}

export const ProgressCircle: React.FC<IProgressCircle> = props => {
	const { characterCount, limit = 15 } = props;
	const isLimitReached = characterCount >= limit;
	return (
		<div
			className={`progress-circle-container  ${
				isLimitReached ? 'count-success' : ''
			}`}
		>
			<div className={'circular-progress-bar'}>
				<CircularProgressbarWithChildren
					value={Math.abs((characterCount / limit) * 100)}
					styles={{
						path: {
							stroke: !isLimitReached
								? `${colors.BRAND_COLORS.PURPS}`
								: '#08813f',
							strokeLinecap: 'round',
							transition: 'all 0.3s ease-in-out',
						},
						trail: {
							stroke: colors.GREY.E2,
						},
					}}
				/>
			</div>
			<p className='text-char'>{characterCount}</p>
		</div>
	);
};
