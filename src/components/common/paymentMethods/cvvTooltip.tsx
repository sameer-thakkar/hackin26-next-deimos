import { Icon, Text } from '@headout/eevee';
import CreditCardSvg from '@headout/onix/web/ui/stroke/CreditCard';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { LabelWithTooltip } from 'Components/labelWithTooltip';

import { strings } from 'Constants/strings';

export const CvvTooltip = ({
	isAmexSupported = true,
}: {
	isAmexSupported?: boolean;
}) => {
	return (
		<LabelWithTooltip
			label={<CvvLabel />}
			position='top'
			tooltipHeader={<TooltipHeading />}
			tooltipContent={
				<TooltipContent isAmexSupported={isAmexSupported} />
			}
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
		alignItems: 'center',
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

const TooltipContent = ({
	isAmexSupported = false,
}: {
	isAmexSupported?: boolean;
}) => (
	<div className={styles.tooltipContainer}>
		<div className={`${styles.cardInfoRow} ${styles.topRow}`}>
			<Icon svg={CreditCardSvg} height={24} width={24} />
			<Text className={styles.cardInfoText}>
				{strings.SAVED_CARDS.CVV_TOOLTIP.CONTENT_LINE_1}
			</Text>
		</div>
		<Conditional if={isAmexSupported}>
			<div className={`${styles.cardInfoRow} ${styles.bottomRow}`}>
				<Icon svg={CreditCardSvg} height={24} width={24} />
				<Text className={styles.cardInfoText}>
					{strings.SAVED_CARDS.CVV_TOOLTIP.CONTENT_LINE_2}
				</Text>
			</div>
		</Conditional>
	</div>
);
