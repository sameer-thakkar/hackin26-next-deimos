import { Icon, Text } from '@headout/eevee';
import CreditCardSvg from '@headout/onix/web/ui/stroke/CreditCard';
import { css, cx } from '@headout/pixie/css';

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
	textStyle: 'ui.label.large.heavy',
});
const CvvLabel = () => (
	<Text className={cvvLabelStyles}>{strings.PMP_CARD_CVV.title}</Text>
);

const tooltipHeadingStyles = css({
	textStyle: 'subheading.regular',
});
const TooltipHeading = () => (
	<Text className={tooltipHeadingStyles}>
		{strings.SAVED_CARDS.CVV_TOOLTIP.HEADER}
	</Text>
);

const styles = {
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

	cardInfoText: css({
		textStyle: 'para.regular',
	}),
};

const TooltipContent = () => (
	<div className={cx(styles.cardInfoRow, styles.topRow)}>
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
);
