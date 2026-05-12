import { Icon, Text } from '@headout/eevee';
import CreditCardSvg from '@headout/onix/web/ui/stroke/CreditCard';
import { css, cx } from '@headout/pixie/css';

import { LabelWithTooltip } from 'Components/labelWithTooltip';

import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

export const CvvTooltip = () => {
	const intl = useIntlAdapter();

	return (
		<LabelWithTooltip
			label={<CvvLabel intl={intl} />}
			position='top'
			tooltipHeader={<TooltipHeading intl={intl} />}
			tooltipContent={<TooltipContent intl={intl} />}
		/>
	);
};

const cvvLabelStyles = css({
	textStyle: 'ui.label.large.heavy',
});
const CvvLabel = ({ intl }: { intl: TIntlAdapter }) => (
	<Text className={cvvLabelStyles}>{intl.t('PMP_CARD_CVV.title')}</Text>
);

const tooltipHeadingStyles = css({
	textStyle: 'subheading.regular',
});
const TooltipHeading = ({ intl }: { intl: TIntlAdapter }) => (
	<Text className={tooltipHeadingStyles}>
		{intl.t('SAVED_CARDS.CVV_TOOLTIP.HEADER')}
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

const TooltipContent = ({ intl }: { intl: TIntlAdapter }) => (
	<div className={cx(styles.cardInfoRow, styles.topRow)}>
		<Icon
			svg={CreditCardSvg}
			height={24}
			width={24}
			className={styles.cardInfoIcon}
		/>
		<Text className={styles.cardInfoText}>
			{intl.t('SAVED_CARDS.CVV_TOOLTIP.CONTENT')}
		</Text>
	</div>
);
