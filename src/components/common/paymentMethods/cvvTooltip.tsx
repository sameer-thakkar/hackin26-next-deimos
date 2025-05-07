import { Icon, Text } from '@headout/eevee';
import CreditCardSvg from '@headout/onix/web/ui/stroke/CreditCard';
import { css } from '@headout/pixie/css';

import { LabelWithTooltip } from 'Components/labelWithTooltip';

import { strings } from 'Constants/strings';

export const CvvTooltip = () => {
	return (
		<LabelWithTooltip
			label={<CvvLabel />}
			position='top'
			tooltipHeader={<TooltipHeading />}
			tooltipContent={<TooltipContent />}
		/>
	);
};

const cvvLabelStyles = css({
	textStyle: 'Semantics/UI Label/Large (Heavy)',
});
const CvvLabel = () => (
	<Text className={cvvLabelStyles}>{strings.PMP_CARD_CVV.title}</Text>
);

const tooltipHeadingStyles = css({
	textStyle: 'Semantics/Subheading/Regular',
});
const TooltipHeading = () => (
	<Text className={tooltipHeadingStyles}>
		{strings.SAVED_CARDS.CVV_TOOLTIP.HEADER}
	</Text>
);

const styles = {
	tooltipContainer: css({
		display: 'flex',
		flexDirection: 'column',
	}),

	cardInfoRow: css({
		display: 'flex',
		gap: 'space.8',
	}),

	cardInfoIcon: css({
		alignSelf: 'flex-start !important',
		marginTop: 'space.2',
	}),

	topRow: css({
		paddingBottom: '0.5rem',
	}),

	bottomRow: css({
		paddingTop: '0.5rem',
	}),

	cardInfoText: css({
		textStyle: 'Semantics/Para/Regular',
	}),
};

const TooltipContent = () => (
	<div className={styles.tooltipContainer}>
		<div className={`${styles.cardInfoRow} ${styles.topRow}`}>
			<Icon
				svg={CreditCardSvg}
				height={24}
				width={24}
				className={styles.cardInfoIcon}
			/>
			<Text className={styles.cardInfoText}>
				{strings.SAVED_CARDS.CVV_TOOLTIP.CONTENT}
			</Text>
		</div>
	</div>
);
