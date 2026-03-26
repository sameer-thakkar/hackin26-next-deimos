import { Box, Text } from '@headout/eevee';
import { cx } from '@headout/pixie/css';

import Conditional from '../../conditional';
import { globalReviewSectionStyles } from '../styles';
import type { TGlobalReviewHeadingProps } from '../types';

const GlobalReviewHeading = ({
	isMobile,
	headingParts,
	lottieContainerRef,
}: TGlobalReviewHeadingProps) => {
	const styles = globalReviewSectionStyles();
	return (
		<Box
			className={
				isMobile
					? styles.headingContainerMobile
					: styles.headingContainerDesktop
			}
		>
			<Text
				as={isMobile ? 'h1' : 'h2'}
				className={cx(styles.headingText, 'notranslate')}
			>
				{headingParts[0]}
				<br />
				{headingParts[1]}
				<Conditional if={!isMobile}>
					<Box
						ref={lottieContainerRef as any}
						role='none'
						className={styles.lottieContainerDesktop}
					/>
				</Conditional>
			</Text>
			<Conditional if={isMobile}>
				<Box
					ref={lottieContainerRef as any}
					role='none'
					className={styles.lottieContainerMobile}
				/>
			</Conditional>
		</Box>
	);
};

export default GlobalReviewHeading;
