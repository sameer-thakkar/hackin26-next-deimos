import type { MouseEvent } from 'react';

import { BackChevronSvg } from 'Assets/svg/backChevron';

import { reelHeaderStyles } from './styles';

export const StoryHeader = ({
	closeReelPopup,
}: {
	closeReelPopup: () => void;
}) => {
	const styles = reelHeaderStyles();
	return (
		<div className={styles.headerContainer}>
			<button
				className={styles.backButton}
				onClick={(e: MouseEvent<HTMLButtonElement>) => {
					e.preventDefault();
					e.stopPropagation();
					closeReelPopup();
				}}
			>
				<BackChevronSvg />
			</button>
		</div>
	);
};
