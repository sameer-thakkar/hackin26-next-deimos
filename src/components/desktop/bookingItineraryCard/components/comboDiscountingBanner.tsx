import { Box } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { MoneyToken } from 'Assets/svg/MoneyToken';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getProduct } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

const WrapperStyles = ({ showBanner }: { showBanner: boolean }) =>
	css({
		height: '3.75rem',
		width: '100%',
		transition: 'transform 350ms cubic-bezier(0.7, 0, 0.3, 1)',
		backgroundColor: 'semantic.surface.light.success.1',
		borderBottomLeftRadius: '0.75rem',
		borderBottomRightRadius: '0.75rem',
		marginTop: '-0.75rem',
		alignItems: 'center',
		backgroundClip: 'padding-box',
		border: '1px solid transparent',
		position: 'relative',
		zIndex: -1,
		transform: showBanner ? 'translate(0)' : 'translate(0, -3rem)',
	});

const ContentBlockStyles = css({
	height: '100%',
	width: '100%',
	display: 'flex',
	gap: '0.5rem',
	alignItems: 'center',
	backgroundClip: 'padding-box',
	border: '1px solid transparent',
	position: 'relative',
	padding: '1.75rem 1rem 1rem',
	borderBottomLeftRadius: '0.75rem',
	borderBottomRightRadius: '0.75rem',
	'&::before': {
		content: '""',
		position: 'absolute',
		top: 0,
		right: 0,
		bottom: 0,
		left: 0,
		zIndex: -1,
		margin: '-1px',
		borderRadius: 'inherit',
		backgroundColor:
			'linear-gradient(180deg, #07884200 0%, #0788421A 100%)',
	},
});

const TextMessageStyles = css({
	textStyle: 'ui.label.regular.heavy',
	color: 'semantic.text.positive',
});

const ComboDiscountingBanner = ({
	showBanner,
	id,
}: {
	showBanner: boolean;
	id: string;
}) => {
	const intl = useIntlAdapter();
	const bestDiscount = useAppSelector(state => {
		const product = getProduct(state, id);
		return product?.listingPrice?.bestDiscount;
	});
	if (!bestDiscount) return null;
	return (
		<Box className={WrapperStyles({ showBanner })}>
			<div className={ContentBlockStyles}>
				<MoneyToken />
				<div className={TextMessageStyles}>
					{intl.formatMessage('COMBO_DISCOUNT_BANNER', bestDiscount)}
				</div>
			</div>
		</Box>
	);
};

export default ComboDiscountingBanner;
